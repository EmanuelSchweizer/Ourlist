import { ReactNode, useState } from "react"
import { Checkbox } from "@heroui/react"
import { useSession } from "next-auth/react"
import { ListItem } from "@/types"
import { Input } from "@/components/ui/Input"
import { useUpdateListItem } from "../../../../hooks/ListItems/updateListItem"
import { DeleteItemButton } from "./DeleteItemButton"

interface Props {
    item: ListItem
    isBought?: boolean
    trailing?: ReactNode
}

export const ListItemRow = ({ item, isBought = false, trailing }: Props) => {
    const session = useSession()
    const { handleSubmit: updateListItem } = useUpdateListItem()
    const [isUpdating, setIsUpdating] = useState(false)
    const [name, setName] = useState(item.name)
    const [syncedName, setSyncedName] = useState(item.name)
    if (item.name !== syncedName) {
        // Name changed from outside (e.g. another user via SignalR) — take it over into the input.
        setSyncedName(item.name)
        setName(item.name)
    }
    const [optimisticBought, setOptimisticBought] = useState<boolean | null>(null)
    const displayedBought = optimisticBought ?? item.bought
    const isAddedByOther = item.createdByUser.id !== Number(session.data?.user.id)

    const toggleBought = async () => {
        const previousBought = displayedBought
        const nextBought = !previousBought

        setOptimisticBought(nextBought)
        setIsUpdating(true)
        const success = await updateListItem(item.listId, item.id, { bought: nextBought })
        setIsUpdating(false)
        setOptimisticBought(success ? null : previousBought)
    }

    const handleNameBlur = async () => {
        const trimmedName = name.trim()
        if (!trimmedName) {
            setName(item.name)
            return
        }
        if (trimmedName === item.name) return

        setIsUpdating(true)
        await updateListItem(item.listId, item.id, { name: trimmedName })
        setIsUpdating(false)
    }

    return (
        <div className={`group flex items-center gap-3.5 px-4 ${isBought ? "h-[46px]" : "h-14 rounded-[18px] bg-white lg:h-[52px]"}`}>
            <Checkbox
                aria-label={`Mark ${item.name} as bought`}
                isSelected={displayedBought}
                onChange={toggleBought}
                className="shrink-0 [--accent-hover:var(--color-primary-hover)]"
            >
                {/* The padding enlarges the touch target around the box. */}
                <Checkbox.Content className="-m-2 p-2">
                    <Checkbox.Control className="size-7 rounded-[10px] border-2 border-control-border shadow-none before:rounded-[8px] in-data-[selected=true]:border-primary">
                        <Checkbox.Indicator className="size-[18px] [&_svg]:size-[18px] [&_svg]:stroke-3"/>
                    </Checkbox.Control>
                </Checkbox.Content>
            </Checkbox>
            <Input
                aria-label="item name"
                value={name}
                disabled={isUpdating}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleNameBlur}
                className={`min-w-0 flex-1 truncate border-0 bg-transparent px-1 py-0.5 shadow-none ${isBought ? "text-base sm:text-base" : "text-[17px] font-medium sm:text-[17px]"} ${displayedBought ? "text-muted line-through" : "text-ink"}`}
            />
            {isBought
                ? trailing
                : isAddedByOther && <span className="max-w-24 shrink-0 truncate text-[13px] text-muted">{item.createdByUser.name}</span>}
            <DeleteItemButton item={item} isUpdating={isUpdating} setIsUpdating={setIsUpdating}/>
        </div>
    )
}
