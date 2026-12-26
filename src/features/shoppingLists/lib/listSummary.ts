import { ShoppingList, UserSummary } from "@/types"
import { isVisible } from "./visibility"

const PREVIEW_COUNT = 3
const MINUTE_MS = 60 * 1000
const HOUR_MINUTES = 60
const DAY_HOURS = 24

export type ListSummary = {
    openCount: number
    progress: number
    lastChangedAt: Date
    preview: string[]
    moreCount: number
}

// The list's own updatedAt does not change with its items.
const lastChange = (list: ShoppingList): Date =>
    new Date(Math.max(
        new Date(list.updatedAt).getTime(),
        ...list.items.map((item) => new Date(item.updatedAt).getTime()),
    ))

export const summarizeList = (list: ShoppingList, now: Date): ListSummary => {
    const open = list.items.filter((item) => !item.bought)
    const boughtCount = list.items.filter((item) => item.bought && isVisible(item, now)).length
    const preview = open.slice(0, PREVIEW_COUNT).map((item) => item.name)

    return {
        openCount: open.length,
        progress: boughtCount === 0 ? 0 : boughtCount / (open.length + boughtCount),
        lastChangedAt: lastChange(list),
        preview,
        moreCount: open.length - preview.length,
    }
}

export const sortByLastChange = (lists: ShoppingList[]): ShoppingList[] =>
    [...lists].sort((a, b) => lastChange(b).getTime() - lastChange(a).getTime())

export const getParticipants = (list: ShoppingList): UserSummary[] =>
    list.participants ?? [{ id: list.ownerId, name: list.ownerName }]

const ago = (amount: number, unit: string) => `Updated ${amount} ${unit}${amount === 1 ? "" : "s"} ago`

export const formatUpdatedAgo = (changedAt: Date, now: Date): string => {
    const minutes = Math.floor((now.getTime() - changedAt.getTime()) / MINUTE_MS)
    if (minutes < 1) return "Updated just now"
    if (minutes < HOUR_MINUTES) return `Updated ${minutes} min ago`

    const hours = Math.floor(minutes / HOUR_MINUTES)
    if (hours < DAY_HOURS) return ago(hours, "hour")
    return ago(Math.floor(hours / DAY_HOURS), "day")
}
