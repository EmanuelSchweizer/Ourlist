import { Modal } from "@heroui/react"
import { Button } from "@/components/ui/Button"
import { ShoppingList } from "@/types"
import { ActivityFeed } from "../../../ListActivity/ActivityFeed"

interface Props {
    list: ShoppingList
    isOpen: boolean
    setIsOpen: (open: boolean) => void
}

export const ActivityModal = ({ list, isOpen, setIsOpen }: Props) => (
    <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop>
            <Modal.Container>
                <Modal.Dialog className="sm:max-w-[420px]">
                    <Modal.Header>
                        <Modal.Heading>Activity</Modal.Heading>
                    </Modal.Header>
                    <Modal.Body className="pt-4">
                        <ActivityFeed selectedList={list} />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button slot="close" intent="secondary">Close</Button>
                    </Modal.Footer>
                </Modal.Dialog>
            </Modal.Container>
        </Modal.Backdrop>
    </Modal>
)
