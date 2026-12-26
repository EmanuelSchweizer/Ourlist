import { ListItem, ShoppingList } from "@/types"
import { formatUpdatedAgo, getParticipants, sortByLastChange, summarizeList } from "./listSummary"

const now = new Date("2026-12-26T12:00:00")
const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000)

const item = (id: number, overrides: Partial<ListItem> = {}): ListItem => ({
    id,
    name: `Item ${id}`,
    bought: false,
    createdAt: minutesAgo(1000),
    updatedAt: minutesAgo(1000),
    listId: 1,
    createdByUser: { id: 1, name: "Dana" },
    boughtByUser: null,
    boughtAt: null,
    ...overrides,
})

const bought = (id: number, minutes: number) =>
    item(id, { bought: true, boughtAt: minutesAgo(minutes), boughtByUser: { id: 1, name: "Dana" } })

const list = (items: ListItem[], overrides: Partial<ShoppingList> = {}): ShoppingList => ({
    id: 1,
    name: "Food",
    createdAt: minutesAgo(5000),
    updatedAt: minutesAgo(5000),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items,
    ...overrides,
})

describe("summarizeList", () => {
    it("counts the open items", () => {
        expect(summarizeList(list([item(1), item(2), bought(3, 5)]), now).openCount).toBe(2)
    })

    it("measures progress with the bought items that are still visible", () => {
        const summary = summarizeList(list([item(1), bought(2, 5), bought(3, 10), bought(4, 45)]), now)

        expect(summary.progress).toBeCloseTo(2 / 3)
    })

    it("has no progress for an empty list", () => {
        expect(summarizeList(list([]), now)).toMatchObject({ openCount: 0, progress: 0, preview: [], moreCount: 0 })
    })

    it("takes the latest change of the list and its items", () => {
        const items = [item(1, { updatedAt: minutesAgo(5) }), item(2, { updatedAt: minutesAgo(50) })]

        expect(summarizeList(list(items), now).lastChangedAt).toEqual(minutesAgo(5))
        expect(summarizeList(list(items, { updatedAt: minutesAgo(1) }), now).lastChangedAt).toEqual(minutesAgo(1))
    })

    it("understands dates that arrive as strings", () => {
        const updatedAt = minutesAgo(5).toISOString() as unknown as Date

        expect(summarizeList(list([item(1, { updatedAt })]), now).lastChangedAt).toEqual(minutesAgo(5))
    })

    it("previews the first three open items and counts the rest", () => {
        const summary = summarizeList(list([bought(1, 5), item(2), item(3), item(4), item(5), item(6)]), now)

        expect(summary.preview).toEqual(["Item 2", "Item 3", "Item 4"])
        expect(summary.moreCount).toBe(2)
    })
})

describe("sortByLastChange", () => {
    it("puts the last changed list first without touching the given array", () => {
        const older = list([], { id: 1 })
        const newer = list([item(1, { updatedAt: minutesAgo(2) })], { id: 2 })
        const lists = [older, newer]

        expect(sortByLastChange(lists)).toEqual([newer, older])
        expect(lists).toEqual([older, newer])
    })
})

describe("getParticipants", () => {
    it("returns the participants of the list", () => {
        const participants = [{ id: 1, name: "Dana" }, { id: 2, name: "Emanuel" }]

        expect(getParticipants(list([], { participants }))).toEqual(participants)
    })

    it("falls back to the owner", () => {
        expect(getParticipants(list([]))).toEqual([{ id: 1, name: "Dana" }])
    })
})

describe("formatUpdatedAgo", () => {
    it.each([
        [0, "Updated just now"],
        [5, "Updated 5 min ago"],
        [60, "Updated 1 hour ago"],
        [150, "Updated 2 hours ago"],
        [24 * 60, "Updated 1 day ago"],
        [3 * 24 * 60, "Updated 3 days ago"],
    ])("describes a change %i minutes ago", (minutes, text) => {
        expect(formatUpdatedAgo(minutesAgo(minutes), now)).toBe(text)
    })
})
