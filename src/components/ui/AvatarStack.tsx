import { twMerge } from "tailwind-merge"
import { UserSummary } from "@/types"
import { Avatar } from "./Avatar"

interface Props {
    users: UserSummary[]
    avatarClassName?: string
}

export const AvatarStack = ({ users, avatarClassName }: Props) => (
    <span className="inline-flex shrink-0 gap-1">
        {users.map((user) => (
            <Avatar key={user.id} name={user.name} className={twMerge("border-2 border-white", avatarClassName)} />
        ))}
    </span>
)
