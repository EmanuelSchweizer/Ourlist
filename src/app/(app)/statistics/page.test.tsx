import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useShoppingListsStore } from '@/features/shoppingLists/store';
import { ListItem, ShoppingList } from '@/types';
import StatisticsPage from './page';
import { MenuSlotProvider } from '@/components/ui/MenuSlot';

jest.mock("next-auth/react");
jest.mock("@/features/shoppingLists/actions", () => ({
    getAllShoppingLists: jest.fn(),
}));

const item = (id: number, name: string, boughtAt: string): ListItem => ({
    id,
    name,
    bought: true,
    createdAt: boughtAt as unknown as Date,
    updatedAt: boughtAt as unknown as Date,
    listId: 1,
    createdByUser: { id: 1, name: "Dana" },
    boughtByUser: { id: 1, name: "Dana" },
    boughtAt: boughtAt as unknown as Date,
})

const list = (id: number, name: string, items: ListItem[]): ShoppingList => ({
    id,
    name,
    createdAt: new Date("2026-01-01T10:00:00"),
    updatedAt: new Date("2026-01-01T10:00:00"),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items,
})

const lists = [
    list(1, "Food", [item(1, "Milk", "2026-12-22T10:00:00"), item(2, "Milk", "2026-05-05T10:00:00")]),
    list(2, "Household", [item(3, "Soap", "2026-12-23T10:00:00")]),
]

const renderPage = async (searchParams: { list?: string } = {}) =>
    render(await StatisticsPage({ searchParams: Promise.resolve(searchParams) }))

const setupUser = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

const mostBought = () => screen.getByRole("img", { name: /^Most bought/ })
const filter = (group: string, name: string) =>
    within(screen.getByRole("group", { name: group })).getByRole("button", { name })

describe("statistics page", () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: new Date("2026-12-26T12:00:00") });
        useShoppingListsStore.setState({ shoppingLists: lists, hasLoaded: true, error: null });
        (useSession as jest.Mock).mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
    })

    afterEach(() => jest.useRealTimers())

    it("shows all lists over 8 weeks at first", async () => {
        await renderPage()

        expect(filter("List", "All lists")).toHaveAttribute("aria-pressed", "true")
        expect(filter("Period", "8 weeks")).toHaveAttribute("aria-pressed", "true")
        expect(mostBought()).toHaveAccessibleName("Most bought: Soap 1, Milk 1")
    })

    it("changes the data with the filters", async () => {
        const user = setupUser()
        await renderPage()

        await user.click(filter("Period", "Year"))
        expect(mostBought()).toHaveAccessibleName("Most bought: Milk 2, Soap 1")

        await user.click(filter("List", "Household"))
        expect(filter("List", "Household")).toHaveAttribute("aria-pressed", "true")
        expect(mostBought()).toHaveAccessibleName("Most bought: Soap 1")
    })

    it("takes the list filter from the URL and leads back to that list", async () => {
        await renderPage({ list: "2" })

        expect(filter("List", "Household")).toHaveAttribute("aria-pressed", "true")
        expect(mostBought()).toHaveAccessibleName("Most bought: Soap 1")
        expect(screen.getByRole("link", { name: "Back to Household" })).toHaveAttribute("href", "/lists/2")
    })

    it("shows all lists and leads home for an unknown list in the URL", async () => {
        await renderPage({ list: "99" })

        expect(filter("List", "All lists")).toHaveAttribute("aria-pressed", "true")
        expect(screen.getByRole("link", { name: "All lists" })).toHaveAttribute("href", "/")
    })

    it("shows an empty state without data", async () => {
        useShoppingListsStore.setState({ shoppingLists: [list(1, "Food", [])] })
        await renderPage()

        expect(screen.getByText("No purchases yet")).toBeInTheDocument()
        expect(screen.queryByRole("img")).not.toBeInTheDocument()
    })

    it("gives every chart a text alternative", async () => {
        await renderPage()

        expect(screen.getByRole("img", { name: /^Bought per week: W45 0, .*W52 2$/ })).toBeInTheDocument()
        expect(screen.getByRole("img", { name: "Who shops: You 100%" })).toBeInTheDocument()
        expect(mostBought()).toBeInTheDocument()
        expect(screen.getByRole("img", { name: "Shopping days: Mo 0, Tu 1, We 1, Th 0, Fr 0, Sa 0, Su 0" })).toBeInTheDocument()
        expect(screen.getByRole("img", { name: /^Added vs\. bought: .*W52 2 added, 2 bought$/ })).toBeInTheDocument()
    })

    it("shows the app menu next to the back button", async () => {
        render(<MenuSlotProvider menu={<button>app menu</button>}>{await StatisticsPage({ searchParams: Promise.resolve({}) })}</MenuSlotProvider>)

        expect(screen.getByRole("button", { name: "app menu" })).toBeInTheDocument()
    })
})
