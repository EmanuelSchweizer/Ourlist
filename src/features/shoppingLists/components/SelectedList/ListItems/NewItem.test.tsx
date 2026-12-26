import '@testing-library/jest-dom';
import { screen, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NewItem } from './NewItem';
import { useShoppingListsStore } from '../../../store';
import { addListItem } from '../../../actions';
import { ListItem, ShoppingList } from '@/types';

jest.mock("@/features/shoppingLists/actions", () => ({
    getAllShoppingLists: jest.fn(),
    addListItem: jest.fn(),
}));

jest.mock("@/components/ui/toast", () => ({
    showErrorToast: jest.fn(),
}));

const mockAddListItem = addListItem as jest.Mock;

const boughtItem = (id: number, name: string): ListItem => ({
    id,
    name,
    bought: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    listId: 1,
    createdByUser: { id: 1, name: "TestUser" },
    boughtByUser: { id: 1, name: "TestUser" },
    boughtAt: new Date(),
})

const list: ShoppingList = {
    id: 1,
    name: "Food",
    updatedAt: new Date(),
    createdAt: new Date(),
    ownerEmail: "example@email.com",
    ownerId: 1,
    ownerName: "TestUser",
    items: [boughtItem(1, "Tomatoes"), boughtItem(2, "Tomatoes"), boughtItem(3, "Tofu")],
}

const setup = () => {
    const user = userEvent.setup()
    useShoppingListsStore.setState({ shoppingLists: [list] })
    render(<NewItem list={list} />)
    return { user, input: screen.getByPlaceholderText("Enter new item...") }
}

const expectAdded = async (name: string) => {
    await waitFor(() => expect(mockAddListItem).toHaveBeenCalledWith({ listId: 1, name }))
    expect(mockAddListItem).toHaveBeenCalledTimes(1)
}

describe("NewItem", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockAddListItem.mockResolvedValue({ success: true, data: boughtItem(4, "Tomatoes") })
    })

    it("shows suggestions with their count while typing", async () => {
        const { user, input } = setup()
        expect(screen.queryByRole("listbox")).not.toBeInTheDocument()

        await user.type(input, "to")

        const options = screen.getAllByRole("option")
        expect(options).toHaveLength(2)
        expect(options[0]).toHaveTextContent("Tomatoes")
        expect(options[0]).toHaveTextContent("2× added")
        expect(options[1]).toHaveTextContent("Tofu")
        expect(options[1]).toHaveTextContent("1× added")
    })

    it("is a combobox that controls the suggestions and preselects none", async () => {
        const { user } = setup()
        const combobox = screen.getByRole("combobox", { name: "new item name input" })
        expect(combobox).toHaveAttribute("aria-expanded", "false")

        await user.type(combobox, "to")

        expect(combobox).toHaveAttribute("aria-expanded", "true")
        expect(combobox).toHaveAttribute("aria-controls", screen.getByRole("listbox").id)
        expect(combobox).not.toHaveAttribute("aria-activedescendant")
        expect(screen.queryByRole("option", { selected: true })).not.toBeInTheDocument()
    })

    it("adds a clicked suggestion and clears the input", async () => {
        const { user, input } = setup()

        await user.type(input, "to")
        await user.click(screen.getByRole("option", { name: /Tofu/ }))

        await expectAdded("Tofu")
        expect(input).toHaveValue("")
        expect(input).toHaveFocus()
        expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })

    it("selects with the arrow keys and adds with Enter", async () => {
        const { user, input } = setup()

        await user.type(input, "to")
        await user.keyboard("{ArrowDown}{ArrowDown}")

        const tofu = screen.getByRole("option", { name: /Tofu/ })
        expect(tofu).toHaveAttribute("aria-selected", "true")
        expect(input).toHaveAttribute("aria-activedescendant", tofu.id)

        await user.keyboard("{Enter}")

        await expectAdded("Tofu")
        expect(input).toHaveValue("")
    })

    it("wraps around at both ends with the arrow keys", async () => {
        const { user, input } = setup()

        await user.type(input, "to")
        await user.keyboard("{ArrowUp}")
        expect(screen.getByRole("option", { name: /Tofu/ })).toHaveAttribute("aria-selected", "true")

        await user.keyboard("{ArrowDown}")
        expect(screen.getByRole("option", { name: /Tomatoes/ })).toHaveAttribute("aria-selected", "true")
    })

    it("adds exactly the typed text with Enter when nothing is selected", async () => {
        const { user, input } = setup()

        await user.type(input, "to{Enter}")

        await expectAdded("to")
        expect(input).toHaveValue("")
    })

    it("closes the suggestions with Escape and keeps the text", async () => {
        const { user, input } = setup()

        await user.type(input, "to")
        await user.keyboard("{ArrowDown}{Escape}")

        expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
        expect(input).toHaveValue("to")

        await user.keyboard("{Enter}")
        await expectAdded("to")
    })

    it("closes the suggestions when the input loses focus", async () => {
        const { user, input } = setup()

        await user.type(input, "to")
        await user.tab()

        expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })
})
