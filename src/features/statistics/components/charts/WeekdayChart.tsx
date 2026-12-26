import { describeValues, SHORT_WEEKDAY_NAMES } from "../../lib/formatStatistics"
import { ChartCard } from "./ChartCard"
import { ColumnChart } from "./ColumnChart"

interface Props {
    weekdays: number[]
    busiestWeekday: number | null
}

export const WeekdayChart = ({ weekdays, busiestWeekday }: Props) => (
    <ChartCard title="Shopping days" subtitle="Purchases by weekday">
        <ColumnChart
            labels={SHORT_WEEKDAY_NAMES}
            values={weekdays}
            highlighted={busiestWeekday}
            description={describeValues("Shopping days", SHORT_WEEKDAY_NAMES, weekdays)}
        />
    </ChartCard>
)
