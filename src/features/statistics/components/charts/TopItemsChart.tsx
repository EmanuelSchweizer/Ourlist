import { Bar } from "react-chartjs-2"
import { ItemCount } from "../../lib/computeStatistics"
import { describeValues } from "../../lib/formatStatistics"
import { barValuePlugin, themeColor } from "./chartSetup"
import { ChartCard } from "./ChartCard"

const ROW_HEIGHT = 34

export const TopItemsChart = ({ items }: { items: ItemCount[] }) => {
    const labels = items.map((item) => item.name)
    const values = items.map((item) => item.count)

    return (
        <ChartCard title="Most bought" subtitle="Your regulars">
            {items.length === 0 ? (
                <p className="text-sm text-muted">No purchases in this period</p>
            ) : (
                <div
                    role="img"
                    aria-label={describeValues("Most bought", labels, values)}
                    className="relative"
                    style={{ height: items.length * ROW_HEIGHT }}
                >
                    <Bar
                        data={{
                            labels,
                            datasets: [{ data: values, backgroundColor: themeColor("primary"), borderRadius: 7, barThickness: 14 }],
                        }}
                        options={{
                            indexAxis: "y",
                            maintainAspectRatio: false,
                            layout: { padding: { right: 28 } },
                            scales: {
                                x: { display: false, beginAtZero: true },
                                y: { grid: { display: false }, border: { display: false } },
                            },
                        }}
                        plugins={[barValuePlugin]}
                    />
                </div>
            )}
        </ChartCard>
    )
}
