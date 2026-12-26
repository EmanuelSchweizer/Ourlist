import '@testing-library/jest-dom';
import { screen, render, waitFor } from '@testing-library/react';
import { ShoppingLists } from '.';
import { addShoppingList } from '../../actions';
import { useShoppingListsStore } from '../../store';
import { useRouter } from 'next/navigation';
import { ActionResult } from '@/lib/server/action';
import { ShoppingList } from '@/types';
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


const exampleShoppingLists: ShoppingList[] = [
    {
        id: 1,
        name: "MyExampleList",
        updatedAt: new Date(),
        createdAt: new Date(),
        ownerEmail: "example@email.com",
        items: [],
        ownerId: 1,
        ownerName: "TestUser"
    },
    {
        id: 2,
        name: "OtherUsersList",
        updatedAt: new Date(),
        createdAt: new Date(),
        ownerEmail: "otherUser@email.com",
        items: [],
        ownerId: 2,
        ownerName: "OtherUser"
    },
]

describe("ShoppingLists", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        useShoppingListsStore.setState({ shoppingLists: [...exampleShoppingLists] });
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

    it("renders successfully all lists", async () => {
        render(<ShoppingLists />)

        await screen.findByText(/My Lists/i);
        expect(screen.getByText("MyExampleList")).toBeInTheDocument()
        expect(screen.getByText("OtherUsersList")).toBeInTheDocument()

        expect(screen.queryByText("No lists yet")).not.toBeInTheDocument()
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

        await screen.findByText(/My Lists/i);
        expect(screen.getByText("MyExampleList")).toBeInTheDocument()
        expect(screen.getByText("OtherUsersList")).toBeInTheDocument()

        expect(screen.queryByText("No lists yet")).not.toBeInTheDocument()
        expect(screen.queryByText("MyNewList")).not.toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: /Add new list/ }))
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
        expect(screen.getByText("MyNewList")).toBeInTheDocument()
        expect(mockPush).toHaveBeenCalledWith("/lists/3")
    })
})