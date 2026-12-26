import { Select as HeroUISelect, Label, SelectProps } from "@heroui/react"
import { twMerge } from "tailwind-merge"

interface Props{
    label: string
}

export function Select<T extends object>({ children, className, label, ...rest }: SelectProps<T> & Readonly<{ children: React.ReactNode } & Props>) {
    return (
        <HeroUISelect
            {...rest}
            className={twMerge("w-full", className as string | undefined)}
        >
            <Label className="ps-1 text-sm font-semibold text-ink">{label}</Label>
            <HeroUISelect.Trigger className="min-h-11 items-center rounded-[18px] border border-border bg-white px-4 shadow-none">
                <HeroUISelect.Value />
                <HeroUISelect.Indicator />
            </HeroUISelect.Trigger>
            <HeroUISelect.Popover>
                {children}
            </HeroUISelect.Popover>
        </HeroUISelect>
    )
}