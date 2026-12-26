import { ShoppingList } from "@/types"
import { ActivityFeed } from "./ActivityFeed"
import { PurchaseChart } from "./PurchaseChart"

interface Props {
    list: ShoppingList
}

export const ListActivity = ({ list }: Props) => (
    <div className="w-full sm:h-full sm:flex sm:flex-col sm:min-h-0">
        <div className="w-full sm:min-h-0 mb-8 sm:mb-0 sm:mt-12">
            <ActivityFeed selectedList={list} />
        </div>
        <div className="w-full sm:flex-1 sm:min-h-0 sm:pt-4">
            <PurchaseChart selectedList={list} />
        </div>
    </div>
)
