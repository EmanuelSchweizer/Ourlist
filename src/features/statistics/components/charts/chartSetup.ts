import { ArcElement, BarElement, CategoryScale, Chart, LinearScale, LineElement, Plugin, PointElement, Tooltip } from "chart.js"

Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip)

// A canvas cannot resolve CSS variables, so the theme colors are read from the document.
export const themeColor = (name: string): string =>
    getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()

const LABEL_GAP = 6

// Writes each value at the end of its bar, so it can be read without hovering.
export const barValuePlugin: Plugin<"bar"> = {
    id: "barValues",
    afterDatasetsDraw(chart) {
        const { ctx } = chart
        const isHorizontal = chart.options.indexAxis === "y"
        ctx.save()
        ctx.font = "12px sans-serif"
        ctx.fillStyle = themeColor("ink")
        ctx.textAlign = isHorizontal ? "left" : "center"
        ctx.textBaseline = isHorizontal ? "middle" : "bottom"
        chart.getDatasetMeta(0).data.forEach((bar, index) => {
            const value = String(chart.data.datasets[0].data[index])
            if (isHorizontal) ctx.fillText(value, bar.x + LABEL_GAP, bar.y)
            else ctx.fillText(value, bar.x, bar.y - LABEL_GAP)
        })
        ctx.restore()
    },
}
