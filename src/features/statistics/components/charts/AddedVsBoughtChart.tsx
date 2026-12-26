import { Line } from "react-chartjs-2"
import { Bucket, Granularity } from "../../lib/computeStatistics"
import { describeValues, formatBucketLabels } from "../../lib/formatStatistics"
import { themeColor } from "./chartSetup"
import { ChartCard } from "./ChartCard"

interface Props {
    timeline: Bucket[]
    granularity: Granularity
}

export const AddedVsBoughtChart = ({ timeline, granularity }: Props) => {
    const labels = formatBucketLabels(timeline, granularity)
    const description = describeValues(
        "Added vs. bought",
        labels,
        timeline.map((bucket) => `${bucket.added} added, ${bucket.bought} bought`),
    )

    return (
        <ChartCard title="Added vs. bought" subtitle="Are you keeping up?">
            <div role="img" aria-label={description} className="relative h-36">
                <Line
                    data={{
                        labels,
                        datasets: [
                            {
                                label: "Bought",
                                data: timeline.map((bucket) => bucket.bought),
                                borderColor: themeColor("chart-1"),
                                backgroundColor: themeColor("chart-1"),
                            },
                            {
                                label: "Added",
                                data: timeline.map((bucket) => bucket.added),
                                borderColor: themeColor("chart-4"),
                                backgroundColor: themeColor("chart-4"),
                                borderDash: [7, 5],
                            },
                        ],
                    }}
                    options={{
                        maintainAspectRatio: false,
                        interaction: { mode: "index", intersect: false },
                        scales: {
                            x: { grid: { display: false } },
                            y: { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 4 } },
                        },
                    }}
                />
            </div>
            {/* The dashed line tells the two apart without color. */}
            <div aria-hidden className="flex gap-4 text-[13px]">
                <span className="flex items-center gap-1.5">
                    <span className="w-3.5 border-t-4 border-chart-1" />
                    Bought
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="w-3.5 border-t-4 border-dashed border-chart-4" />
                    Added
                </span>
            </div>
        </ChartCard>
    )
}
