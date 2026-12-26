import { signIn } from "next-auth/react";
import { useState } from "react";
import { getReturnPath } from "../lib/returnPath";
import { useEnterApp } from "./useEnterApp";

const INVALID_CREDENTIALS_ERROR = "Invalid email or password.";

type SignInFields = {
    email: string;
    password: string;
};

function parseSignInFields(formData: FormData): SignInFields {
    return {
        email: (formData.get("email") as string | null)?.trim() ?? "",
        password: (formData.get("password") as string | null)?.trim() ?? "",
    };
}

export function useSignInForm() {
    const enterApp = useEnterApp();
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const fields = parseSignInFields(new FormData(e.currentTarget));

        try {
            const signInResponse = await signIn("credentials", {
                email: fields.email,
                password: fields.password,
                redirect: false,
            });

            if (signInResponse?.error) {
                setError(INVALID_CREDENTIALS_ERROR);
                return;
            }

            await enterApp(getReturnPath());
        } catch {
            setError("An unexpected error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        error,
        isSubmitting,
        handleSubmit,
    };
}