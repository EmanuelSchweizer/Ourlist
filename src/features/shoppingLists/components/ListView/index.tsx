"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ErrorScreen } from "@/components/ui/ErrorScreen"
import { LoadingScreen } from "@/components/ui/LoadingScreen"
import { ListStatistics } from "@/features/statistics/components/ListStatistics"
import { useShoppingListsStore } from "../../store"
import { SelectedList } from "../SelectedList"

interface Props {
    listId: number
}

export const ListView = ({ listId }: Props) => {
    const router = useRouter()
    const list = useShoppingListsStore((state) => state.shoppingLists.find((l) => l.id === listId))
    const hasLoaded = useShoppingListsStore((state) => state.hasLoaded)
    const error = useShoppingListsStore((state) => state.error)
    const fetchShoppingLists = useShoppingListsStore((state) => state.fetchShoppingLists)

    // Before the first load every id is unknown. Afterwards a missing list was deleted or never existed.
    const isUnknown = hasLoaded && !list

    useEffect(() => {
        if (isUnknown) router.replace("/")
    }, [isUnknown, router])

    if (!list && error) return <ErrorScreen message={error} onRetry={fetchShoppingLists} />
    if (!list) return <LoadingScreen />

    return (
        <div className="mx-auto h-full min-h-0 w-full max-w-7xl lg:px-8 lg:py-7">
            <SelectedList list={list} aside={<ListStatistics list={list} />} />
        </div>
    )
}
