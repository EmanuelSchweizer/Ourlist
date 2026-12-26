import { ListItem, ShoppingList, UserSummary } from '@/types';
import { computeStatistics, Period, Statistics } from './computeStatistics';

// A Saturday. All times in this file are local time.
const now = new Date("2026-12-26T12:00:00")

const dana = { id: 1, name: "Dana" }
const mara = { id: 2, name: "Mara" }

interface ItemSpec {
    name?: string
    added: string
    bought?: string
    by?: UserSummary | null
}

let nextId = 0

// The API sends dates as strings, so the tests do too.
const item = ({ name = "Milk", added, bought, by = dana }: ItemSpec): ListItem => ({
    id: ++nextId,
    name,
    bought: bought !== undefined,
    createdAt: added as unknown as Date,
    updatedAt: added as unknown as Date,
    listId: 1,
    createdByUser: dana,
    boughtByUser: bought === undefined ? null : by,
    boughtAt: (bought ?? null) as unknown as Date | null,
})

const list = (id: number, items: ListItem[]): ShoppingList => ({
    id,
    name: `List ${id}`,
    createdAt: new Date("2026-01-01T10:00:00"),
    updatedAt: new Date("2026-01-01T10:00:00"),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items,
})

const statisticsOf = (items: ListItem[], period: Period = "8w", at: Date = now): Statistics =>
    computeStatistics([list(1, items)], { listId: null, period }, at)

const bought = (at: string, spec: Partial<ItemSpec> = {}) => item({ added: at, bought: at, ...spec })

