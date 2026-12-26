import { FaPlus } from "react-icons/fa6"
import { twMerge } from "tailwind-merge"
import { findWordStart, Suggestion } from "../../../../lib/suggestions"

interface Props {
    id: string
    suggestions: Suggestion[]
    query: string
    activeIndex: number
    onSelect: (name: string) => void
}

export const suggestionId = (listboxId: string, index: number) => `${listboxId}-${index}`

const HighlightedName = ({ name, query }: { name: string; query: string }) => {
    const start = findWordStart(name, query)
    const end = start + query.trim().length

    return (
        <span className="min-w-0 flex-1 truncate">
            {name.slice(0, start)}
            <strong>{name.slice(start, end)}</strong>
            {name.slice(end)}
        </span>
    )
}

export const SuggestionList = ({ id, suggestions, query, activeIndex, onSelect }: Props) => (
    <ul id={id} role="listbox" aria-label="Suggestions" className="flex min-h-0 flex-col gap-1 overflow-y-auto lg:gap-0.5">
        {suggestions.map((suggestion, index) => (
            <li
                key={suggestion.name}
                id={suggestionId(id, index)}
                role="option"
                // The highlighted part would otherwise split the name for screen readers.
                aria-label={`${suggestion.name}, ${suggestion.count}× added`}
                aria-selected={index === activeIndex}
                // Keeps the focus, and with it the mobile keyboard, on the input.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelect(suggestion.name)}
                className={twMerge(
                    "flex min-h-12 shrink-0 cursor-pointer items-center gap-3 rounded-[14px] px-3.5 text-[17px] text-ink hover:bg-primary-soft",
                    index === activeIndex && "bg-primary-soft"
                )}
            >
                <HighlightedName name={suggestion.name} query={query} />
                <span className="shrink-0 text-[13px] text-muted">{suggestion.count}× added</span>
                <FaPlus size={16} className="shrink-0 text-primary" aria-hidden />
            </li>
        ))}
    </ul>
)
