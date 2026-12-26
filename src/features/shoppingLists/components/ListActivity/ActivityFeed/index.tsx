"use client"

import { useSession } from "next-auth/react"
import { ShoppingList } from "@/types"
import { groupActivity } from "./groupActivity"
import { ActivityItem } from "./ActivityItem"

interface Props {
    selectedList: ShoppingList
}

export const ActivityFeed = ({ selectedList }: Props) => {
    const session = useSession()
    const userId = Number(session.data?.user.id)

    const groups = groupActivity(selectedList.items)

    if (groups.length === 0) return <p className="text-center text-sm text-muted">No items yet</p>

    return (
        <ul className="space-y-3">
            {groups.map(group => (
                <ActivityItem key={group.key} group={group} isCurrentUser={group.userId === userId} />
            ))}
        </ul>
    )
}
