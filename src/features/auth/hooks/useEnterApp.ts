import { useRouter } from "next/navigation";

export function useEnterApp() {
    const router = useRouter();

    return async (path = "/") => {
        // Refreshing the sign in page redirects to the start page, which would win over another target.
        if (path !== "/") {
            router.push(path);
            return;
        }

        // Refresh to ensure session is fully loaded before redirecting
        router.refresh();

        // Small delay to allow session to be established
        await new Promise(resolve => setTimeout(resolve, 100));

        router.push(path);
    };
}
