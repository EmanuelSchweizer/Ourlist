import { ListItem } from "@/types"

const MINUTE_MS = 60 * 1000

export const BOUGHT_VISIBLE_MS = 30 * MINUTE_MS
export const BOUGHT_VISIBLE_MINUTES = BOUGHT_VISIBLE_MS / MINUTE_MS

const msLeft = (boughtAt: Date, now: Date) => new Date(boughtAt).getTime() + BOUGHT_VISIBLE_MS - now.getTime()

export const isVisible = (item: ListItem, now: Date): boolean =>
    !item.bought || !item.boughtAt || msLeft(item.boughtAt, now) > 0

export const minutesLeft = (item: ListItem, now: Date): number => {
    if (!item.boughtAt) return 0
    const minutes = Math.ceil(msLeft(item.boughtAt, now) / MINUTE_MS)
    // Capped, because "now" can be older than a purchase and the server clock can be ahead.
    return Math.min(Math.max(minutes, 0), BOUGHT_VISIBLE_MINUTES)
}
