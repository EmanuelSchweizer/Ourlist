import { StatisticsView } from "@/features/statistics/components/StatisticsView";

interface Props {
    searchParams: Promise<{ list?: string }>
}

export default async function StatisticsPage({ searchParams }: Props) {
    const { list } = await searchParams
    const listId = list ? Number(list) : null

    // The key resets the filters when the URL changes while the page stays mounted.
    return <StatisticsView key={listId} initialListId={listId} />
}
