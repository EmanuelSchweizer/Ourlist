import { ShoppingList } from "@/types"
import { ListItemRow } from "./ListItemRow"
import { NewItem } from "./NewItem"
import { JustBought } from "./JustBought"
import { useBoughtTransition } from "./useBoughtTransition"
import { useNow } from "../../../hooks/useNow"
import { isVisible } from "../../../lib/visibility"

interface Props {
    selectedList: ShoppingList
}

export const ListItems = ({ selectedList }: Props) => {
    const items = selectedList?.items ?? []
    const { isPending, isLeaving } = useBoughtTransition(items)
    const now = useNow()

    const unboughtItems = items
        .filter((item) => !item.bought || isPending(item.id) || isLeaving(item.id))
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

    const boughtItems = items
        .filter((item) => item.bought && !isPending(item.id) && !isLeaving(item.id) && isVisible(item, now))
        .sort((a, b) => new Date(b.boughtAt ?? b.updatedAt).getTime() - new Date(a.boughtAt ?? a.updatedAt).getTime())

    // The input sits below the items on small screens (thumb and keyboard) and above them on large ones.
    return (
        <div className="flex min-h-0 w-full flex-1 flex-col text-ink lg:gap-2">
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-2 lg:px-0">
                {items.length === 0 && (
                    <div className="flex flex-1 items-center justify-center text-sm text-muted">
                        No items yet
                    </div>
                )}
                {items.length > 0 && unboughtItems.length === 0 && (
                    <div className="flex shrink-0 items-center justify-center py-6 text-sm text-muted">
                        No items left to buy
                    </div>
                )}
                {unboughtItems.map((item) => (
                    <div
                        key={item.id}
                        className={`grid shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${isLeaving(item.id) ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
                            }`}
                    >
                        <div className="min-h-0 overflow-hidden">
                            <ListItemRow item={item} />
                        </div>
                    </div>
                ))}
                {boughtItems.length > 0 && <JustBought items={boughtItems} now={now} />}
            </div>
            <NewItem list={selectedList} />
        </div>
    )
}
