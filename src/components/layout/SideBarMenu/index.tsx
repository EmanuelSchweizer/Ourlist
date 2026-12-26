import { Drawer } from "@heroui/react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { logout } from "@/features/auth/actions/logout";
import { IoLogOutOutline } from "react-icons/io5";
import { Button } from "../../ui/Button";
import { FiMoreHorizontal } from "react-icons/fi";
import { Avatar } from "../../ui/Avatar";
import { useState } from "react";
import { SideBarLinks } from "./Links";
import { SideBarHeader } from "./Header";

export function SideBarMenu() {
    const [isOpen, setIsOpen] = useState(false)
    const router = useRouter();
    const { data: session } = useSession();
    const userName = session?.user?.name?.trim() || "?"

    const handleLogout = async () => {
        await logout()
        await signOut({ redirect: false });
        router.refresh();
        router.push("/signIn");
        setIsOpen(false)
    };

    return (
        <Drawer >
            <Button
                aria-label="open sidebar"
                intent="light"
                isIconOnly
                className="size-11 shrink-0 rounded-full lg:rounded-[14px] lg:border lg:border-border lg:bg-white lg:text-ink"
                onPress={() => setIsOpen(true)}
            >
                <Avatar name={userName} className="size-10 border-2 border-white text-[17px] lg:hidden" />
                <FiMoreHorizontal className="hidden size-5 lg:block" aria-hidden />
            </Button>
            <Drawer.Backdrop isOpen={isOpen} onOpenChange={setIsOpen}>
                <Drawer.Content placement="right">
                    <Drawer.Dialog>
                        <Drawer.Header>
                            <Drawer.Heading>
                                <SideBarHeader/>
                            </Drawer.Heading>
                        </Drawer.Header>
                        <Drawer.Body>
                            <SideBarLinks setIsOpen={setIsOpen}/>
                        </Drawer.Body>
                        <Drawer.Footer>
                            <Button
                                slot="close"
                                intent="secondary"
                                className="w-full justify-center gap-2 border-none bg-transparent text-danger hover:bg-danger/10 hover:text-danger"
                                onClick={() => void handleLogout()}
                            >
                                <IoLogOutOutline height={20} width={20} />
                                Log out
                            </Button>
                        </Drawer.Footer>
                    </Drawer.Dialog>
                </Drawer.Content>
            </Drawer.Backdrop>
        </Drawer>
    );
}