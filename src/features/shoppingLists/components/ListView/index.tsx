"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MdArrowBack } from "react-icons/md"
import { DefaultPageLayout } from "@/components/ui/DefaultPageLayout"
import { ErrorScreen } from "@/components/ui/ErrorScreen"
import { LoadingScreen } from "@/components/ui/LoadingScreen"
import { useShoppingListsStore } from "../../store"
import { ListActivity } from "../ListActivity"
import { SelectedList } from "../SelectedList"
import { ShoppingLists } from "../ShoppingLists"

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
        <DefaultPageLayout className="w-full sm:grid sm:grid-cols-3 gap-4">
            <div className="hidden sm:block h-full min-h-0">
                <ShoppingLists activeListId={list.id} />
            </div>
            <div className="h-full min-h-0 flex flex-col">
                <Link
                    href="/"
                    className="sm:hidden my-1 flex h-11 shrink-0 items-center gap-1 self-start rounded-full border border-border bg-white ps-3 pe-4 font-semibold text-ink"
                >
                    <MdArrowBack size={20} aria-hidden />
                    All lists
                </Link>
                <div className="flex-1 min-h-0">
                    <SelectedList list={list} />
                </div>
            </div>
            <div className="hidden sm:block sm:h-full sm:min-h-0">
                <ListActivity list={list} />
            </div>
        </DefaultPageLayout>
    )
}
