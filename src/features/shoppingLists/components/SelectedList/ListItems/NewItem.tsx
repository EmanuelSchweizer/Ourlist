import { Input } from "@/components/ui/Input"
import { useState } from "react"
import { ShoppingList } from "@/types"
import { useAddListItem } from "../../../hooks/ListItems/addListItem"
import { Button } from "@/components/ui/Button"
import { FaPlus } from "react-icons/fa6";

interface Props {
    list: ShoppingList
}

export const NewItem = ({ list }: Props) => {
    const [newItemName, setNewItemName] = useState("")
    const { handleSubmit: addListItem } = useAddListItem()

    const handleAdd = async () => {
        if (!newItemName.trim()) return
        await addListItem(list.id, newItemName)
        setNewItemName("")
    }

    return (
        <div className="flex items-center gap-3 px-4 py-3 border-t border-gray-200 bg-gray-50 shrink-0 rounded-b-2xl">
            <Input
                aria-label="new item name input"
                placeholder="Enter new item..."
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="bg-white shadow-none focus:shadow-field"
            />
            <Button
                aria-label="add item button"
                size="sm"
                isIconOnly
                intent="primary"
                isDisabled={!newItemName.trim()}
                onClick={handleAdd}
                className={"w-11"}
            >
                <FaPlus size={14}/>
            </Button>
        </div>
    )
}