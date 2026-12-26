import { ReactNode } from "react"
import { twMerge } from "tailwind-merge"

interface Props {
    title: string
    subtitle: string
    children: ReactNode
    className?: string
}

export const ChartCard = ({ title, subtitle, children, className }: Props) => (
    <section className={twMerge("flex min-w-0 shrink-0 flex-col gap-3.5 rounded-3xl bg-white p-[18px]", className)}>
        <div className="flex flex-col gap-0.5">
            <h2 className="text-lg font-bold">{title}</h2>
            <span className="text-[13px] text-muted">{subtitle}</span>
        </div>
        {children}
    </section>
)
