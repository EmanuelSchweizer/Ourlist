import Link from "next/link"
import { AvatarStack } from "@/components/ui/AvatarStack"
import { ShoppingList } from "@/types"
import { formatUpdatedAgo, getParticipants, summarizeList } from "../../../lib/listSummary"
import { getNameLength, NameLength } from "../../../lib/nameLength"
import { ProgressBar } from "./ProgressBar"

interface Props {
    list: ShoppingList
    now: Date
}

const NAME_SIZES: Record<NameLength, string> = {
    short: "text-[38px]",
    medium: "text-[30px]",
    long: "text-[24px]",
}

export const FeaturedListCard = ({ list, now }: Props) => {
    const { openCount, progress, lastChangedAt, preview, moreCount } = summarizeList(list, now)

    return (
        <Link
            href={`/lists/${list.id}`}
            className="flex flex-col gap-3.5 rounded-[28px] bg-primary p-[22px] text-white transition-colors hover:bg-primary-hover"
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-on-primary-muted">{formatUpdatedAgo(lastChangedAt, now)}</span>
                <AvatarStack users={getParticipants(list)} avatarClassName="size-7 text-xs" />
            </div>
            {/* The count moves to its own line when the name needs the whole width. */}
            <div className="flex flex-wrap items-end justify-between gap-3 font-display text-[38px] font-extrabold leading-none">
                <span className={`min-w-0 leading-tight wrap-anywhere lg:text-[38px] ${NAME_SIZES[getNameLength(list.name)]}`}>{list.name}</span>
                <span className="ms-auto shrink-0 text-highlight">
                    {openCount} <span className="font-sans text-[15px] font-semibold text-white">to buy</span>
                </span>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
                {preview.map((name, index) => (
                    <span key={index} className="max-w-full truncate rounded-full bg-primary-tint px-3 py-1.5">{name}</span>
                ))}
                {moreCount > 0 && <span className="px-1 py-1.5 text-on-primary-muted">+{moreCount}</span>}
                {openCount === 0 && <span className="py-1.5 text-on-primary-muted">Nothing to buy</span>}
            </div>
            <ProgressBar progress={progress} className="h-2 bg-primary-tint" fillClassName="bg-highlight" />
        </Link>
    )
}
