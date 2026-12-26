import { ListItem, ShoppingList } from "@/types"

const MAX_SUGGESTIONS = 5

export type Suggestion = { name: string; count: number }

type Usage = Suggestion & { lastAddedAt: number }

export const normalizeName = (name: string) => name.trim().toLowerCase()

/** Index in `name` of the first word that starts with `query`, or -1. */
export const findWordStart = (name: string, query: string): number =>
    ` ${name.toLowerCase()}`.indexOf(` ${normalizeName(query)}`)

const collectUsages = (items: ListItem[]): Map<string, Usage> => {
    const usages = new Map<string, Usage>()
    for (const item of items) {
        const key = normalizeName(item.name)
        const addedAt = new Date(item.createdAt).getTime()
        const usage = usages.get(key) ?? { name: "", count: 0, lastAddedAt: -Infinity }
        const isLatest = addedAt > usage.lastAddedAt
        usages.set(key, {
            name: isLatest ? item.name.trim() : usage.name,
            count: usage.count + 1,
            lastAddedAt: isLatest ? addedAt : usage.lastAddedAt,
        })
    }
    return usages
}

export const getSuggestions = (lists: ShoppingList[], listId: number, query: string): Suggestion[] => {
    if (!normalizeName(query)) return []

    const openNames = new Set(
        lists.find((list) => list.id === listId)?.items
            .filter((item) => !item.bought)
            .map((item) => normalizeName(item.name))
    )

    return [...collectUsages(lists.flatMap((list) => list.items))]
        .filter(([key]) => !openNames.has(key) && findWordStart(key, query) >= 0)
        .map(([, usage]) => usage)
        .sort((a, b) => b.count - a.count || b.lastAddedAt - a.lastAddedAt)
        .slice(0, MAX_SUGGESTIONS)
        .map(({ name, count }) => ({ name, count }))
}
