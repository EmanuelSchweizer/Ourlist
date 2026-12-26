import { twMerge } from "tailwind-merge"
import { Statistics } from "../lib/computeStatistics"
import { formatDuration, WEEKDAY_NAMES } from "../lib/formatStatistics"

export const StatTiles = ({ statistics }: { statistics: Statistics }) => {
    const { boughtTotal, boughtThisWeek, medianMsToBuy, busiestWeekday } = statistics
    const tiles = [
        { label: "items bought", value: boughtTotal },
        { label: "this week", value: boughtThisWeek },
        { label: "until bought, median", value: formatDuration(medianMsToBuy) },
        { label: "busiest day", value: busiestWeekday === null ? "–" : WEEKDAY_NAMES[busiestWeekday] },
    ]

    return (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-3.5">
            {tiles.map(({ label, value }, index) => (
                <div
                    key={label}
                    className={twMerge("flex flex-col-reverse justify-end gap-1 rounded-[22px] bg-white p-4", index === 0 && "bg-primary text-white")}
                >
                    <dt className={twMerge("text-[13px] text-muted", index === 0 && "text-on-primary-muted")}>{label}</dt>
                    <dd className="font-display text-3xl font-extrabold leading-none">{value}</dd>
                </div>
            ))}
        </dl>
    )
}
