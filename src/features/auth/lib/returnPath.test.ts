import { getReturnPath } from "./returnPath";

const openPage = (url: string) => window.history.pushState({}, "", url);

describe("getReturnPath", () => {
    afterEach(() => openPage("/"));

    it("returns the page the user wanted to open before signing in", () => {
        openPage("/signIn?callbackUrl=%2Fjoin%2Fabc")

        expect(getReturnPath()).toBe("/join/abc")
    })

    it.each([
        ["without a callback url", "/signIn"],
        ["for another website", "/signIn?callbackUrl=https%3A%2F%2Fevil.example"],
        ["for a protocol relative url", "/signIn?callbackUrl=%2F%2Fevil.example"],
        ["for a backslash trick", "/signIn?callbackUrl=%2F%5Cevil.example"],
        ["for a dot segment before two slashes", "/signIn?callbackUrl=%2F.%2F%2Fevil.example"],
        ["for a parent segment before two slashes", "/signIn?callbackUrl=%2F..%2F%2Fevil.example"],
        ["for two slashes after the own origin", `/signIn?callbackUrl=${encodeURIComponent(`${window.location.origin}//evil.example`)}`],
    ])("returns the start page %s", (_, url) => {
        openPage(url)

        expect(getReturnPath()).toBe("/")
    })
})
