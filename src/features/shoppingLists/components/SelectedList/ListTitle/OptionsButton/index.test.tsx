import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { getSharedUserList } from '@/features/shoppingLists/actions';
import { ShoppingList } from '@/types';
import { OptionsButton } from '.';

jest.mock("next-auth/react");

jest.mock("@/features/shoppingLists/actions", () => ({
    getSharedUserList: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockGetSharedUserList = getSharedUserList as jest.Mock;

const list: ShoppingList = {
    id: 1,
    name: "Food",
    createdAt: new Date(),
    updatedAt: new Date(),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items: [],
}

const setup = async (userId: string) => {
    mockUseSession.mockReturnValue({
        data: { user: { id: userId }, expires: "999_999" } as Session,
        status: "authenticated",
    })
    const user = userEvent.setup()
    render(<OptionsButton list={list} />)
    return user
}

const openMenu = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: "list options button" }))

describe("OptionsButton", () => {
    beforeEach(() => {
        jest.resetAllMocks()
        mockGetSharedUserList.mockResolvedValue({ success: true, data: { listId: 1, sharedUsers: [] } })
    })

    it.each([["the owner", "1"], ["a guest", "2"]])("opens the activity for %s", async (_, userId) => {
        const user = await setup(userId)

        await openMenu(user)
        await user.click(await screen.findByRole("menuitem", { name: "Activity" }))

        expect(await screen.findByRole("heading", { name: "Activity" })).toBeInTheDocument()
    })

    it("offers to manage participants to the owner, in the menu and as a button", async () => {
        const user = await setup("1")

        expect(screen.getByRole("button", { name: "Manage participants" })).toBeInTheDocument()

        await openMenu(user)

        expect(await screen.findByRole("menuitem", { name: /manage participants/i })).toBeInTheDocument()
    })

    it("does not offer to manage participants to a guest", async () => {
        const user = await setup("2")

        expect(screen.queryByRole("button", { name: "Manage participants" })).not.toBeInTheDocument()

        await openMenu(user)

        expect(await screen.findByRole("menuitem", { name: /delete list/i })).toBeInTheDocument()
        expect(screen.queryByRole("menuitem", { name: /manage participants/i })).not.toBeInTheDocument()
    })

    it("opens the participants from the button", async () => {
        const user = await setup("1")

        await user.click(screen.getByRole("button", { name: "Manage participants" }))

        expect(await screen.findByText("No participants yet.")).toBeInTheDocument()
    })
})
