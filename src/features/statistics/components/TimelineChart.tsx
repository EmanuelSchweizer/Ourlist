import { Bucket, Granularity } from "../computeStatistics"
import { describeValues, formatBucketLabels } from "../formatStatistics"
import { ChartCard } from "./ChartCard"
import { ColumnChart } from "./ColumnChart"

interface Props {
    timeline: Bucket[]
    granularity: Granularity
    subtitle: string
    className?: string
}

export const TimelineChart = ({ timeline, granularity, subtitle, className }: Props) => {
    const title = `Bought per ${granularity}`
    const labels = formatBucketLabels(timeline, granularity)
    const values = timeline.map((bucket) => bucket.bought)

    return (
        <ChartCard title={title} subtitle={subtitle} className={className}>
            <ColumnChart
                labels={labels}
                values={values}
                highlighted={values.length - 1}
                description={describeValues(title, labels, values)}
            />
        </ChartCard>
    )
}
