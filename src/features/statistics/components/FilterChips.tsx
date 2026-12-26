import { twMerge } from "tailwind-merge"
import { Button } from "@/components/ui/Button"

interface Props<Value> {
    label: string
    options: { value: Value; label: string }[]
    selected: Value
    onSelect: (value: Value) => void
}

export const FilterChips = <Value extends string | number | null>({ label, options, selected, onSelect }: Props<Value>) => (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => (
            <Button
                key={String(option.value)}
                intent="secondary"
                aria-pressed={option.value === selected}
                className={twMerge(
                    "h-11 max-w-full rounded-full px-4 text-sm font-semibold text-ink",
                    option.value === selected && "border-ink bg-ink text-white hover:bg-ink"
                )}
                onPress={() => onSelect(option.value)}
            >
                <span className="truncate">{option.label}</span>
            </Button>
        ))}
    </div>
)
