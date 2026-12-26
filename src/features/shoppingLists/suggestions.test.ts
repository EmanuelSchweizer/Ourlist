import { ListItem, ShoppingList } from "@/types"
import { getSuggestions } from "./suggestions"

const day = (dayOfMarch: number) => `2026-03-${String(dayOfMarch).padStart(2, "0")}T12:00:00Z`

let nextId = 1
// The API delivers dates as strings, although they are typed as Date.
const item = (name: string, overrides: { bought?: boolean; createdAt?: string } = {}): ListItem => {
    const { bought = true, createdAt = day(1) } = overrides
    return {
        id: nextId++,
        name,
        bought,
        createdAt: createdAt as unknown as Date,
        updatedAt: createdAt as unknown as Date,
        listId: 1,
        createdByUser: { id: 1, name: "TestUser" },
        boughtByUser: null,
        boughtAt: (bought ? createdAt : null) as unknown as Date | null,
    }
}

const list = (id: number, items: ListItem[]): ShoppingList => ({
    id,
    name: `List ${id}`,
    createdAt: new Date(),
    updatedAt: new Date(),
    ownerId: 1,
    ownerName: "TestUser",
    ownerEmail: "example@email.com",
    items,
})

const names = (lists: ShoppingList[], query: string) => getSuggestions(lists, 1, query).map(({ name }) => name)

describe("getSuggestions", () => {
    it("counts over all lists", () => {
        const lists = [list(1, [item("Milk")]), list(2, [item("Milk"), item("Milk")])]

        expect(getSuggestions(lists, 1, "mi")).toEqual([{ name: "Milk", count: 3 }])
    })

    // Both orders, so the result cannot depend on which item comes first.
    it.each([
        [day(1), day(2), "milk"],
        [day(2), day(1), "Milk"],
    ])("treats spellings as one item and shows the latest used one", (first, second, expected) => {
        const lists = [list(1, [item("Milk", { createdAt: first }), item(" milk ", { createdAt: second })])]

        expect(getSuggestions(lists, 1, "mi")).toEqual([{ name: expected, count: 2 }])
    })

    it("sorts by frequency and then by recency", () => {
        const lists = [list(1, [
            item("Tofu", { createdAt: day(1) }),
            item("Toast", { createdAt: day(3) }),
            item("Tomatoes", { createdAt: day(2) }),
            item("Tomatoes", { createdAt: day(2) }),
        ])]

        expect(names(lists, "to")).toEqual(["Tomatoes", "Toast", "Tofu"])
    })

    it("matches the beginning of every word", () => {
        const lists = [list(1, [item("Toast bread"), item("Gingerbread")])]

        expect(names(lists, "bread")).toEqual(["Toast bread"])
        expect(names(lists, " TOAST br ")).toEqual(["Toast bread"])
    })

    it("returns at most 5 suggestions", () => {
        const lists = [list(1, [1, 2, 3, 4, 5, 6].map((number) => item(`Tea ${number}`)))]

        expect(getSuggestions(lists, 1, "tea")).toHaveLength(5)
    })

    it.each(["", "   "])("returns nothing for the empty input %j", (query) => {
        expect(getSuggestions([list(1, [item("Milk")])], 1, query)).toEqual([])
    })

    it("leaves out what is open in the current list", () => {
        const lists = [
            list(1, [item("Milk", { bought: false }), item("milk")]),
            list(2, [item("Milk"), item("Mint", { bought: false })]),
        ]

        expect(names(lists, "mi")).toEqual(["Mint"])
    })

    it("suggests items that are already hidden after buying", () => {
        const lists = [list(1, [item("Milk", { createdAt: "2020-01-01T12:00:00Z" })])]

        expect(names(lists, "mi")).toEqual(["Milk"])
    })
})
