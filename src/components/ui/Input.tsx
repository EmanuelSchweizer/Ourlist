import { Input as HeroUIInput, InputProps, Label } from "@heroui/react"
import { twMerge } from "tailwind-merge"

interface Props {
    label?: string
}

export const Input = ({ className, label, ...rest }: InputProps & Props) => {

    return (<>
        {label && <Label className="ps-1 text-sm font-semibold text-ink">{label}</Label>}
        <HeroUIInput
            {...rest}
            className={twMerge("w-full min-h-11 rounded-[18px] border border-border bg-white px-4 shadow-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary focus:ring-offset-0", className as string | undefined)}
        />
    </>
    )
}