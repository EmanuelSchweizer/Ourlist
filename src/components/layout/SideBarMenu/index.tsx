import { Drawer } from "@heroui/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { Button } from "../../ui/Button";
import { Brand } from "../Brand";
import { MainNav } from "../MainNav";

// The sidebar of small screens, sliding in from the left.
export function SideBarMenu() {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname();
    const [shownPathname, setShownPathname] = useState(pathname)

    // Also closes after a new list was created, which navigates without a click on a link.
    if (pathname !== shownPathname) {
        setShownPathname(pathname)
        setIsOpen(false)
    }

    return (
        <Drawer >
            <Button
                aria-label="open sidebar"
                intent="light"
                isIconOnly
                className="size-11 shrink-0 rounded-[14px] border border-border bg-white text-ink lg:hidden"
                onPress={() => setIsOpen(true)}
            >
                <FiMenu className="size-5" aria-hidden />
            </Button>
            <Drawer.Backdrop isOpen={isOpen} onOpenChange={setIsOpen}>
                <Drawer.Content placement="left">
                    <Drawer.Dialog>
                        <Drawer.Header className="flex-row items-center justify-between">
                            <Drawer.Heading>
                                <Brand />
                            </Drawer.Heading>
                            <Button
                                slot="close"
                                aria-label="close sidebar"
                                intent="light"
                                isIconOnly
                                className="size-11 rounded-full text-muted"
                            >
                                <FiX className="size-5" aria-hidden />
                            </Button>
                        </Drawer.Header>
                        <Drawer.Body>
                            <MainNav onNavigate={() => setIsOpen(false)} />
                        </Drawer.Body>
                    </Drawer.Dialog>
                </Drawer.Content>
            </Drawer.Backdrop>
        </Drawer>
    );
}
