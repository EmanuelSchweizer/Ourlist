import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { removeListItem, updateListItem } from '@/features/shoppingLists/actions';
import { ListItem } from '@/types';
import { useShoppingListsStore } from '../../../../store';
import { ListItemRow } from '.';

jest.mock("next-auth/react");

jest.mock("@/features/shoppingLists/actions", () => ({
    updateListItem: jest.fn(),
    removeListItem: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockUpdateListItem = updateListItem as jest.Mock;
const mockRemoveListItem = removeListItem as jest.Mock;

const addedBy = (id: number, name: string): ListItem => ({
    id: 5,
    name: "Eggs",
    bought: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    listId: 1,
    createdByUser: { id, name },
    boughtByUser: null,
    boughtAt: null,
})

describe("ListItemRow", () => {
    beforeEach(() => {
        jest.resetAllMocks()
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
    })

    it("names who added the item when it was someone else", () => {
        render(<ListItemRow item={addedBy(2, "Emanuel")} />)

        expect(screen.getByText("Emanuel")).toBeInTheDocument()
    })

    it("names nobody for your own item", () => {
        render(<ListItemRow item={addedBy(1, "Dana")} />)

        expect(screen.queryByText("Dana")).not.toBeInTheDocument()
    })

    it("can still rename and delete an item of someone else", async () => {
        const user = userEvent.setup()
        const item = addedBy(2, "Emanuel")
        mockUpdateListItem.mockResolvedValue({ success: true, data: { ...item, name: "Six eggs" } })
        mockRemoveListItem.mockResolvedValue({ success: true, data: undefined })
        useShoppingListsStore.setState({
            shoppingLists: [{
                id: 1, name: "Food", createdAt: new Date(), updatedAt: new Date(),
                ownerId: 1, ownerName: "Dana", ownerEmail: "dana@example.com", items: [item],
            }],
        })
        render(<ListItemRow item={item} />)

        const input = screen.getByRole("textbox", { name: "item name" })
        await user.clear(input)
        await user.type(input, "Six eggs")
        await user.tab()

        await waitFor(() => expect(mockUpdateListItem).toHaveBeenCalledWith({
            listId: 1, itemId: 5, name: "Six eggs", bought: false,
        }))

        await user.click(screen.getByRole("button", { name: "delete item button" }))

        await waitFor(() => expect(mockRemoveListItem).toHaveBeenCalledWith({ listId: 1, itemId: 5 }))
    })
})
