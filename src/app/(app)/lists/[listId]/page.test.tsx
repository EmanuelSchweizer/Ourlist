import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { deleteShoppingList, getAllShoppingLists, updateShoppingList } from '@/features/shoppingLists/actions';
import { useShoppingListsStore } from '@/features/shoppingLists/store';
import { ShoppingList } from '@/types';
import ListPage from './page';

jest.mock("next-auth/react");
jest.mock("next/navigation");

jest.mock("@/features/shoppingLists/actions", () => ({
    getAllShoppingLists: jest.fn(),
    updateShoppingList: jest.fn(),
    addShoppingList: jest.fn(),
    deleteShoppingList: jest.fn(),
    addListItem: jest.fn(),
    updateListItem: jest.fn(),
    removeListItem: jest.fn(),
}));

jest.mock("@/components/ui/toast", () => ({
    showErrorToast: jest.fn(),
    showWarningToast: jest.fn(),
}));

const mockGetAllShoppingLists = getAllShoppingLists as jest.Mock;
const mockUpdateShoppingList = updateShoppingList as jest.Mock;
const mockDeleteShoppingList = deleteShoppingList as jest.Mock;
const mockUseSession = useSession as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;
const mockReplace = jest.fn();

const list = (id: number, name: string): ShoppingList => ({
    id,
    name,
    updatedAt: new Date(),
    createdAt: new Date(),
    ownerEmail: "example@email.com",
    items: [],
    ownerId: 1,
    ownerName: "TestUser",
})

const lists = [list(1, "MyExampleList"), list(2, "OtherList")]

const renderListPage = async (listId: string) =>
    render(await ListPage({ params: Promise.resolve({ listId }) }))

describe("list page", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockUseRouter.mockReturnValue({ push: jest.fn(), replace: mockReplace });
        useShoppingListsStore.setState({ shoppingLists: lists, hasLoaded: true, error: null });
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
    })

    it("shows the list from the URL", async () => {
        await renderListPage("2")

        expect(screen.getByDisplayValue("OtherList")).toBeInTheDocument()
        expect(screen.queryByDisplayValue("MyExampleList")).not.toBeInTheDocument()
        expect(mockReplace).not.toHaveBeenCalled()
    })

    it("charts the purchases of the list beside the items", async () => {
        const boughtAt = new Date()
        const milk = {
            id: 1,
            name: "Milk",
            bought: true,
            createdAt: boughtAt,
            updatedAt: boughtAt,
            listId: 1,
            createdByUser: { id: 1, name: "TestUser" },
            boughtByUser: { id: 1, name: "TestUser" },
            boughtAt,
        }
        useShoppingListsStore.setState({ shoppingLists: [{ ...lists[0], items: [milk] }] })
        await renderListPage("1")

        expect(screen.getByRole("img", { name: /^Who shops/ })).toBeInTheDocument()
        expect(screen.getByRole("img", { name: /^Bought per week/ })).toBeInTheDocument()
    })

    it("links 'All lists' to the home page", async () => {
        await renderListPage("1")

        expect(screen.getByRole("link", { name: "All lists" })).toHaveAttribute("href", "/")
    })

    it("redirects an unknown id to the home page only after the lists are loaded", async () => {
        useShoppingListsStore.setState({ shoppingLists: [], hasLoaded: false })
        mockGetAllShoppingLists.mockResolvedValue({ success: true, data: lists })
        await renderListPage("99")

        expect(mockReplace).not.toHaveBeenCalled()

        await useShoppingListsStore.getState().fetchShoppingLists()

        await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"))
    })

    it("offers a retry instead of redirecting when loading the lists fails", async () => {
        const user = userEvent.setup()
        useShoppingListsStore.setState({ shoppingLists: [], hasLoaded: false, error: "fetch failed." })
        mockGetAllShoppingLists.mockResolvedValue({ success: true, data: lists })
        await renderListPage("1")

        expect(screen.getByRole("alert")).toHaveTextContent("fetch failed.")
        expect(mockReplace).not.toHaveBeenCalled()

        await user.click(screen.getByRole("button", { name: "Retry" }))

        expect(await screen.findByDisplayValue("MyExampleList")).toBeInTheDocument()
    })

    it("leads to the home page after deleting the list", async () => {
        const user = userEvent.setup()
        mockDeleteShoppingList.mockResolvedValue({ success: true, data: undefined })
        await renderListPage("1")

        await user.click(screen.getByRole("button", { name: /list options button/i }))
        await user.click(await screen.findByText(/Delete List/i))
        await user.click(await screen.findByRole("button", { name: /confirm button/i }))

        await waitFor(() => expect(mockDeleteShoppingList).toHaveBeenCalledWith(1))
        await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"))
        expect(screen.queryByDisplayValue("MyExampleList")).not.toBeInTheDocument()
    })

    it("renames the list", async () => {
        const user = userEvent.setup()
        mockUpdateShoppingList.mockResolvedValue({ success: true, data: { ...lists[0], name: "RenamedList" } })
        await renderListPage("1")

        const nameInput = screen.getByDisplayValue("MyExampleList")
        await user.clear(nameInput)
        await user.type(nameInput, "RenamedList")
        await user.tab()

        await waitFor(() => expect(mockUpdateShoppingList).toHaveBeenCalledWith({ listId: 1, name: "RenamedList" }))
        expect(await screen.findByDisplayValue("RenamedList")).toBeInTheDocument()
    })
})
