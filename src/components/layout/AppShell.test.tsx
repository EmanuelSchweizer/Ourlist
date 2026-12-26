import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import { AppShell } from './AppShell';
import { MenuSlot } from '@/components/ui/MenuSlot';
import { logout } from '@/features/auth/actions/logout';
import { useShoppingListsStore } from '@/features/shoppingLists/store';
import { signOut, useSession } from 'next-auth/react';
import { Session } from 'next-auth';
import userEvent from '@testing-library/user-event';
import { usePathname, useRouter } from 'next/navigation';

jest.mock("next-auth/react");
jest.mock("next/navigation");

jest.mock("next-auth/jwt", () => ({
    getToken: jest.fn(),
}));

jest.mock("@/features/auth/actions/logout", () => ({
    logout: jest.fn(),
}));

jest.mock("next/headers", () => ({
    cookies: jest.fn(),
}));

jest.mock("@/lib/server/api-client", () => ({
    serverFetch: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;

const signIn = (user: { isAdmin?: boolean } = {}) => mockUseSession.mockReturnValue({
    data: { user: { id: "1", name: "Dana", email: "dana@example.com", ...user }, expires: "999_999_999" } as Session,
    status: "authenticated",
});

const sidebar = () => within(screen.getByRole("navigation", { name: "Main" }));

describe("AppShell", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockUseRouter.mockReturnValue({ push: jest.fn(), refresh: jest.fn() });
        useShoppingListsStore.setState({ isConnected: false, shoppingLists: [] });
    })

    it("renders the header with sidebar when user is authenticated", async () => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        render(<AppShell>content</AppShell>)

        await screen.findByText(/Ourlist/i)
        expect(screen.getByRole('button', { name: /open sidebar/ })).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Sign in/ })).not.toBeInTheDocument()
    })

    it("renders the header with Sign in button when user is not authenticated", async () => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999_999" } as Session,
            status: "unauthenticated",
        });
        render(<AppShell>content</AppShell>)

        await screen.findByText(/Ourlist/i)
        expect(screen.queryByRole('button', { name: /open sidebar/ })).not.toBeInTheDocument()

        const signInLink = screen.queryByRole('link', { name: /Sign in/ })
        expect(signInLink).toBeInTheDocument()
        expect(signInLink).toHaveAttribute('href', '/signIn')
    })

    it("has no Sign in link on the sign in page itself", () => {
        mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" });
        (usePathname as jest.Mock).mockReturnValue("/signIn");
        render(<AppShell>content</AppShell>)

        expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument()
    })

    it("displays admin panel link when userRole is admin", async () => {
        const user = userEvent.setup()
        mockUseSession.mockReturnValue({
            data: { user: { id: "1", isAdmin: true, roleName: "admin" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole('button', { name: /open sidebar/ }))

        const homeLink = screen.queryByRole('link', { name: /Home/ })
        expect(homeLink).toBeInTheDocument()
        expect(homeLink).toHaveAttribute('href', '/')

        const adminPanelLink = screen.queryByRole('link', { name: /Admin Panel/ })
        expect(adminPanelLink).toBeInTheDocument()
        expect(adminPanelLink).toHaveAttribute('href', '/admin')
    })

    it("does not display admin panel link when userRole is user", async () => {
        const user = userEvent.setup()
        mockUseSession.mockReturnValue({
            data: { user: { id: "1", isAdmin: false, roleName: "user" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole('button', { name: /open sidebar/ }))

        const homeLink = screen.queryByRole('link', { name: /Home/ })
        expect(homeLink).toBeInTheDocument()
        expect(homeLink).toHaveAttribute('href', '/')

        const adminPanelLink = screen.queryByRole('link', { name: /Admin Panel/ })
        expect(adminPanelLink).not.toBeInTheDocument()
    })

    it("shows the connection status to signed in users", () => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        useShoppingListsStore.setState({ isConnected: true });
        render(<AppShell>content</AppShell>)

        expect(screen.getByText("Live")).toBeInTheDocument()
    })

    it("has a sidebar with the lists, their open items and a button for a new list", () => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1", name: "Dana" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        (usePathname as jest.Mock).mockReturnValue("/lists/7");
        useShoppingListsStore.setState({
            shoppingLists: [{
                id: 7, name: "Food", createdAt: new Date(), updatedAt: new Date(),
                ownerId: 1, ownerName: "Dana", ownerEmail: "dana@example.com",
                items: [{
                    id: 1, name: "Eggs", bought: false, createdAt: new Date(), updatedAt: new Date(), listId: 7,
                    createdByUser: { id: 1, name: "Dana" }, boughtByUser: null, boughtAt: null,
                }],
            }],
        });
        render(<AppShell>content</AppShell>)

        const listLink = screen.getByRole("link", { name: /Food/ })
        expect(listLink).toHaveAttribute("href", "/lists/7")
        expect(listLink).toHaveAttribute("aria-current", "page")
        expect(listLink).toHaveTextContent("1")
        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
        expect(screen.getByRole("link", { name: "Statistics" })).toHaveAttribute("href", "/statistics")
        expect(screen.getByRole("button", { name: "New list" })).toBeInTheDocument()
        expect(screen.getByText("Dana")).toBeInTheDocument()
    })

    it.each([["/lists/7", true], ["/statistics", true], ["/", false]])("leaves the top bar on small screens to the page on %s: %s", (pathname, isHidden) => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999_999" } as Session,
            status: "authenticated",
        });
        (usePathname as jest.Mock).mockReturnValue(pathname);
        render(<AppShell>content</AppShell>)

        const banner = screen.getByRole("banner")
        if (isHidden) expect(banner).toHaveClass("max-lg:hidden")
        else expect(banner).not.toHaveClass("max-lg:hidden")
    })

    it("lists every page in the sidebar for admins, without opening a menu", () => {
        signIn({ isAdmin: true });
        render(<AppShell>content</AppShell>)

        expect(sidebar().getByRole("link", { name: "Admin Panel" })).toHaveAttribute("href", "/admin")
    })

    it("has no admin panel in the sidebar for other users", () => {
        signIn();
        render(<AppShell>content</AppShell>)

        expect(sidebar().queryByRole("link", { name: "Admin Panel" })).not.toBeInTheDocument()
    })

    it("opens only the profile with the log out button from the profile button", async () => {
        const user = userEvent.setup()
        signIn({ isAdmin: true });
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole("button", { name: "open profile" }))

        const profile = within(screen.getByRole("dialog"))
        expect(profile.getByText("dana@example.com")).toBeInTheDocument()
        expect(profile.getByRole("button", { name: /Log out/ })).toBeInTheDocument()
        expect(profile.queryByRole("link")).not.toBeInTheDocument()
    })

    it("logs out from the profile", async () => {
        const user = userEvent.setup()
        signIn();
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole("button", { name: "open profile" }))
        await user.click(screen.getByRole("button", { name: /Log out/ }))

        await waitFor(() => expect(signOut).toHaveBeenCalled())
        expect(logout).toHaveBeenCalled()
    })

    it("opens the navigation without log out from the menu button", async () => {
        const user = userEvent.setup()
        signIn();
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole("button", { name: "open sidebar" }))

        const menu = within(screen.getByRole("dialog"))
        expect(menu.getByRole("link", { name: "Statistics" })).toHaveAttribute("href", "/statistics")
        expect(menu.getByRole("button", { name: "New list" })).toBeInTheDocument()
        expect(menu.queryByRole("button", { name: /Log out/ })).not.toBeInTheDocument()
    })

    it("closes the menu after following a link", async () => {
        const user = userEvent.setup()
        signIn();
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole("button", { name: "open sidebar" }))
        await user.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Statistics" }))

        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    })

    it("hands the menu button to pages with their own header", () => {
        signIn();
        (usePathname as jest.Mock).mockReturnValue("/statistics");
        render(<AppShell><MenuSlot /></AppShell>)

        expect(within(screen.getByRole("main")).getByRole("button", { name: "open sidebar" })).toBeInTheDocument()
    })

    it("puts the danger area below log out in the profile", async () => {
        const user = userEvent.setup()
        signIn();
        render(<AppShell>content</AppShell>)

        await user.click(screen.getByRole("button", { name: "open profile" }))

        const logOut = screen.getByRole("button", { name: /Log out/ })
        const dangerArea = screen.getByRole("region", { name: "Danger area" })
        expect(logOut.compareDocumentPosition(dangerArea)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })
})
