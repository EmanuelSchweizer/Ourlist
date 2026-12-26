import { useRouter } from "next/navigation";

export function useEnterApp() {
    const router = useRouter();

    return async () => {
        // Refresh to ensure session is fully loaded before redirecting
        router.refresh();

        // Small delay to allow session to be established
        await new Promise(resolve => setTimeout(resolve, 100));

        router.push("/");
    };
}
