import { ShoppingList } from "@/types"

export interface PurchaseSegment {
    key: string
    label: string
    count: number
    color: string
}

const BUYER_COLORS = [1, 2, 3, 4].map(n => `var(--color-chart-${n})`)

// Buyers beyond this count fold into "Others" so the legend stays readable.
const MAX_INDIVIDUAL_BUYERS = BUYER_COLORS.length
const OTHERS_COLOR = "#008300"
const UNBOUGHT_COLOR = "#6b7280"

export const computePurchaseBreakdown = (selectedList: ShoppingList): PurchaseSegment[] => {
    const boughtByBuyer = new Map<number, { name: string; count: number }>()
    let unboughtCount = 0

    selectedList.items.forEach(item => {
        if (item.bought && item.boughtByUser) {
            const existing = boughtByBuyer.get(item.boughtByUser.id)
            if (existing) {
                existing.count += 1
            } else {
                boughtByBuyer.set(item.boughtByUser.id, { name: item.boughtByUser.name, count: 1 })
            }
        } else {
            unboughtCount += 1
        }
    })

    const buyers = Array.from(boughtByBuyer.entries())
        .sort(([a], [b]) => a - b)
        .map(([id, value]) => ({ id, ...value }))

    const segments: PurchaseSegment[] = buyers.slice(0, MAX_INDIVIDUAL_BUYERS).map((buyer, index) => ({
        key: `buyer-${buyer.id}`,
        label: buyer.name,
        count: buyer.count,
        color: BUYER_COLORS[index],
    }))

    const overflowBuyers = buyers.slice(MAX_INDIVIDUAL_BUYERS)
    if (overflowBuyers.length > 0) {
        segments.push({
            key: "others",
            label: "Others",
            count: overflowBuyers.reduce((sum, b) => sum + b.count, 0),
            color: OTHERS_COLOR,
        })
    }

    if (unboughtCount > 0) {
        segments.push({ key: "unbought", label: "Not bought yet", count: unboughtCount, color: UNBOUGHT_COLOR })
    }

    return segments
}