describe("computeStatistics", () => {
    it("counts all purchases and those since Monday", () => {
        const statistics = statisticsOf([
            bought("2026-12-21T00:00:00"),
            bought("2026-12-26T09:00:00"),
            bought("2026-12-20T23:59:00"),
            item({ added: "2026-12-22T10:00:00" }),
        ])

        expect(statistics.boughtTotal).toBe(3)
        expect(statistics.boughtThisWeek).toBe(2)
    })

    it.each([
        ["odd", [1, 5, 2], 2],
        ["even", [1, 2, 4, 30], 3],
    ])("takes the median time until bought for an %s number of purchases", (_, hours, median) => {
        const items = hours.map((hour) => item({
            added: "2026-12-21T00:00:00",
            bought: new Date(new Date("2026-12-21T00:00:00").getTime() + hour * 3_600_000).toISOString(),
        }))

        expect(statisticsOf(items).medianMsToBuy).toBe(median * 3_600_000)
    })

    it("counts purchases per weekday, Monday first, and finds the busiest day", () => {
        const statistics = statisticsOf([
            bought("2026-12-21T10:00:00"),
            bought("2026-12-19T10:00:00"),
            bought("2026-12-26T10:00:00"),
            bought("2026-12-20T10:00:00"),
        ])

        expect(statistics.weekdays).toEqual([1, 0, 0, 0, 0, 2, 1])
        expect(statistics.busiestWeekday).toBe(5)
    })

    it("counts per week from Monday to Sunday, with 0 for empty weeks, across the new year", () => {
        const statistics = statisticsOf([
            bought("2026-12-20T23:59:00"),
            bought("2026-12-28T00:00:00"),
            bought("2027-01-03T23:59:00"),
            bought("2027-01-04T00:00:00"),
        ], "4w", new Date("2027-01-06T12:00:00"))

        expect(statistics.granularity).toBe("week")
        expect(statistics.timeline.map((bucket) => bucket.start)).toEqual([
            new Date("2026-12-14T00:00:00"),
            new Date("2026-12-21T00:00:00"),
            new Date("2026-12-28T00:00:00"),
            new Date("2027-01-04T00:00:00"),
        ])
        expect(statistics.timeline.map((bucket) => bucket.bought)).toEqual([1, 0, 2, 1])
    })

    it("counts added and bought items in the week in which it happened", () => {
        const statistics = statisticsOf([
            item({ added: "2026-12-15T10:00:00", bought: "2026-12-22T10:00:00" }),
            item({ added: "2026-12-22T10:00:00" }),
        ], "4w")

        expect(statistics.timeline.map((bucket) => bucket.added)).toEqual([0, 0, 1, 1])
        expect(statistics.timeline.map((bucket) => bucket.bought)).toEqual([0, 0, 0, 1])
    })

    it("counts the last 12 months per month for a year", () => {
        const statistics = statisticsOf([
            bought("2025-12-31T23:59:00"),
            bought("2026-01-01T00:00:00"),
            bought("2026-12-01T10:00:00"),
        ], "year")

        expect(statistics.granularity).toBe("month")
        expect(statistics.timeline).toHaveLength(12)
        expect(statistics.timeline[0]).toEqual({ start: new Date("2026-01-01T00:00:00"), added: 1, bought: 1 })
        expect(statistics.timeline[11]).toEqual({ start: new Date("2026-12-01T00:00:00"), added: 1, bought: 1 })
        expect(statistics.boughtTotal).toBe(2)
    })

    it("starts 'all' with the month of the oldest item", () => {
        const statistics = statisticsOf([
            item({ added: "2025-10-20T10:00:00", bought: "2026-12-01T10:00:00" }),
        ], "all")

        expect(statistics.granularity).toBe("month")
        expect(statistics.timeline).toHaveLength(15)
        expect(statistics.timeline[0]).toEqual({ start: new Date("2025-10-01T00:00:00"), added: 1, bought: 0 })
    })

    it("lists the most bought items, merging spellings and keeping the latest", () => {
        const names = ["Milk", " milk ", "Eggs", "Eggs", "Eggs", "A", "B", "C", "D", "E"]
        const items = names.map((name, index) => bought(`2026-12-21T1${index}:00:00`, { name }))

        const { topItems } = statisticsOf([...items, item({ name: "Bread", added: "2026-12-22T10:00:00" })])

        expect(topItems).toHaveLength(6)
        expect(topItems.slice(0, 3)).toEqual([
            { name: "Eggs", count: 3 },
            { name: "milk", count: 2 },
            { name: "E", count: 1 },
        ])
    })

    it("shares the purchases between the buyers, including deleted users", () => {
        const placeholder = { id: 99, name: "Gelöschter Nutzer" }
        const statistics = statisticsOf([
            bought("2026-12-21T10:00:00", { by: mara }),
            bought("2026-12-21T11:00:00"),
            bought("2026-12-21T12:00:00"),
            bought("2026-12-21T13:00:00", { by: placeholder }),
            bought("2026-12-21T14:00:00", { by: null }),
        ])

        expect(statistics.buyers).toEqual([
            { userId: 1, name: "Dana", count: 2, share: 0.4 },
            { userId: 2, name: "Mara", count: 1, share: 0.2 },
            { userId: 99, name: "Gelöschter Nutzer", count: 1, share: 0.2 },
            { userId: null, name: "Deleted user", count: 1, share: 0.2 },
        ])
    })

    it("only counts the chosen list", () => {
        const lists = [
            list(1, [bought("2026-12-21T10:00:00")]),
            list(2, [bought("2026-12-22T10:00:00"), bought("2026-12-23T10:00:00")]),
        ]

        expect(computeStatistics(lists, { listId: 2, period: "8w" }, now).boughtTotal).toBe(2)
        expect(computeStatistics(lists, { listId: null, period: "8w" }, now).boughtTotal).toBe(3)
    })

    it.each<[Period, number]>([["4w", 1], ["8w", 2], ["year", 3], ["all", 4]])(
        "only counts purchases within %s",
        (period, total) => {
            const statistics = statisticsOf([
                bought("2026-12-21T10:00:00"),
                bought("2026-11-10T10:00:00"),
                bought("2026-05-10T10:00:00"),
                bought("2024-05-10T10:00:00"),
            ], period)

            expect(statistics.boughtTotal).toBe(total)
            expect(statistics.topItems).toEqual([{ name: "Milk", count: total }])
        }
    )

    it.each<Period>(["4w", "8w", "year", "all"])("has empty results without data for %s", (period) => {
        const statistics = computeStatistics([], { listId: null, period }, now)

        expect(statistics).toMatchObject({
            boughtTotal: 0,
            boughtThisWeek: 0,
            medianMsToBuy: null,
            busiestWeekday: null,
            weekdays: [0, 0, 0, 0, 0, 0, 0],
            topItems: [],
            buyers: [],
        })
        expect(statistics.timeline.length).toBeGreaterThan(0)
        expect(statistics.timeline.every((bucket) => bucket.added === 0 && bucket.bought === 0)).toBe(true)
    })
})
