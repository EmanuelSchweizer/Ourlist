import { signIn } from "next-auth/react";
import { useState } from "react";
import { useEnterApp } from "./useEnterApp";

const DEMO_UNAVAILABLE_ERROR = "The demo is not available right now. Please try again in a moment.";

export function useDemoSignIn() {
    const enterApp = useEnterApp();
    const [error, setError] = useState<string | null>(null);
    const [isStarting, setIsStarting] = useState(false);

    const startDemo = async () => {
        setError(null);
        setIsStarting(true);

        try {
            const response = await signIn("demo", { redirect: false });
            if (response?.error) {
                setError(DEMO_UNAVAILABLE_ERROR);
                return;
            }

            await enterApp();
        } catch {
            setError(DEMO_UNAVAILABLE_ERROR);
        } finally {
            setIsStarting(false);
        }
    };

    return { error, isStarting, startDemo };
}
