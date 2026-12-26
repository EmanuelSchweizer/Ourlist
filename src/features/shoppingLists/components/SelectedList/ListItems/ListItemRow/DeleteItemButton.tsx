import { Button } from "@/components/ui/Button"
import { MdDeleteOutline } from "react-icons/md"
import { useRemoveListItem } from "@/features/shoppingLists/hooks/ListItems/removeListItem";
import { ListItem } from "@/types";

interface Props {
    setIsUpdating: (isUpdating: boolean) => void;
    isUpdating: boolean;
    item: ListItem;
}

export const DeleteItemButton = ({ setIsUpdating, isUpdating, item }: Props) => {
    const { handleSubmit: removeListItem } = useRemoveListItem()

    const handleDelete = async () => {
        setIsUpdating(true)
        await removeListItem(item.listId, item.id)
    }

    return (
        <Button
            aria-label="delete item button"
            isIconOnly
            intent="light"
            isDisabled={isUpdating}
            className="-me-3 size-11 min-w-11 shrink-0 rounded-[14px] text-muted hover:bg-danger/10 hover:text-danger transition-opacity opacity-100 [@media(hover:hover)]:opacity-0 group-hover:opacity-100! group-focus-within:opacity-100!"
            onPress={handleDelete}
        >
            <MdDeleteOutline size={18} aria-hidden />
        </Button>
    )
}