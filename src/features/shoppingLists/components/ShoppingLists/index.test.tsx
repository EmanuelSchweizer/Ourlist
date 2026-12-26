import '@testing-library/jest-dom';
import { screen, render, waitFor, within } from '@testing-library/react';
import { ShoppingLists } from '.';
import { addShoppingList } from '../../actions';
import { useShoppingListsStore } from '../../store';
import { useRouter } from 'next/navigation';
import { ActionResult } from '@/lib/server/action';
import { ListItem, ShoppingList } from '@/types';
import { useSession } from 'next-auth/react';
import { Session } from 'next-auth';
import userEvent from '@testing-library/user-event';
import { AddShoppingList } from '../../types';

jest.mock("next-auth/react");
jest.mock("next/navigation");

jest.mock("../../actions", () => ({
    getAllShoppingLists: jest.fn(),
    addShoppingList: jest.fn()
}));

jest.mock("@/components/ui/toast", () => ({
    showErrorToast: jest.fn(),
    showWarningToast: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockAddShoppingList = addShoppingList as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;
const mockPush = jest.fn();

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

const openItem = (id: number, listId: number, name: string): ListItem => ({
    id,
    name,
    bought: false,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
    listId,
    createdByUser: { id: 1, name: "TestUser" },
    boughtByUser: null,
    boughtAt: null,
})

const exampleShoppingLists: ShoppingList[] = [
    {
        id: 1,
        name: "MyExampleList",
        updatedAt: daysAgo(5),
        createdAt: daysAgo(30),
        ownerEmail: "example@email.com",
        items: [openItem(1, 1, "Sponges"), openItem(2, 1, "Foil")],
        ownerId: 1,
        ownerName: "TestUser"
    },
    {
        id: 2,
        name: "OtherUsersList",
        updatedAt: daysAgo(2),
        createdAt: daysAgo(30),
        ownerEmail: "otherUser@email.com",
        items: [openItem(3, 2, "Eggs")],
        ownerId: 2,
        ownerName: "OtherUser",
        participants: [{ id: 2, name: "OtherUser" }, { id: 1, name: "TestUser" }],
    },
]

const listLinks = () => screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("/lists/"))

describe("ShoppingLists", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        useShoppingListsStore.setState({ shoppingLists: [...exampleShoppingLists], hasLoaded: true, error: null });
        mockUseRouter.mockReturnValue({ push: mockPush });
        mockUseSession.mockReturnValue({
            data: {
                user:
                {
                    id: "1",
                    name: "TestUser",
                    email: "example@email.com",
                    roleId: "2",
                    roleName: "admin"
                },
                expires: "999_999"
            } as Session,
            status: "authenticated"
        })
    })

    it("greets the user with the total of open items", () => {
        render(<ShoppingLists />)

        expect(screen.getByRole("heading", { level: 1, name: "Hi TestUser" })).toBeInTheDocument()
        expect(screen.getByText("3 items to buy across 2 lists")).toBeInTheDocument()
        expect(screen.queryByText("No lists yet")).not.toBeInTheDocument()
    })

    it("shows the last changed list as the featured card without reordering the store", () => {
        render(<ShoppingLists />)

        const [first, second] = listLinks()
        expect(first).toHaveAttribute("href", "/lists/2")
        expect(within(first).getByText("Updated 2 days ago")).toBeInTheDocument()
        expect(second).toHaveAttribute("href", "/lists/1")
        expect(within(second).queryByText(/Updated/)).not.toBeInTheDocument()
        expect(within(second).getByText("Sponges, Foil")).toBeInTheDocument()
        expect(useShoppingListsStore.getState().shoppingLists.map((list) => list.id)).toEqual([1, 2])
    })

    it("shows avatars of the participants, or of the owner without participants", () => {
        render(<ShoppingLists />)

        const [shared, own] = listLinks()
        expect(within(shared).getByRole("img", { name: "OtherUser" })).toBeInTheDocument()
        expect(within(shared).getByRole("img", { name: "TestUser" })).toBeInTheDocument()
        expect(within(own).getByRole("img", { name: "TestUser" })).toBeInTheDocument()
        expect(within(own).queryByRole("img", { name: "OtherUser" })).not.toBeInTheDocument()
    })

    it("shows an empty state", () => {
        useShoppingListsStore.setState({ shoppingLists: [] })
        render(<ShoppingLists />)

        expect(screen.getByText("No lists yet")).toBeInTheDocument()
        expect(screen.getByText("0 items to buy across 0 lists")).toBeInTheDocument()
    })

    it("does not claim to have no lists before they are loaded", () => {
        useShoppingListsStore.setState({ shoppingLists: [], hasLoaded: false })
        render(<ShoppingLists />)

        expect(screen.queryByText("No lists yet")).not.toBeInTheDocument()
    })

    it("offers a retry when loading fails", () => {
        useShoppingListsStore.setState({ shoppingLists: [], hasLoaded: false, error: "fetch failed." })
        render(<ShoppingLists />)

        expect(screen.getByRole("alert")).toHaveTextContent("fetch failed.")
        expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument()
    })

    it("creates successfully a new list", async () => {
        const user = userEvent.setup()
        mockAddShoppingList.mockResolvedValue({
            success: true, data: {
                id: 3,
                name: "MyNewList",
                updatedAt: new Date(),
                createdAt: new Date(),
                ownerEmail: "example@email.com",
                items: [],
                ownerId: 1,
                ownerName: "TestUser"
            }
        } as ActionResult<ShoppingList>)
        render(<ShoppingLists />)

        expect(screen.queryByText("MyNewList")).not.toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: "New list" }))
        await screen.findByText(/Create new List/i);

        const listNameInput = screen.getByPlaceholderText("Enter list name...")
        const confirmButton = screen.getByRole("button", { name: /confirm button/ })
        expect(listNameInput).toBeInTheDocument()
        expect(confirmButton).toBeInTheDocument()
        expect(confirmButton).toBeDisabled()

        await user.type(listNameInput, "MyNewList")

        expect(confirmButton).toBeEnabled()
        await user.click(confirmButton)
        await waitFor(() => expect(mockAddShoppingList).toHaveBeenCalledWith({ name: "MyNewList" } as AddShoppingList))
        expect(await screen.findByText("MyNewList")).toBeInTheDocument()
        expect(mockPush).toHaveBeenCalledWith("/lists/3")
    })
})
