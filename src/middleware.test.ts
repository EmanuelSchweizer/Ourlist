/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { middleware } from "./middleware";
import { getToken, JWT } from "next-auth/jwt";

const mockFetch = jest.fn();
global.fetch = mockFetch as unknown as typeof fetch;

jest.mock("next-auth/jwt", () => ({
    getToken: jest.fn(),
}));

const mockGetToken = getToken as jest.Mock;

describe("", () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it("calls successfully homepage when user is authenticated", async () => {
        mockGetToken.mockResolvedValue({
            userId: "1",
            isAdmin: false,
            email: "example@test.com",
        } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [],}
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/"))
        expect(response.status).toBe(200)
        expect(response.headers.get("location")).toBeNull();
    })

    it("forwards Set-Cookie headers from the session endpoint verbatim", async () => {
        const sessionCookie =
            "__Secure-next-auth.session-token=abc; Path=/; Expires=Fri, 20 Nov 2026 10:00:00 GMT; HttpOnly; Secure; SameSite=Lax"
        mockGetToken.mockResolvedValue({ userId: "1" } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [sessionCookie] }
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/"))
        expect(response.headers.getSetCookie()).toEqual([sessionCookie])
    })

    it("does not double-encode cookies set by the session endpoint", async () => {
        mockGetToken.mockResolvedValue(null)
        mockFetch.mockResolvedValue({
            headers: {
                getSetCookie: () => [
                    "next-auth.callback-url=http%3A%2F%2Flocalhost%3A3000; Path=/; HttpOnly; SameSite=Lax",
                ],
            }
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/"))
        expect(response.headers.get("set-cookie")).toContain("next-auth.callback-url=http%3A%2F%2Flocalhost%3A3000;")
    })

    it("does not re-set request cookies that the session endpoint did not change", async () => {
        mockGetToken.mockResolvedValue({ userId: "1" } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [] }
        } as unknown as Response)
        const request = new NextRequest("https://localhost/", {
            headers: { cookie: "__Secure-next-auth.session-token=abc" },
        })
        const response = await middleware(request)
        expect(response.headers.getSetCookie()).toEqual([])
    })

    it("redirects when user calls homepage and is not authenticated", async () => {
        mockGetToken.mockResolvedValue(null)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [],}
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/"))
        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe("https://localhost/signIn?callbackUrl=%2F");
    })

    it("redirects when user calls signIn but is authenticated", async () => {
        mockGetToken.mockResolvedValue({
            userId: "1",
            isAdmin: false,
            email: "example@test.com",
        } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [],}
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/signIn"))
        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe("https://localhost/");
    })

    it("calls successfully admin page when user is admin", async () => {
        mockGetToken.mockResolvedValue({
            userId: "1",
            isAdmin: true,
            email: "example@test.com",
        } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [],}
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/admin"))
        expect(response.status).toBe(200)
        expect(response.headers.get("location")).toBeNull();
    })

    it("redirects when user calls admin page but not admin", async () => {
        mockGetToken.mockResolvedValue({
            userId: "1",
            isAdmin: false,
            email: "example@test.com",
        } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [],}
        } as unknown as Response)
        const response = await middleware(new NextRequest("https://localhost/admin"))
        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe("https://localhost/");
    })

    it.each(["/lists/5", "/statistics"])("fetches a fresh token before serving %s", async (path) => {
        mockGetToken.mockResolvedValue({ userId: "1" } as JWT)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [] }
        } as unknown as Response)
        const response = await middleware(new NextRequest(`https://localhost${path}`))
        expect(response.status).toBe(200)
        expect(String(mockFetch.mock.calls[0]?.[0])).toContain("/api/auth/session")
    })

    it.each(["/lists/5", "/statistics"])("redirects to signIn when %s is called without login", async (path) => {
        mockGetToken.mockResolvedValue(null)
        mockFetch.mockResolvedValue({
            headers: { getSetCookie: () => [] }
        } as unknown as Response)
        const response = await middleware(new NextRequest(`https://localhost${path}`))
        expect(response.status).toBe(307)
        expect(response.headers.get("location")).toBe(`https://localhost/signIn?callbackUrl=${encodeURIComponent(path)}`)
    })
})
