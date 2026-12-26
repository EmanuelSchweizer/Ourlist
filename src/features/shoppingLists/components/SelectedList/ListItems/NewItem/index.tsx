import { Input } from "@/components/ui/Input"
import { KeyboardEvent, useId, useState } from "react"
import { ShoppingList } from "@/types"
import { useAddListItem } from "../../../../hooks/ListItems/addListItem"
import { useShoppingListsStore } from "../../../../store"
import { getSuggestions } from "../../../../lib/suggestions"
import { Button } from "@/components/ui/Button"
import { FaPlus } from "react-icons/fa6";
import { twMerge } from "tailwind-merge";
import { SuggestionList, suggestionId } from "./SuggestionList"

interface Props {
    list: ShoppingList
}

const NO_SELECTION = -1

export const NewItem = ({ list }: Props) => {
    const [newItemName, setNewItemName] = useState("")
    const [isFocusedForTyping, setIsFocusedForTyping] = useState(false)
    const [activeIndex, setActiveIndex] = useState(NO_SELECTION)
    const { handleSubmit: addListItem } = useAddListItem()
    const shoppingLists = useShoppingListsStore((state) => state.shoppingLists)
    const listboxId = useId()

    const suggestions = getSuggestions(shoppingLists, list.id, newItemName)
    const isOpen = isFocusedForTyping && suggestions.length > 0

    const handleAdd = async (name: string) => {
        if (!name.trim()) return
        setNewItemName("")
        setActiveIndex(NO_SELECTION)
        await addListItem(list.id, name)
    }

    const handleChange = (name: string) => {
        setNewItemName(name)
        setActiveIndex(NO_SELECTION)
        setIsFocusedForTyping(true)
    }

    const close = () => {
        setIsFocusedForTyping(false)
        setActiveIndex(NO_SELECTION)
    }

    const moveSelection = (step: 1 | -1) => {
        const count = suggestions.length
        const start = activeIndex === NO_SELECTION && step === -1 ? 0 : activeIndex
        setActiveIndex((start + step + count) % count)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
            handleAdd((isOpen && suggestions[activeIndex]?.name) || newItemName)
            return
        }
        if (!isOpen) return
        if (e.key === "Escape") close()
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            moveSelection(e.key === "ArrowDown" ? 1 : -1)
        }
    }

    // With open suggestions it becomes a sheet on small screens and a dropdown below the input on large ones.
    return (
        <div
            className={twMerge(
                "flex min-h-0 flex-col border-t border-border lg:order-first lg:flex-col-reverse lg:gap-2 lg:border-t-0",
                isOpen && "rounded-t-3xl border-t-0 bg-white shadow-[0_-8px_30px_rgba(23,19,43,0.12)] lg:rounded-none lg:bg-transparent lg:shadow-none"
            )}
        >
            {isOpen && (
                <div className="flex min-h-0 flex-col px-3 pt-3 lg:rounded-[18px] lg:bg-white lg:p-1.5 lg:shadow-[0_14px_34px_rgba(23,19,43,0.14)]">
                    <SuggestionList
                        id={listboxId}
                        suggestions={suggestions}
                        query={newItemName}
                        activeIndex={activeIndex}
                        onSelect={handleAdd}
                    />
                </div>
            )}
            <div className={twMerge("flex shrink-0 items-center gap-2.5 px-4 pt-3 pb-5 lg:p-0", isOpen && "px-3 pt-2.5 pb-3")}>
                <Input
                    role="combobox"
                    aria-label="new item name input"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listboxId : undefined}
                    aria-activedescendant={isOpen && suggestions[activeIndex] ? suggestionId(listboxId, activeIndex) : undefined}
                    autoComplete="off"
                    placeholder="Add an item"
                    value={newItemName}
                    onChange={(e) => handleChange(e.target.value)}
                    onBlur={close}
                    onKeyDown={handleKeyDown}
                    className="h-[52px] rounded-[18px] border-2 border-border bg-white px-4 text-[17px] shadow-none focus:border-primary focus:ring-0 sm:text-[17px]"
                />
                <Button
                    aria-label="add item button"
                    isIconOnly
                    intent="primary"
                    isDisabled={!newItemName.trim()}
                    onClick={() => handleAdd(newItemName)}
                    className="size-[52px] min-w-[52px] shrink-0 rounded-[18px]"
                >
                    <FaPlus className="size-5" aria-hidden />
                </Button>
            </div>
        </div>
    )
}
