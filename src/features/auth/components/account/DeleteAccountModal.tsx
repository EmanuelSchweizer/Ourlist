import { Modal } from "@heroui/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useDeleteAccount } from "@/features/auth/hooks/useDeleteAccount";

interface Props {
    email: string;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

export const DeleteAccountModal = ({ email, isOpen, setIsOpen }: Props) => {
    const [typedEmail, setTypedEmail] = useState("");
    const { handleDelete, isDeleting } = useDeleteAccount();
    const isConfirmed = typedEmail.trim().toLowerCase() === email.toLowerCase();

    return (
        <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
            <Modal.Backdrop>
                <Modal.Container>
                    <Modal.Dialog className="sm:max-w-[360px]">
                        <Modal.Header>
                            <Modal.Heading>Delete account?</Modal.Heading>
                        </Modal.Header>
                        <Modal.Body className="space-y-3 pt-4">
                            <p>
                                Your lists and their items are deleted permanently, also for everyone you share them
                                with. Items you added to lists of others stay, without your name.
                            </p>
                            <p>
                                To confirm, type <strong className="break-all">{email}</strong>
                            </p>
                            <Input
                                type="email"
                                aria-label="Your email address"
                                autoComplete="off"
                                value={typedEmail}
                                onChange={(e) => setTypedEmail(e.target.value)}
                            />
                        </Modal.Body>
                        <Modal.Footer>
                            <Button intent="secondary" onPress={() => setIsOpen(false)}>
                                Cancel
                            </Button>
                            <Button intent="danger" isDisabled={!isConfirmed || isDeleting} onPress={() => void handleDelete()}>
                                Delete forever
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
};
