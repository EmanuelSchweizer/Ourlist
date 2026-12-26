"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AUTH_LINK_CLASSES } from "./authStyles";

// Keeps the callback url, so a new user still reaches the invite link they opened.
export function SignUpLink() {
    const query = useSearchParams()?.toString();

    return (
        <Link href={query ? `/signUp?${query}` : "/signUp"} className={AUTH_LINK_CLASSES}>
            Create an account
        </Link>
    );
}
