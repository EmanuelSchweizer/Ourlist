"use client"

import { FaPlus } from "react-icons/fa6"
import { ErrorScreen } from "@/components/ui/ErrorScreen"
import { LoadingScreen } from "@/components/ui/LoadingScreen"
import { useNow } from "../../hooks/useNow"
import { sortByLastChange, summarizeList } from "../../lib/listSummary"
import { useShoppingListsStore } from "../../store"
import { AddNewListButton } from "./AddNewListButton"
import { FeaturedListCard } from "./ListCards/FeaturedListCard"
import { Greeting } from "./Greeting"
import { ListCard } from "./ListCards/ListCard"
import { RecentActivity } from "./Widgets/RecentActivity"
import { StatisticsTeaser } from "./Widgets/StatisticsTeaser"

export const ShoppingLists = () => {
    const shoppingLists = useShoppingListsStore((state) => state.shoppingLists)
    const hasLoaded = useShoppingListsStore((state) => state.hasLoaded)
    const error = useShoppingListsStore((state) => state.error)
    const fetchShoppingLists = useShoppingListsStore((state) => state.fetchShoppingLists)
    const now = useNow()

    if (!hasLoaded && shoppingLists.length === 0) {
        return error ? <ErrorScreen message={error} onRetry={fetchShoppingLists} /> : <LoadingScreen />
    }

    const [featured, ...others] = sortByLastChange(shoppingLists)
    const openCount = shoppingLists.reduce((sum, list) => sum + summarizeList(list, now).openCount, 0)

    return (
        <div className="relative h-full">
            <div className="h-full overflow-y-auto">
                <div className="mx-auto flex max-w-xl flex-col gap-3.5 px-4 pt-2 pb-28 lg:mx-0 lg:max-w-6xl lg:gap-[18px] lg:px-8 lg:py-7">
                    <Greeting openCount={openCount} listCount={shoppingLists.length} />
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-[18px]">
                        <div className="flex min-w-0 flex-col gap-3 lg:gap-3.5">
                            {featured ? (
                                <FeaturedListCard list={featured} now={now} />
                            ) : (
                                <p className="rounded-3xl bg-white px-5 py-10 text-center text-muted">No lists yet</p>
                            )}
                            {others.map((list) => (
                                <ListCard key={list.id} list={list} now={now} />
                            ))}
                        </div>
                        <div className="flex min-w-0 flex-col gap-3.5">
                            <StatisticsTeaser lists={shoppingLists} now={now} />
                            <RecentActivity lists={shoppingLists} className="hidden lg:flex" />
                        </div>
                    </div>
                </div>
            </div>
            {/* On large screens the sidebar holds this button. */}
            <AddNewListButton className="absolute right-5 bottom-6 h-14 gap-2 rounded-[20px] ps-4 pe-5 text-base font-bold shadow-[0_10px_24px_rgba(91,33,182,0.35)] lg:hidden">
                <FaPlus className="size-4" aria-hidden />
                New list
            </AddNewListButton>
        </div>
    )
}
