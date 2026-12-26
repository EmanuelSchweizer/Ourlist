import { FiClock } from "react-icons/fi"
import { ListItem } from "@/types"
import { BOUGHT_VISIBLE_MINUTES, minutesLeft } from "../../../lib/visibility"
import { ListItemRow } from "./ListItemRow"

interface Props {
    items: ListItem[]
    now: Date
}

export const JustBought = ({ items, now }: Props) => (
    <section className="shrink-0">
        <div className="flex items-baseline justify-between gap-3 px-1 pt-2.5">
            <h3 className="text-base font-bold text-ink">Just bought</h3>
            <span className="text-[13px] text-muted">hidden {BOUGHT_VISIBLE_MINUTES} min after buying</span>
        </div>
        {items.map((item) => (
            <ListItemRow
                key={item.id}
                item={item}
                isBought
                trailing={item.boughtAt && (
                    <span className="flex shrink-0 items-center gap-[5px] text-[13px] text-muted">
                        <FiClock size={14} aria-hidden />
                        {minutesLeft(item, now)} min
                    </span>
                )}
            />
        ))}
    </section>
)
