import { ListItem } from "@/types"
import { isVisible, minutesLeft } from "./visibility"

const now = new Date("2026-03-10T12:00:00Z")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000).toISOString()

// The API delivers dates as strings, although they are typed as Date.
const item = (bought: boolean, boughtAt: string | null): ListItem => ({
    id: 1,
    name: "Milk",
    bought,
    createdAt: now,
    updatedAt: now,
    listId: 1,
    createdByUser: { id: 1, name: "TestUser" },
    boughtByUser: null,
    boughtAt: boughtAt as unknown as Date | null,
})

describe("isVisible", () => {
    it("shows an open item", () => {
        expect(isVisible(item(false, null), now)).toBe(true)
    })

    it("shows an item bought 29 minutes ago", () => {
        expect(isVisible(item(true, secondsAgo(29 * 60)), now)).toBe(true)
    })

    it("hides an item bought exactly 30 minutes ago", () => {
        expect(isVisible(item(true, secondsAgo(30 * 60)), now)).toBe(false)
    })

    it("shows a bought item without boughtAt", () => {
        expect(isVisible(item(true, null), now)).toBe(true)
    })
})

describe("minutesLeft", () => {
    it("rounds the remaining minutes up", () => {
        expect(minutesLeft(item(true, secondsAgo(90)), now)).toBe(29)
        expect(minutesLeft(item(true, secondsAgo(29 * 60 + 59)), now)).toBe(1)
    })

    it("is never negative", () => {
        expect(minutesLeft(item(true, secondsAgo(2 * 60 * 60)), now)).toBe(0)
    })

    // The clock of the client can lag behind the server or behind the last tick.
    it("is never more than 30", () => {
        expect(minutesLeft(item(true, secondsAgo(-40)), now)).toBe(30)
    })
})
