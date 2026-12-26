"use client"

import { useState } from "react"
import Link from "next/link"
import { FiChevronLeft } from "react-icons/fi"
import { ErrorScreen } from "@/components/ui/ErrorScreen"
import { LoadingScreen } from "@/components/ui/LoadingScreen"
import { MenuSlot } from "@/components/ui/MenuSlot"
import { useNow } from "@/features/shoppingLists/hooks/useNow"
import { useShoppingListsStore } from "@/features/shoppingLists/store"
import { computeStatistics, Period } from "../lib/computeStatistics"
import { AddedVsBoughtChart } from "./charts/AddedVsBoughtChart"
import { BuyerChart } from "./charts/BuyerChart"
import { FilterChips } from "./FilterChips"
import { StatTiles } from "./StatTiles"
import { TimelineChart } from "./charts/TimelineChart"
import { TopItemsChart } from "./charts/TopItemsChart"
import { WeekdayChart } from "./charts/WeekdayChart"

const PERIODS: { value: Period; label: string; description: string }[] = [
    { value: "4w", label: "4 weeks", description: "Last 4 weeks" },
    { value: "8w", label: "8 weeks", description: "Last 8 weeks" },
    { value: "year", label: "Year", description: "Last 12 months" },
    { value: "all", label: "All", description: "All time" },
]

export const StatisticsView = ({ initialListId }: { initialListId: number | null }) => {
    const lists = useShoppingListsStore((state) => state.shoppingLists)
    const hasLoaded = useShoppingListsStore((state) => state.hasLoaded)
    const error = useShoppingListsStore((state) => state.error)
    const fetchShoppingLists = useShoppingListsStore((state) => state.fetchShoppingLists)
    const [chosenListId, setChosenListId] = useState(initialListId)
    const [period, setPeriod] = useState<Period>("8w")
    const now = useNow()

    if (!hasLoaded && lists.length === 0) {
        return error ? <ErrorScreen message={error} onRetry={fetchShoppingLists} /> : <LoadingScreen />
    }

    const listId = lists.some((list) => list.id === chosenListId) ? chosenListId : null
    const originList = lists.find((list) => list.id === initialListId)
    const statistics = computeStatistics(lists, { listId, period }, now)
    const { timeline, granularity, buyers, topItems, weekdays, busiestWeekday } = statistics
    const periodDescription = PERIODS.find(({ value }) => value === period)!.description
    const isEmpty = timeline.every((bucket) => bucket.added === 0 && bucket.bought === 0)

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto flex max-w-xl flex-col gap-3 px-4 pt-[18px] pb-8 lg:max-w-6xl lg:gap-[18px] lg:px-8 lg:py-7">
                <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                        <MenuSlot />
                        <Link
                            href={originList ? `/lists/${originList.id}` : "/"}
                            aria-label={originList ? `Back to ${originList.name}` : "All lists"}
                            className="flex size-11 shrink-0 items-center justify-center rounded-[14px] border border-border bg-white text-ink lg:hidden"
                        >
                            <FiChevronLeft className="size-5" aria-hidden />
                        </Link>
                        <h1 className="text-[28px] font-extrabold lg:text-[34px]">Statistics</h1>
                    </div>
                    <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:gap-[18px]">
                        <FilterChips
                            label="List"
                            options={[{ value: null, label: "All lists" }, ...lists.map((list) => ({ value: list.id, label: list.name }))]}
                            selected={listId}
                            onSelect={setChosenListId}
                        />
                        <FilterChips label="Period" options={PERIODS} selected={period} onSelect={setPeriod} />
                    </div>
                </div>
                {isEmpty ? (
                    <p className="rounded-3xl bg-white px-5 py-10 text-center text-muted">No purchases yet</p>
                ) : (
                    <>
                        <StatTiles statistics={statistics} />
                        <div className="grid gap-3 lg:grid-cols-3 lg:gap-3.5">
                            <TimelineChart
                                timeline={timeline}
                                granularity={granularity}
                                subtitle={periodDescription}
                                className="lg:col-span-2"
                            />
                            <BuyerChart buyers={buyers} subtitle="Share of purchased items" />
                            <TopItemsChart items={topItems} />
                            <WeekdayChart weekdays={weekdays} busiestWeekday={busiestWeekday} />
                            <AddedVsBoughtChart timeline={timeline} granularity={granularity} />
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
