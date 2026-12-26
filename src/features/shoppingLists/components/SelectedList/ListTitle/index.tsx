import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { FiChevronLeft } from "react-icons/fi"
import { IoStatsChartOutline } from "react-icons/io5"
import { AvatarStack } from "@/components/ui/AvatarStack"
import { Input } from "@/components/ui/Input"
import { MenuSlot } from "@/components/ui/MenuSlot"
import { ShoppingList } from "@/types"
import { useUpdateShoppingList } from "../../../hooks/ShoppingList/updateShoppingList"
import { getParticipants } from "../../../lib/listSummary"
import { useShoppingListsStore } from "../../../store"
import { ConnectionStatus } from "../../ConnectionStatus"
import { HEADER_BUTTON_CLASSES } from "./headerButton"
import { OptionsButton } from "./OptionsButton"

interface Props {
    selectedList: ShoppingList
}

const TITLE_CLASSES = "font-display text-4xl font-extrabold leading-tight text-ink lg:text-[34px]"

const describeList = (list: ShoppingList, userId: number) => {
    const toBuy = `${list.items.filter((item) => !item.bought).length} to buy`
    const others = getParticipants(list).filter((user) => user.id !== userId).map((user) => user.name)
    return others.length === 0 ? toBuy : `${toBuy} · shared with ${others.join(", ")}`
}

export const ListTitle = ({ selectedList }: Props) => {
    const session = useSession()
    const isConnected = useShoppingListsStore((state) => state.isConnected)
    const [isUpdating, setIsUpdating] = useState(false)
    const [name, setName] = useState(selectedList.name)
    const [syncedName, setSyncedName] = useState(selectedList.name)
    const { handleSubmit: updateShoppingList } = useUpdateShoppingList()

    const userId = Number(session.data?.user.id)
    const isUserListOwner = userId === selectedList.ownerId

    if (selectedList.name !== syncedName) {
        // Name changed from outside (e.g. another user via SignalR) — take it over into the input.
        setSyncedName(selectedList.name)
        setName(selectedList.name)
    }

    const handleNameBlur = async () => {
        const trimmedName = name.trim()
        if (!trimmedName) {
            setName(selectedList.name)
            return
        }
        if (trimmedName === selectedList.name) return

        setIsUpdating(true)
        await updateShoppingList(selectedList.id, trimmedName)
        setIsUpdating(false)
    }

    // On small screens this replaces the app's top bar: navigation first, then the title.
    return (
        <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 px-4 pt-[18px] lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:px-0 lg:pt-0">
            <div className="col-start-1 row-start-1 flex items-center gap-2 justify-self-start lg:hidden">
                <MenuSlot />
                <Link
                    href="/"
                    className="flex h-11 items-center gap-1 rounded-full border border-border bg-white ps-2.5 pe-4 text-[15px] font-semibold text-ink"
                >
                    <FiChevronLeft className="size-5" aria-hidden />
                    All lists
                </Link>
            </div>
            <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3 lg:gap-2.5">
                {!isConnected && <div className="lg:hidden"><ConnectionStatus /></div>}
                <Link
                    href={`/statistics?list=${selectedList.id}`}
                    aria-label="Statistics for this list"
                    className={`${HEADER_BUTTON_CLASSES} inline-flex lg:hidden`}
                >
                    <IoStatsChartOutline className="size-5" aria-hidden />
                </Link>
                <OptionsButton list={selectedList} />
            </div>
            <div className="col-start-1 row-start-2 flex min-w-0 flex-col gap-0.5 self-end ps-1 pt-4 pb-3.5 lg:row-start-1 lg:p-0">
                <h1 className={`${TITLE_CLASSES} min-w-0 truncate`}>
                    {isUserListOwner
                        ? <Input
                            aria-label="list name"
                            disabled={isUpdating}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={handleNameBlur}
                            className={`${TITLE_CLASSES} truncate rounded-lg border-0 bg-transparent p-0 shadow-none sm:text-4xl`}
                        />
                        : name}
                </h1>
                <span className="truncate text-sm text-muted lg:text-[15px]">{describeList(selectedList, userId)}</span>
            </div>
            <div className="col-start-2 row-start-2 self-end justify-self-end pe-1 pt-4 pb-3.5 lg:row-start-1 lg:self-center lg:p-0">
                <AvatarStack users={getParticipants(selectedList)} avatarClassName="text-[13px] lg:size-[34px] lg:text-sm" />
            </div>
        </header>
    )
}
