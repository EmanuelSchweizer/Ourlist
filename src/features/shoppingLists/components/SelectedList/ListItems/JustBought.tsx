import { MdSchedule } from "react-icons/md"
import { ListItem } from "@/types"
import { BOUGHT_VISIBLE_MINUTES, minutesLeft } from "../../../visibility"
import { ListItemRow } from "./ListItemRow"

interface Props {
    items: ListItem[]
    now: Date
}

export const JustBought = ({ items, now }: Props) => (
    <section>
        <div className="flex items-baseline justify-between gap-3 px-4 pt-4">
            <h3 className="text-base font-bold text-ink">Just bought</h3>
            <span className="text-xs text-muted">hidden {BOUGHT_VISIBLE_MINUTES} min after buying</span>
        </div>
        {items.map((item) => (
            <ListItemRow
                key={item.id}
                item={item}
                trailing={item.boughtAt && (
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                        <MdSchedule size={14} aria-hidden />
                        {minutesLeft(item, now)} min
                    </span>
                )}
            />
        ))}
    </section>
)
