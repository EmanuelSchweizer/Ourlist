import { useState } from "react";
import { showErrorToast, showSuccessToast } from "@/components/ui/toast";
import { createInviteLink } from "../../actions";

export function useInviteLink(listId: number) {
    const [link, setLink] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const create = async () => {
        setIsLoading(true);
        const response = await createInviteLink(listId);
        setIsLoading(false);

        if (!response.success) {
            showErrorToast(response.message);
            return;
        }
        setLink(`${window.location.origin}/join/${response.data.token}`);
    };

    const copy = async () => {
        if (!link) return;
        try {
            await navigator.clipboard.writeText(link);
            showSuccessToast("Link copied.");
        } catch {
            showErrorToast("Could not copy the link, please copy it yourself.");
        }
    };

    const send = async (listName: string) => {
        if (!link) return;
        // Closing the share menu rejects too, which is not an error.
        await navigator.share({ title: `Join "${listName}" on Ourlist`, url: link }).catch(() => {});
    };

    return { link, isLoading, create, copy, send };
}
