import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { showErrorToast } from "@/components/ui/toast";
import { deleteAccount } from "@/features/auth/actions/deleteAccount";
import { useShoppingListsStore } from "@/features/shoppingLists/store";

export const useDeleteAccount = () => {
    const router = useRouter();
    const setShoppingLists = useShoppingListsStore((state) => state.setShoppingLists);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        const response = await deleteAccount();
        if (!response.success) {
            showErrorToast(response.message);
            setIsDeleting(false);
            return;
        }

        // The backend already removed the refresh tokens, so there is nothing to log out there.
        await signOut({ redirect: false });
        setShoppingLists([]);
        router.refresh();
        router.push("/signIn");
    };

    return { handleDelete, isDeleting };
};
