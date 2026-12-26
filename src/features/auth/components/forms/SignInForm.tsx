"use client";

import { useSignInForm } from "@/features/auth/hooks/useSignInForm";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AUTH_ERROR_CLASSES, AUTH_INPUT_CLASSES, AUTH_SUBMIT_CLASSES } from "../authStyles";

export function SignInForm(){
    const { error, isSubmitting, handleSubmit } = useSignInForm();

    return (
        <form 
        onSubmit={(e) => void handleSubmit(e)} 
        className="flex w-full flex-col gap-3">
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
            {error && <span className={AUTH_ERROR_CLASSES}>
                {error}
                </span>}
            <Button
                intent="primary"
                type="submit"
                isDisabled={isSubmitting}
                className={AUTH_SUBMIT_CLASSES}
            >
                {isSubmitting ? "Logging in..." : "Log In"}
            </Button>
        </form>
    )
}