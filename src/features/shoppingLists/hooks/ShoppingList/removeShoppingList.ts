import { useState } from "react";
import { showErrorToast } from "@/components/ui/toast";
import { deleteShoppingList } from "../../actions";
import { useShoppingListsStore } from "../../store";

export function useRemoveShoppingList() {
    const removeShoppingListFromStore = useShoppingListsStore((state) => state.removeShoppingList);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleSubmit = async (listId: number) => {
        setIsLoading(true);
        deleteShoppingList(listId)
            .then((response) => {
                if (response.success) {
                    removeShoppingListFromStore(listId);
                } else {
                    showErrorToast(response.message);
                }
            })
            .finally(() => setIsLoading(false));
    };

    return {
        handleSubmit,
        isLoading,
    };
}
