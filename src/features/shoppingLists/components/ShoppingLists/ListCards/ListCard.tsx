import Link from "next/link"
import { AvatarStack } from "@/components/ui/AvatarStack"
import { ShoppingList } from "@/types"
import { getParticipants, summarizeList } from "../../../lib/listSummary"
import { getNameLength, NameLength } from "../../../lib/nameLength"
import { ListTile } from "./ListTile"
import { ProgressBar } from "./ProgressBar"

interface Props {
    list: ShoppingList
    now: Date
}

const NAME_SIZES: Record<NameLength, string> = {
    short: "text-[19px]",
    medium: "text-[19px]",
    long: "text-base",
}

export const ListCard = ({ list, now }: Props) => {
    const { openCount, progress, preview } = summarizeList(list, now)

    return (
        <Link
            href={`/lists/${list.id}`}
            className="flex flex-col gap-3 rounded-3xl bg-white p-[18px] text-ink transition-shadow hover:shadow-md"
        >
            <div className="flex items-center gap-3.5">
                <ListTile list={list} className="size-12 rounded-2xl text-[22px]" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={`font-display font-bold wrap-anywhere lg:text-[19px] ${NAME_SIZES[getNameLength(list.name)]}`}>{list.name}</span>
                    <span className="truncate text-sm text-muted">{preview.join(", ") || "Nothing to buy"}</span>
                </span>
                <AvatarStack users={getParticipants(list)} avatarClassName="size-[26px] text-[11px]" />
            </div>
            <div className="flex items-center gap-3">
                <ProgressBar progress={progress} className="h-1.5 flex-1 bg-primary-soft" fillClassName="bg-primary" />
                <span className="text-[13px] font-semibold text-muted">{openCount} to buy</span>
            </div>
        </Link>
    )
}
