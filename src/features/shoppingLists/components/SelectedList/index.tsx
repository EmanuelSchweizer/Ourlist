import { ShoppingList } from "@/types"
import { ListTitle } from "./ListTitle"
import { ListItems } from "./ListItems"

interface Props {
    list: ShoppingList
}

export const SelectedList = ({ list }: Props) => (
    <div className="w-full h-full min-w-0 flex flex-col min-h-0">
        <ListTitle selectedList={list} />
        <ListItems selectedList={list} />
    </div>
)
