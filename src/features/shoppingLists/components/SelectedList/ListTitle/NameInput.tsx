interface Props {
    value: string
    disabled: boolean
    onChange: (value: string) => void
    onBlur: () => void
}

// An input cannot wrap, so this is a textarea. The invisible copy of the value
// behind it gives the grid cell, and with it the textarea, the needed height.
export const NameInput = ({ value, disabled, onChange, onBlur }: Props) => (
    <span
        data-value={`${value} `}
        className="grid after:invisible after:whitespace-pre-wrap after:content-[attr(data-value)] after:[grid-area:1/1]"
    >
        <textarea
            aria-label="list name"
            rows={1}
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/[\r\n]+/g, " "))}
            onBlur={onBlur}
            onKeyDown={(e) => {
                if (e.key !== "Enter") return
                e.preventDefault()
                e.currentTarget.blur()
            }}
            className="w-full min-w-0 resize-none overflow-hidden rounded-lg bg-transparent outline-none [grid-area:1/1] wrap-anywhere focus:ring-2 focus:ring-primary"
        />
    </span>
)
