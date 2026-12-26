import { ReactNode } from "react"
import { ShoppingList } from "@/types"
import { ListTitle } from "./ListTitle"
import { ListItems } from "./ListItems"

interface Props {
    list: ShoppingList
    aside?: ReactNode
}

export const SelectedList = ({ list, aside }: Props) => (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col lg:gap-[18px]">
        <ListTitle selectedList={list} />
        <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-[18px]">
            <ListItems selectedList={list} />
            {aside && <div className="hidden min-h-0 lg:block">{aside}</div>}
        </div>
    </div>
)
