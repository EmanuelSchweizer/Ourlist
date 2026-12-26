"use client";

import { useDemoSignIn } from "@/features/auth/hooks/useDemoSignIn";
import { Button } from "@/components/ui/Button";
import { AUTH_ERROR_CLASSES, AUTH_SUBMIT_CLASSES } from "./authStyles";

export function DemoSignInButton() {
    const { error, isStarting, startDemo } = useDemoSignIn();

    return (
        <div className="flex w-full flex-col gap-2 border-t border-border pt-4 text-center">
            <p className="text-sm font-medium text-muted">Recruiter? Look around without an account.</p>
            {error && <span className={AUTH_ERROR_CLASSES}>{error}</span>}
            <Button
                intent="secondary"
                className={AUTH_SUBMIT_CLASSES}
                isDisabled={isStarting}
                onPress={() => void startDemo()}
            >
                {isStarting ? "Preparing your demo..." : "Try the demo"}
            </Button>
            <p className="text-xs text-muted">Sample data, deleted when you log out or after 2 hours.</p>
        </div>
    );
}
