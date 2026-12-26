// Where to go after signing in, for example back to an invite link.
export function getReturnPath(): string {
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    if (!callbackUrl) return "/";

    // Resolving catches every spelling that would leave this website.
    const target = new URL(callbackUrl, window.location.origin);
    return target.origin === window.location.origin ? `${target.pathname}${target.search}` : "/";
}
