import Link from "next/link"
import { useSession } from "next-auth/react"
import { IoIosArrowForward } from "react-icons/io"
import { Avatar } from "@/components/ui/Avatar"
import { ShoppingList } from "@/types"

interface Props {
    list: ShoppingList
    isActive: boolean
    isLast: boolean
}

export const ShoppingListRow = ({ list, isActive, isLast }: Props) => {
    const session = useSession()
    const isUserListOwner = Number(session.data?.user.id) === list.ownerId

    return (
        <Link
            href={`/lists/${list.id}`}
            aria-current={isActive ? "page" : undefined}
            className={`block hover:bg-primary-soft border-l-4 rounded-lg ${isActive ? "bg-primary-soft text-primary border-primary" : "border-transparent"}`}
        >
            <div className={`flex min-h-14 items-center justify-between mx-3 px-4 ${isLast ? "" : "border-b border-border"}`}>
                <div className="flex items-center min-w-0 gap-2">
                    <p className="truncate">{list.name}</p>
                    {!isUserListOwner && <Avatar name={list.ownerName} size="sm" className="shrink-0" />}
                </div>
                <div className={`flex items-center space-x-2 ${isActive ? "text-primary" : "text-muted"}`}>
                    <p>{`${list.items.filter(i => i.bought).length} / ${list.items.length}`}</p>
                    <IoIosArrowForward width={20} height={20} />
                </div>
            </div>
        </Link>
    )
}
