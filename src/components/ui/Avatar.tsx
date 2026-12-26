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

// Shown at once on hover. Drawn by CSS, so the name does not end up twice in the page text.
const NAME_TAG_STYLES = "after:pointer-events-none after:absolute after:left-1/2 after:top-full after:z-50 after:mt-1.5 " +
    "after:-translate-x-1/2 after:hidden after:whitespace-nowrap after:rounded-lg after:bg-ink after:px-2 after:py-1 " +
    "after:text-xs after:font-semibold after:text-white after:content-[attr(data-name)] hover:after:block"

export const Avatar = ({ name, size = "md", className }: Props) => {
    const initial = name.trim().charAt(0).toUpperCase()

    return (
        <span
            role="img"
            aria-label={name}
            data-name={name}
            className={twMerge(
                "relative inline-flex items-center justify-center rounded-full font-bold text-white select-none",
                NAME_TAG_STYLES,
                SIZE_STYLES[size],
                getPersonColorClass(name),
                className
            )}
        >
            {initial}
        </span>
    )
}
