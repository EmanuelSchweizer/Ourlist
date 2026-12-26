import Link from "next/link"
import { ShoppingList } from "@/types"
import { countWeeklyPurchases } from "../../../lib/weeklyPurchases"

const WEEKS = 7
const MAX_BAR_PX = 44
const MIN_BAR_PX = 4

interface Props {
    lists: ShoppingList[]
    now: Date
}

export const StatisticsTeaser = ({ lists, now }: Props) => {
    const counts = countWeeklyPurchases(lists, WEEKS, now)
    const thisWeek = counts[WEEKS - 1]
    const highest = Math.max(...counts, 1)

    return (
        <Link href="/statistics" className="flex items-center justify-between gap-4 rounded-3xl bg-ink px-5 py-[18px] text-white">
            <span className="flex flex-col gap-1">
                <span className="font-display text-[19px] font-bold">Statistics</span>
                <span className="text-sm text-on-ink-muted">
                    {thisWeek} {thisWeek === 1 ? "item" : "items"} bought this week
                </span>
            </span>
            <span aria-hidden className="flex h-11 items-end gap-[5px]">
                {counts.map((count, week) => (
                    <span
                        key={week}
                        className={`w-2.5 rounded ${week === WEEKS - 1 ? "bg-highlight" : "bg-on-ink-faint"}`}
                        style={{ height: Math.max((count / highest) * MAX_BAR_PX, MIN_BAR_PX) }}
                    />
                ))}
            </span>
        </Link>
    )
}
