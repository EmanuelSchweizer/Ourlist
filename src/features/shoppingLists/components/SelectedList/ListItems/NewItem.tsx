import { Input } from "@/components/ui/Input"
import { KeyboardEvent, useId, useState } from "react"
import { ShoppingList } from "@/types"
import { useAddListItem } from "../../../hooks/ListItems/addListItem"
import { useShoppingListsStore } from "../../../store"
import { getSuggestions } from "../../../suggestions"
import { Button } from "@/components/ui/Button"
import { FaPlus } from "react-icons/fa6";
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

    return (
        <div className="flex min-h-0 flex-col border-t border-gray-200 bg-gray-50 rounded-b-2xl">
            {isOpen && (
                <div className="flex min-h-0 flex-col px-2 pt-2">
                    <SuggestionList
                        id={listboxId}
                        suggestions={suggestions}
                        query={newItemName}
                        activeIndex={activeIndex}
                        onSelect={handleAdd}
                    />
                </div>
            )}
            <div className="flex shrink-0 items-center gap-3 px-4 py-3">
                <Input
                    role="combobox"
                    aria-label="new item name input"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listboxId : undefined}
                    aria-activedescendant={isOpen && suggestions[activeIndex] ? suggestionId(listboxId, activeIndex) : undefined}
                    autoComplete="off"
                    placeholder="Enter new item..."
                    value={newItemName}
                    onChange={(e) => handleChange(e.target.value)}
                    onBlur={close}
                    onKeyDown={handleKeyDown}
                    className="bg-white shadow-none focus:shadow-field"
                />
                <Button
                    aria-label="add item button"
                    size="sm"
                    isIconOnly
                    intent="primary"
                    isDisabled={!newItemName.trim()}
                    onClick={() => handleAdd(newItemName)}
                    className={"w-11"}
                >
                    <FaPlus size={14}/>
                </Button>
            </div>
        </div>
    )
}
