import { NextResponse, type NextRequest } from "next/server";
import { getToken, type JWT } from "next-auth/jwt";

const PUBLIC_PATHS = ["/signIn", "/signUp"];

// Routes whose Server Components or Server Actions call authFetch —
// these need a guaranteed-fresh token, since authFetch reads the JWT
// cookie directly and never runs the jwt callback's refresh logic itself.
const SERVER_FETCH_PATHS = ["/", "/lists", "/join", "/statistics", "/admin"];

function isPublicPath(pathname: string): boolean {
    if (pathname.startsWith("/api/auth")) return true;
    if (pathname.startsWith("/_next")) return true;
    if (pathname === "/favicon.ico") return true;
    if (/\.[a-zA-Z0-9]+$/.test(pathname)) return true;
    return false;
}

function needsFreshToken(pathname: string): boolean {
    return SERVER_FETCH_PATHS.some((p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)));
}

// The API deletes a demo user after this time, so its session must end with it.
function isExpiredDemo(token: JWT | null): boolean {
    return !!token?.demoExpiresAt && Date.now() >= token.demoExpiresAt;
}

function expireSessionCookies(request: NextRequest, response: NextResponse) {
    for (const { name } of request.cookies.getAll()) {
        // A large session is split into numbered cookies.
        if (!name.includes("next-auth.session-token")) continue;
        response.cookies.set(name, "", { maxAge: 0, path: "/", secure: name.startsWith("__Secure-") });
    }
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (isPublicPath(pathname)) {
        return NextResponse.next();
    }

    // Only for routes that fetch server-side on first render: trigger NextAuth's
    // own session endpoint, since only a Route Handler (not this middleware or a
    // Server Component) is guaranteed to be able to write a refreshed cookie back.
    let refreshedCookies: string[] = [];

    if (needsFreshToken(pathname)) {
        const sessionUrl = new URL("/api/auth/session", process.env.NEXTAUTH_URL);

        const sessionRes = await fetch(sessionUrl, {
            headers: { cookie: request.headers.get("cookie") ?? "" },
        });

        refreshedCookies = sessionRes.headers.getSetCookie();

        for (const cookieStr of refreshedCookies) {
            const [pair] = cookieStr.split(";");
            const [name, ...rest] = pair.split("=");
            // Set-Cookie values are URL-encoded, but request.cookies.set() encodes again on write —
            // without decoding, cookies like next-auth.callback-url end up double-encoded.
            request.cookies.set(name, decodeURIComponent(rest.join("=")));
        }
    }

    const storedToken = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const isDemoOver = isExpiredDemo(storedToken);
    const token = isDemoOver ? null : storedToken;

    let response: NextResponse;

    if (PUBLIC_PATHS.includes(pathname) && token) {
        response = NextResponse.redirect(new URL("/", request.url));
    } else if (PUBLIC_PATHS.includes(pathname)) {
        response = NextResponse.next({ request });
    } else if (!token) {
        const signInUrl = new URL("/signIn", request.url);
        signInUrl.searchParams.set("callbackUrl", pathname);
        response = NextResponse.redirect(signInUrl);
    } else if (pathname.startsWith("/admin")) {
        const isAdmin = (token as { isAdmin?: boolean }).isAdmin === true;
        response = isAdmin ? NextResponse.next({ request }) : NextResponse.redirect(new URL("/", request.url));
    } else {
        response = NextResponse.next({ request });
    }

    // The refreshed cookies would sign the expired demo in again.
    if (isDemoOver) {
        expireSessionCookies(request, response);
        return response;
    }

    // Forward the session endpoint's Set-Cookie headers verbatim. Re-setting them via
    // response.cookies.set(name, value) would drop Secure/HttpOnly/Max-Age, and browsers
    // reject a `__Secure-` cookie without Secure — the refreshed token would never arrive
    // and the next refresh would reuse an already-rotated refresh token.
    for (const cookieStr of refreshedCookies) {
        response.headers.append("set-cookie", cookieStr);
    }

    return response;
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};