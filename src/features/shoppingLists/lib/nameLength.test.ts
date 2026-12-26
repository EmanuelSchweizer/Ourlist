import { getNameLength } from "./nameLength"

describe("getNameLength", () => {
    it.each([
        ["Food", "short"],
        ["a".repeat(10), "short"],
        ["a".repeat(11), "medium"],
        ["a".repeat(15), "medium"],
        ["a".repeat(16), "long"],
    ])("rates %s as %s", (name, length) => {
        expect(getNameLength(name)).toBe(length)
    })
})
