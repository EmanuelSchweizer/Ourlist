import { ShoppingList } from "@/types"

const startOfWeek = (date: Date, weeksAgo: number) => {
    const daysSinceMonday = (date.getDay() + 6) % 7
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday - weeksAgo * 7)
}

// Purchases per week (Monday to Sunday, local time), oldest first and the current week last.
export const countWeeklyPurchases = (lists: ShoppingList[], weeks: number, now: Date): number[] => {
    const starts = Array.from({ length: weeks }, (_, index) => startOfWeek(now, weeks - 1 - index))
    const counts = starts.map(() => 0)

    lists.flatMap((list) => list.items).forEach((item) => {
        if (!item.bought || !item.boughtAt) return
        const boughtAt = new Date(item.boughtAt)
        const week = starts.findLastIndex((start) => boughtAt >= start)
        if (week >= 0) counts[week] += 1
    })

    return counts
}
