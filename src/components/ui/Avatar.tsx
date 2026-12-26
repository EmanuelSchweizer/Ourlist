import { twMerge } from "tailwind-merge"
import { getPersonColorClass } from "@/lib/avatarColors"

type Size = "sm" | "md" | "lg"

interface Props {
    name: string
    size?: Size
    className?: string
}

const SIZE_STYLES: Record<Size, string> = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-11 h-11 text-base",
} as const

export const Avatar = ({ name, size = "md", className }: Props) => {
    const initial = name.trim().charAt(0).toUpperCase()

    return (
        <span
            title={name}
            className={twMerge(
                "inline-flex items-center justify-center rounded-full font-bold text-white select-none",
                SIZE_STYLES[size],
                getPersonColorClass(name),
                className
            )}
        >
            {initial}
        </span>
    )
}
