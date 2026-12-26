import { twMerge } from "tailwind-merge"
import { ShoppingList } from "@/types"

const TILE_COLORS = ["bg-tile-1", "bg-tile-2", "bg-tile-3"] as const

interface Props {
    list: ShoppingList
    className?: string
}

export const ListTile = ({ list, className }: Props) => (
    <span
        aria-hidden
        className={twMerge(
            "flex shrink-0 items-center justify-center font-display font-extrabold text-ink",
            TILE_COLORS[list.id % TILE_COLORS.length],
            className
        )}
    >
        {list.name.trim().charAt(0).toUpperCase()}
    </span>
)
