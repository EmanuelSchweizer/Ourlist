"use client";
import { FcGoogle } from "react-icons/fc";

import { signIn } from "next-auth/react";
import { Button } from "@heroui/react";

interface GoogleSignInButtonProps {
    label?: string;
}

export const GoogleSignInButton = ({ label = "Sign in with Google" }: GoogleSignInButtonProps) => {
    return (
        <Button
            variant="primary"
            className={"flex h-[52px] w-full items-center justify-center rounded-[18px] border border-border bg-white px-4 font-semibold text-ink hover:bg-primary-soft"}
            onClick={() => signIn("google")}
        >
            <FcGoogle className="w-5 h-5 mr-2" />
            {label}
        </Button>
    );
}