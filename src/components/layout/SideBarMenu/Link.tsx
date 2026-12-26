import { Url } from "next/dist/shared/lib/router/router"
import Link from "next/link"
import { IconType } from "react-icons"

interface Props{
    setIsOpen: (value: boolean) => void,
    Icon: IconType,
    href: Url,
    title: string
}

export const SideBarLink = ({setIsOpen, Icon, href, title}: Props) =>{
    return(<Link
            slot="close"
            href={href}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink transition-colors hover:bg-primary-soft hover:text-primary"
            onClick={() => setIsOpen(false)}
        >
            <Icon height={20} width={20} />
            {title}
        </Link>)
}