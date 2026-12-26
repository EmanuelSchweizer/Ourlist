"use client";

import { useSignUpForm } from "@/features/auth/hooks/useSignUpForm";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { AUTH_ERROR_CLASSES, AUTH_INPUT_CLASSES, AUTH_LINK_CLASSES, AUTH_SUBMIT_CLASSES } from "../authStyles";

export function SignUpForm() {
    const { error, isSubmitting, handleSubmit } = useSignUpForm();

    return (
        <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex w-full flex-col gap-3"
        >
            <Input
                type="text"
                name="name"
                className={AUTH_INPUT_CLASSES}
                placeholder="Name"
            />
            <Input
                type="email"
                name="email"
                className={AUTH_INPUT_CLASSES}
                placeholder="Email"
            />
            <Input
                type="password"
                name="password"
                className={AUTH_INPUT_CLASSES}
                placeholder="Password"
            />
            <Input
                type="password"
                name="confirmPassword"
                className={AUTH_INPUT_CLASSES}
                placeholder="Confirm password"
            />
            {error && (
                <span className={AUTH_ERROR_CLASSES}>
                    {error}
                </span>
            )}
            <Button type="submit" isDisabled={isSubmitting} intent={"primary"} className={AUTH_SUBMIT_CLASSES}>
                {isSubmitting ? "Creating account..." : "Sign Up"}
            </Button>
            <p className="text-sm text-center font-medium text-muted">
                Already have an account?{" "}
                <Link href="/signIn" className={AUTH_LINK_CLASSES}>
                    Sign in
                </Link>
            </p>
        </form>
    );
}