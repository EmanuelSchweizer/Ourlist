import { normalizeName } from "@/features/shoppingLists/lib/suggestions"
import { countPerPeriod, startOfWeek, weekStarts } from "@/features/shoppingLists/lib/weeklyPurchases"
import { ListItem, ShoppingList } from "@/types"

const TOP_ITEM_COUNT = 6
const MONTHS_PER_YEAR = 12

export type Period = "4w" | "8w" | "year" | "all"

export type Granularity = "week" | "month"

export type Bucket = { start: Date; added: number; bought: number }

export type ItemCount = { name: string; count: number }

export type Buyer = { userId: number | null; name: string; count: number; share: number }

export type Statistics = {
    boughtTotal: number
    boughtThisWeek: number
    medianMsToBuy: number | null
    weekdays: number[] // Monday first
    busiestWeekday: number | null
    granularity: Granularity
    timeline: Bucket[]
    topItems: ItemCount[]
    buyers: Buyer[]
}

export type StatisticsFilter = { listId: number | null; period: Period }

type Purchase = { item: ListItem; boughtAt: Date }

// The API sends dates as strings.
const toPurchases = (items: ListItem[]): Purchase[] =>
    items.flatMap((item) => (item.bought && item.boughtAt ? [{ item, boughtAt: new Date(item.boughtAt) }] : []))

const monthStarts = (months: number, now: Date): Date[] =>
    Array.from({ length: months }, (_, index) => new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1))

const monthsSinceOldest = (items: ListItem[], now: Date): number => {
    const oldest = new Date(items.reduce(
        (earliest, item) => Math.min(earliest, new Date(item.createdAt).getTime()),
        now.getTime(),
    ))
    return (now.getFullYear() - oldest.getFullYear()) * MONTHS_PER_YEAR + now.getMonth() - oldest.getMonth() + 1
}

const bucketStarts = (period: Period, items: ListItem[], now: Date): Date[] => {
    switch (period) {
        case "4w": return weekStarts(4, now)
        case "8w": return weekStarts(8, now)
        case "year": return monthStarts(MONTHS_PER_YEAR, now)
        case "all": return monthStarts(monthsSinceOldest(items, now), now)
    }
}

const median = (values: number[]): number | null => {
    if (values.length === 0) return null
    const sorted = [...values].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

const countWeekdays = (purchases: Purchase[]): number[] => {
    const counts = Array.from({ length: 7 }, () => 0)
    purchases.forEach(({ boughtAt }) => counts[(boughtAt.getDay() + 6) % 7] += 1)
    return counts
}

// Spellings are merged, the latest one is shown.
const countTopItems = (purchases: Purchase[]): ItemCount[] => {
    const counts = new Map<string, ItemCount>()
    const latestFirst = [...purchases].sort((a, b) => b.boughtAt.getTime() - a.boughtAt.getTime())
    latestFirst.forEach(({ item }) => {
        const key = normalizeName(item.name)
        const entry = counts.get(key) ?? { name: item.name.trim(), count: 0 }
        counts.set(key, { ...entry, count: entry.count + 1 })
    })
    // The sort is stable, so items with the same count stay in the order of their latest purchase.
    return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, TOP_ITEM_COUNT)
}

const countBuyers = (purchases: Purchase[]): Buyer[] => {
    const buyers = new Map<number | null, Buyer>()
    purchases.forEach(({ item }) => {
        const userId = item.boughtByUser?.id ?? null
        const buyer = buyers.get(userId)
            ?? { userId, name: item.boughtByUser?.name ?? "Deleted user", count: 0, share: 0 }
        buyers.set(userId, { ...buyer, count: buyer.count + 1 })
    })
    return [...buyers.values()]
        .map((buyer) => ({ ...buyer, share: buyer.count / purchases.length }))
        .sort((a, b) => b.count - a.count || (a.userId ?? Infinity) - (b.userId ?? Infinity))
}

export const computeStatistics = (
    lists: ShoppingList[],
    { listId, period }: StatisticsFilter,
    now: Date,
): Statistics => {
    const items = lists.filter((list) => listId === null || list.id === listId).flatMap((list) => list.items)
    const starts = bucketStarts(period, items, now)
    const allPurchases = toPurchases(items)
    const purchases = allPurchases.filter(({ boughtAt }) => boughtAt >= starts[0])

    const added = countPerPeriod(items.map((item) => new Date(item.createdAt)), starts)
    const bought = countPerPeriod(purchases.map(({ boughtAt }) => boughtAt), starts)
    const weekdays = countWeekdays(purchases)

    return {
        boughtTotal: purchases.length,
        boughtThisWeek: allPurchases.filter(({ boughtAt }) => boughtAt >= startOfWeek(now, 0)).length,
        medianMsToBuy: median(purchases.map(({ item, boughtAt }) => boughtAt.getTime() - new Date(item.createdAt).getTime())),
        weekdays,
        busiestWeekday: purchases.length === 0 ? null : weekdays.indexOf(Math.max(...weekdays)),
        granularity: period === "4w" || period === "8w" ? "week" : "month",
        timeline: starts.map((start, index) => ({ start, added: added[index], bought: bought[index] })),
        topItems: countTopItems(purchases),
        buyers: countBuyers(purchases),
    }
}
