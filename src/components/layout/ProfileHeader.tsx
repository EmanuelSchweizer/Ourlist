import { IoIosArrowForward } from "react-icons/io";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useSession } from "next-auth/react";

export const ProfileHeader = () => {
    const { data: session } = useSession();

    const userName = session?.user?.name?.trim()
    const userMail = session?.user?.email?.trim()

    return (<div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
            <Avatar name={userName ?? "?"} size="lg" className="shrink-0" />
            <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{userName}</p>
                <p className="truncate text-sm text-muted">{userMail}</p>
            </div>
        </div>
        <Button
            slot="close"
            intent="secondary"
            className="min-w-11 shrink-0 rounded-full border-none bg-transparent p-2 text-muted hover:bg-primary-soft hover:text-ink"
        >
            <IoIosArrowForward width={20} height={20} />
        </Button>
    </div>)
}
