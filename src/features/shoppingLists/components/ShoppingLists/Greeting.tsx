"use client"

import { useSession } from "next-auth/react"

interface Props {
    openCount: number
    listCount: number
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

export const Greeting = ({ openCount, listCount }: Props) => {
    const session = useSession()
    const firstName = session.data?.user?.name?.trim().split(" ")[0]

    return (
        <div className="flex flex-col gap-0.5 px-1 lg:px-0">
            <h1 className="text-[30px] font-extrabold lg:text-[34px]">{firstName ? `Hi ${firstName}` : "Hi there"}</h1>
            <p className="text-[15px] text-muted">
                {plural(openCount, "item")} to buy across {plural(listCount, "list")}
            </p>
        </div>
    )
}
