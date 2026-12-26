import { ShoppingList } from "@/types"

export const startOfWeek = (date: Date, weeksAgo: number) => {
    const daysSinceMonday = (date.getDay() + 6) % 7
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday - weeksAgo * 7)
}

// Oldest first and the current week last.
export const weekStarts = (weeks: number, now: Date): Date[] =>
    Array.from({ length: weeks }, (_, index) => startOfWeek(now, weeks - 1 - index))

// A period lasts until the next one starts. Dates before the first one are not counted.
export const countPerPeriod = (dates: Date[], starts: Date[]): number[] => {
    const counts = starts.map(() => 0)
    dates.forEach((date) => {
        const period = starts.findLastIndex((start) => date >= start)
        if (period >= 0) counts[period] += 1
    })
    return counts
}

// Purchases per week (Monday to Sunday, local time).
export const countWeeklyPurchases = (lists: ShoppingList[], weeks: number, now: Date): number[] => {
    const boughtAt = lists.flatMap((list) => list.items)
        .flatMap((item) => (item.bought && item.boughtAt ? [new Date(item.boughtAt)] : []))
    return countPerPeriod(boughtAt, weekStarts(weeks, now))
}
