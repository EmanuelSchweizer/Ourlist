import { twMerge } from "tailwind-merge"

interface Props {
    progress: number
    className: string
    fillClassName: string
}

export const ProgressBar = ({ progress, className, fillClassName }: Props) => (
    <div aria-hidden className={twMerge("overflow-hidden rounded-full", className)}>
        <div className={twMerge("h-full rounded-full", fillClassName)} style={{ width: `${progress * 100}%` }} />
    </div>
)
