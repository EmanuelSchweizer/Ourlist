import { useState } from "react"
import { useSession } from "next-auth/react"
import { Dropdown, Label } from "@heroui/react"
import { FiActivity, FiMoreHorizontal, FiUsers } from "react-icons/fi"
import { MdDeleteOutline } from "react-icons/md"
import { Button } from "@/components/ui/Button"
import { ShoppingList } from "@/types"
import { HEADER_BUTTON_CLASSES } from "../headerButton"
import { ActivityModal } from "./ActivityModal"
import { DeleteConfirmModal } from "./DeleteConfirmModal"
import { ShareListModal } from "./ShareListModal"

interface Props {
    list: ShoppingList
}

type OpenModal = "activity" | "manage-participants" | "delete-list"

export const OptionsButton = ({ list }: Props) => {
    const [openModal, setOpenModal] = useState<OpenModal | null>(null)
    const session = useSession()
    const userIsListOwner = Number(session.data?.user.id) === list.ownerId

    const modalProps = (modal: OpenModal) => ({
        isOpen: openModal === modal,
        setIsOpen: (open: boolean) => setOpenModal(open ? modal : null),
    })

    return (
        <>
            <ActivityModal {...modalProps("activity")} list={list} />
            <DeleteConfirmModal {...modalProps("delete-list")} listId={list.id} listName={list.name} />
            <ShareListModal {...modalProps("manage-participants")} listId={list.id} listName={list.name} />
            {userIsListOwner && (
                <Button
                    aria-label="Manage participants"
                    isIconOnly
                    intent="secondary"
                    className={`${HEADER_BUTTON_CLASSES} hidden lg:inline-flex`}
                    onPress={() => setOpenModal("manage-participants")}
                >
                    <FiUsers className="size-5" aria-hidden />
                </Button>
            )}
            <Dropdown>
                <Button
                    aria-label="list options button"
                    isIconOnly
                    intent="secondary"
                    className={HEADER_BUTTON_CLASSES}
                >
                    <FiMoreHorizontal className="size-5" aria-hidden />
                </Button>
                <Dropdown.Popover>
                    <Dropdown.Menu onAction={(key) => setOpenModal(key as OpenModal)}>
                        <Dropdown.Item id="activity" textValue="Activity">
                            <FiActivity size={18} aria-hidden />
                            <Label>Activity</Label>
                        </Dropdown.Item>
                        {userIsListOwner && <Dropdown.Item id="manage-participants" textValue="Manage participants">
                            <FiUsers size={18} aria-hidden />
                            <Label>Manage Participants</Label>
                        </Dropdown.Item>}
                        <Dropdown.Item id="delete-list" textValue="Delete list" variant="danger">
                            <MdDeleteOutline size={18} className="text-red-400" aria-hidden />
                            <Label>Delete List</Label>
                        </Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown>
        </>
    )
}
