import { Bucket, Granularity } from "./computeStatistics"

export const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
export const SHORT_WEEKDAY_NAMES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

export const formatDuration = (ms: number | null): string => {
    if (ms === null) return "–"
    if (ms < HOUR_MS) return `${Math.round(ms / MINUTE_MS)} min`
    if (ms < DAY_MS) return `${Math.round(ms / HOUR_MS)} h`
    return `${Math.round((ms / DAY_MS) * 10) / 10} d`
}

// The ISO week belongs to the year of its Thursday.
const isoWeek = (monday: Date): number => {
    const thursday = Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3)
    const yearStart = Date.UTC(new Date(thursday).getUTCFullYear(), 0, 1)
    return Math.floor((thursday - yearStart) / (7 * DAY_MS)) + 1
}

export const formatBucketLabels = (timeline: Bucket[], granularity: Granularity): string[] => {
    if (granularity === "week") return timeline.map(({ start }) => `W${isoWeek(start)}`)

    // Over more than a year the month names repeat.
    const year = timeline.length > 12 ? "2-digit" : undefined
    return timeline.map(({ start }) => start.toLocaleDateString("en-US", { month: "short", year }))
}

export const describeValues = (title: string, labels: string[], values: (number | string)[]): string =>
    `${title}: ${labels.map((label, index) => `${label} ${values[index]}`).join(", ")}`
