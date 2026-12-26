"use client"

import { useSession } from "next-auth/react"
import { Avatar } from "@/components/ui/Avatar"
import { ShoppingList } from "@/types"
import { groupActivity } from "../../ListActivity/ActivityFeed/groupActivity"

const MAX_EVENTS = 4

interface Props {
    lists: ShoppingList[]
    className?: string
}

export const RecentActivity = ({ lists, className = "" }: Props) => {
    const session = useSession()
    const userId = Number(session.data?.user.id)
    const events = groupActivity(lists.flatMap((list) => list.items)).slice(0, MAX_EVENTS)

    return (
        <section className={`flex flex-col gap-3.5 rounded-3xl bg-white p-[18px] ${className}`}>
            <div className="flex flex-col gap-0.5">
                <h2 className="text-lg font-bold">Recently</h2>
                <span className="text-[13px] text-muted">Across all lists</span>
            </div>
            {events.length === 0 ? (
                <p className="text-sm text-muted">No activity yet</p>
            ) : (
                <ul className="flex flex-col gap-3.5">
                    {events.map((event) => (
                        <li key={event.key} className="flex items-center gap-3">
                            <Avatar name={event.userName} className="size-[34px] shrink-0 border-2 border-white" />
                            <div className="flex min-w-0 flex-col text-sm">
                                <span>
                                    <strong>{event.userId === userId ? "You" : event.userName}</strong>{" "}
                                    {event.type} {event.itemNames.length} {event.itemNames.length === 1 ? "item" : "items"}
                                </span>
                                <span className="truncate text-muted">{event.itemNames.join(", ")}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
