import { useNow } from "@/features/shoppingLists/hooks/useNow"
import { ShoppingList } from "@/types"
import { computeStatistics } from "../lib/computeStatistics"
import { BuyerChart } from "./charts/BuyerChart"
import { TimelineChart } from "./charts/TimelineChart"

// The charts beside a list on large screens.
export const ListStatistics = ({ list }: { list: ShoppingList }) => {
    const now = useNow()
    const { buyers, timeline, granularity } = computeStatistics([list], { listId: list.id, period: "8w" }, now)

    return (
        <div className="flex h-full min-h-0 flex-col gap-3.5 overflow-y-auto">
            <BuyerChart buyers={buyers} subtitle="This list, last 8 weeks" />
            <TimelineChart timeline={timeline} granularity={granularity} subtitle="This list" />
        </div>
    )
}
