import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useShoppingListsStore } from '../../../store';
import { ListItem, ShoppingList } from '@/types';
import { ListTitle } from '.';

jest.mock("next-auth/react");

jest.mock("@/features/shoppingLists/actions", () => ({}));

const mockUseSession = useSession as jest.Mock;

const item = (id: number, bought: boolean): ListItem => ({
    id,
    name: `Item ${id}`,
    bought,
    createdAt: new Date(),
    updatedAt: new Date(),
    listId: 7,
    createdByUser: { id: 1, name: "Dana" },
    boughtByUser: null,
    boughtAt: null,
})

const list: ShoppingList = {
    id: 7,
    name: "Food",
    createdAt: new Date(),
    updatedAt: new Date(),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items: [item(1, false), item(2, false), item(3, true)],
    participants: [{ id: 1, name: "Dana" }, { id: 2, name: "Emanuel" }, { id: 3, name: "Mia" }],
}

const signInAs = (id: string) => mockUseSession.mockReturnValue({
    data: { user: { id }, expires: "999_999" } as Session,
    status: "authenticated",
})

describe("ListTitle", () => {
    beforeEach(() => {
        jest.resetAllMocks()
        useShoppingListsStore.setState({ isConnected: true })
        signInAs("1")
    })

    it("shows the title as a heading", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.getByRole("heading", { level: 1 })).toContainElement(screen.getByDisplayValue("Food"))
    })

    it("shows how much is left to buy and with whom the list is shared", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.getByText("2 to buy · shared with Emanuel, Mia")).toBeInTheDocument()
    })

    it("names the owner to a guest, but not the guest", () => {
        signInAs("2")
        render(<ListTitle selectedList={list} />)

        expect(screen.getByRole("heading", { level: 1, name: "Food" })).toBeInTheDocument()
        expect(screen.getByText("2 to buy · shared with Dana, Mia")).toBeInTheDocument()
    })

    it("does not mention sharing when the list is not shared", () => {
        render(<ListTitle selectedList={{ ...list, participants: undefined }} />)

        expect(screen.getByText("2 to buy")).toBeInTheDocument()
    })

    it("shows the avatars of all participants", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.getByRole("img", { name: "Dana" })).toBeInTheDocument()
        expect(screen.getByRole("img", { name: "Emanuel" })).toBeInTheDocument()
        expect(screen.getByRole("img", { name: "Mia" })).toBeInTheDocument()
    })

    it("keeps the full size for a short name", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-4xl", "lg:text-[34px]")
    })

    it.each(["1", "2"])("shrinks a long name on phones instead of cutting it off (user %s)", (userId) => {
        signInAs(userId)
        render(<ListTitle selectedList={{ ...list, name: "Wochenendeinkauf für Oma" }} />)

        const heading = screen.getByRole("heading", { level: 1 })
        expect(heading).toHaveClass("text-[22px]", "lg:text-[34px]", "wrap-anywhere")
        expect(heading).not.toHaveClass("truncate")
    })

    it("finishes editing the name with Enter", () => {
        render(<ListTitle selectedList={list} />)
        const input = screen.getByRole("textbox", { name: "list name" })
        input.focus()

        fireEvent.keyDown(input, { key: "Enter" })

        expect(input).not.toHaveFocus()
    })

    it("keeps a pasted line break out of the name", () => {
        render(<ListTitle selectedList={list} />)
        const input = screen.getByRole("textbox", { name: "list name" })

        fireEvent.change(input, { target: { value: "Food\nand drinks" } })

        expect(input).toHaveValue("Food and drinks")
    })

    it("links to the statistics of this list", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.getByRole("link", { name: "Statistics for this list" }))
            .toHaveAttribute("href", "/statistics?list=7")
    })

    it("warns when the live connection is lost", () => {
        useShoppingListsStore.setState({ isConnected: false })
        render(<ListTitle selectedList={list} />)

        expect(screen.getByText("Offline")).toBeInTheDocument()
    })

    it("shows no connection status while connected", () => {
        render(<ListTitle selectedList={list} />)

        expect(screen.queryByText("Live")).not.toBeInTheDocument()
        expect(screen.queryByText("Offline")).not.toBeInTheDocument()
    })
})
