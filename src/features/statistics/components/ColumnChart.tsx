import { Bar } from "react-chartjs-2"
import { barValuePlugin, themeColor } from "./chartSetup"

interface Props {
    labels: string[]
    values: number[]
    highlighted: number | null
    description: string
}

export const ColumnChart = ({ labels, values, highlighted, description }: Props) => (
    <div role="img" aria-label={description} className="relative h-40">
        <Bar
            data={{
                labels,
                datasets: [{
                    data: values,
                    backgroundColor: values.map((_, index) => themeColor(index === highlighted ? "primary" : "primary-light")),
                    borderRadius: 8,
                    maxBarThickness: 44,
                }],
            }}
            options={{
                maintainAspectRatio: false,
                layout: { padding: { top: 20 } },
                scales: {
                    x: { grid: { display: false }, border: { display: false } },
                    y: { display: false, beginAtZero: true },
                },
            }}
            plugins={[barValuePlugin]}
        />
    </div>
)
