import { render, screen } from '@testing-library/react';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useShoppingListsStore } from '@/features/shoppingLists/store';
import { ShoppingList } from '@/types';
import Home from './page';

jest.mock("next-auth/react");
jest.mock("next/navigation");

jest.mock("@/features/shoppingLists/actions", () => ({
    getAllShoppingLists: jest.fn(),
    addShoppingList: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;

const list = (id: number, name: string, ownerId: number): ShoppingList => ({
    id,
    name,
    updatedAt: new Date(),
    createdAt: new Date(),
    ownerEmail: "example@email.com",
    items: [],
    ownerId,
    ownerName: "TestUser",
})

describe("home page", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockUseRouter.mockReturnValue({ push: jest.fn() });
        useShoppingListsStore.setState({ shoppingLists: [list(1, "MyExampleList", 1), list(2, "OtherUsersList", 2)] });
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
    })

    it("links every list to its own page", () => {
        render(<Home />)

        expect(screen.getByRole("link", { name: /MyExampleList/ })).toHaveAttribute("href", "/lists/1")
        expect(screen.getByRole("link", { name: /OtherUsersList/ })).toHaveAttribute("href", "/lists/2")
    })
})
