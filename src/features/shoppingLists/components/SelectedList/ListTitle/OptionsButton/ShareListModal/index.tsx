import { Button } from "@/components/ui/Button"
import { useGetSharedUserList } from "@/features/shoppingLists/hooks/SharedList/getSharedUserList"
import { Modal } from "@heroui/react"
import { useEffect, useState } from "react"
import { InviteLinkSection } from "./InviteLinkSection"
import { SharedUserRow } from "./SharedUserRow"

interface Props {
    listId: number
    listName: string
    isOpen: boolean
    setIsOpen: (open: boolean) => void
}

export const ShareListModal = ({ listId, listName, isOpen, setIsOpen }: Props) => {
    const { sharedUsers, handleSubmit: fetchSharedUsers, isLoading } = useGetSharedUserList()

    // Removing someone disables the invite link, so the shown one has to go.
    const [removals, setRemovals] = useState(0)

    const handleRemoved = () => {
        setRemovals((count) => count + 1)
        fetchSharedUsers(listId)
    }

    useEffect(() => {
        if (isOpen) fetchSharedUsers(listId)
    }, [isOpen, listId, fetchSharedUsers])

    return (
        <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog className="sm:max-w-[360px]">
                        {(renderProps) => (
                            <>
                                <Modal.Header>
                                    <Modal.Heading>Manage Participants</Modal.Heading>
                                </Modal.Header>
                                <Modal.Body className="space-y-5 pt-2">
                                    <div className="rounded-[18px] bg-background px-4 py-3">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">List</p>
                                        <p className="truncate font-semibold text-ink">{listName}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Participants</p>
                                        <div className="space-y-2">
                                            {isLoading ? (
                                                <p className="text-sm text-muted">Loading participants...</p>
                                            ) : sharedUsers.length === 0 ? (
                                                <p className="text-sm text-muted">No participants yet.</p>
                                            ) : (
                                                sharedUsers.map((user) => (
                                                    <SharedUserRow
                                                        key={user.id}
                                                        listId={listId}
                                                        user={user}
                                                        onRemoved={handleRemoved}
                                                    />
                                                ))
                                            )}
                                        </div>
                                    </div>
                                    <div className="border-t border-border pt-4">
                                        <InviteLinkSection key={removals} listId={listId} listName={listName} />
                                    </div>
                                </Modal.Body>
                                <Modal.Footer>
                                    <Button
                                        aria-label="cancel button"
                                        intent="secondary"
                                        onPress={() => renderProps.close()}
                                        type="submit"
                                    >
                                        Close
                                    </Button>
                                </Modal.Footer>
                            </>
                        )}
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    )
}
