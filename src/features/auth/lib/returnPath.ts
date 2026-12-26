// Where to go after signing in, for example back to an invite link.
export function getReturnPath(): string {
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    if (!callbackUrl) return "/";

    // Resolving catches every spelling that would leave this website.
    const target = new URL(callbackUrl, window.location.origin);
    // A path starting with two slashes is read as another website when it is opened.
    const isOwnPage = target.origin === window.location.origin && !target.pathname.startsWith("//");
    return isOwnPage ? `${target.pathname}${target.search}` : "/";
}
