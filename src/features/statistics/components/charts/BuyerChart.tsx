import { useSession } from "next-auth/react"
import { Doughnut } from "react-chartjs-2"
import { Buyer } from "../../lib/computeStatistics"
import { describeValues } from "../../lib/formatStatistics"
import { themeColor } from "./chartSetup"
import { ChartCard } from "./ChartCard"

const COLORS = [
    { token: "chart-1", className: "bg-chart-1" },
    { token: "chart-2", className: "bg-chart-2" },
    { token: "chart-3", className: "bg-chart-3" },
    { token: "chart-4", className: "bg-chart-4" },
]

interface Props {
    buyers: Buyer[]
    subtitle: string
}

export const BuyerChart = ({ buyers, subtitle }: Props) => {
    const session = useSession()
    const userId = Number(session.data?.user.id)

    const named = buyers.map((buyer) => ({ name: buyer.userId === userId ? "You" : buyer.name, share: buyer.share }))
    // Buyers beyond the number of colors are summed up, so every segment stays distinct.
    const segments = named.length <= COLORS.length ? named : [
        ...named.slice(0, COLORS.length - 1),
        { name: "Others", share: named.slice(COLORS.length - 1).reduce((sum, buyer) => sum + buyer.share, 0) },
    ]
    const labels = segments.map((segment) => segment.name)
    const percentages = segments.map((segment) => `${Math.round(segment.share * 100)}%`)

    return (
        <ChartCard title="Who shops" subtitle={subtitle}>
            {segments.length === 0 ? (
                <p className="text-sm text-muted">No purchases in this period</p>
            ) : (
                <div className="flex items-center gap-5">
                    <div role="img" aria-label={describeValues("Who shops", labels, percentages)} className="relative size-32 shrink-0">
                        <Doughnut
                            data={{
                                labels,
                                datasets: [{
                                    data: segments.map((segment) => Math.round(segment.share * 100)),
                                    backgroundColor: COLORS.slice(0, segments.length).map((color) => themeColor(color.token)),
                                }],
                            }}
                            options={{ maintainAspectRatio: false, cutout: "65%" }}
                        />
                    </div>
                    <ul className="flex min-w-0 flex-1 flex-col gap-2.5 text-sm">
                        {segments.map((segment, index) => (
                            <li key={index} className="flex items-center gap-2">
                                <span aria-hidden className={`size-3 shrink-0 rounded ${COLORS[index].className}`} />
                                <span className="min-w-0 flex-1 truncate">{segment.name}</span>
                                <strong>{percentages[index]}</strong>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </ChartCard>
    )
}
