import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useInviteLink } from "@/features/shoppingLists/hooks/SharedList/inviteLink"

interface Props {
    listId: number
    listName: string
}

export const InviteLinkSection = ({ listId, listName }: Props) => {
    const { link, isLoading, create, copy, send } = useInviteLink(listId)
    // Only devices with a share menu, mostly phones, can send the link directly.
    const canSend = typeof navigator !== "undefined" && "share" in navigator

    return (
        <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Invite link</p>
            <p className="text-sm text-muted">
                Anyone with the link can join for 7 days. A new link replaces the old one.
            </p>
            {link ? (
                <>
                    <Input aria-label="invite link" value={link} readOnly onFocus={(e) => e.target.select()} />
                    <div className="flex gap-2">
                        <Button onPress={() => void copy()}>Copy link</Button>
                        {canSend && (
                            <Button intent="secondary" onPress={() => void send(listName)}>Send link</Button>
                        )}
                    </div>
                </>
            ) : (
                <Button isDisabled={isLoading} onPress={() => void create()}>
                    Create invite link
                </Button>
            )}
        </div>
    )
}
