import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { getAllShoppingLists } from '@/features/shoppingLists/actions';
import RootLayout from '../layout';
import AppLayout from './layout';

jest.mock("next-auth/react");
jest.mock("next/navigation");
jest.mock("next/font/google", () => ({
    Inter: () => ({ variable: "inter" }),
    Bricolage_Grotesque: () => ({ variable: "bricolage" }),
    Geist: () => ({ variable: "geist" }),
    Geist_Mono: () => ({ variable: "geist-mono" }),
}));
jest.mock("../providers", () => ({
    Providers: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("@/features/auth/actions/logout", () => ({ logout: jest.fn() }));
jest.mock("@/features/auth/actions/deleteAccount", () => ({ deleteAccount: jest.fn() }));
jest.mock("@/features/shoppingLists/SocketConnection", () => ({
    SocketConnection: () => null,
}));
jest.mock("@/features/shoppingLists/actions", () => ({
    getAllShoppingLists: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;
const mockGetAllShoppingLists = getAllShoppingLists as jest.Mock;

const signInAs = (isAdmin: boolean) =>
    mockUseSession.mockReturnValue({
        data: { user: { id: "1", isAdmin }, expires: "999_999" } as unknown as Session,
        status: "authenticated",
    })

const openMenu = async () => {
    render(<AppLayout><p>page content</p></AppLayout>)
    await userEvent.setup().click(screen.getByRole("button", { name: /open sidebar/ }))
}

describe("app layout", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        (useRouter as jest.Mock).mockReturnValue({ push: jest.fn(), refresh: jest.fn() });
        mockGetAllShoppingLists.mockResolvedValue({ success: true, data: [] })
    })

    it("renders no footer", () => {
        const view = renderToStaticMarkup(<RootLayout><p>page content</p></RootLayout>)

        expect(view).toContain("page content")
        expect(view).not.toContain("<footer")
    })

    it("loads the lists once for all pages", () => {
        signInAs(false)
        render(<AppLayout><p>page content</p></AppLayout>)

        expect(screen.getByText("page content")).toBeInTheDocument()
        expect(mockGetAllShoppingLists).toHaveBeenCalledTimes(1)
    })

    it("has Home, Statistics and Admin Panel in the menu of an admin, Log out in the profile", async () => {
        signInAs(true)
        await openMenu()

        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/")
        expect(screen.getByRole("link", { name: "Statistics" })).toHaveAttribute("href", "/statistics")
        expect(screen.getByRole("link", { name: "Admin Panel" })).toHaveAttribute("href", "/admin")
        const user = userEvent.setup()
        await user.click(screen.getByRole("button", { name: "close sidebar" }))
        await user.click(await screen.findByRole("button", { name: "open profile" }))
        expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument()
    })

    it("hides the Admin Panel from other users", async () => {
        signInAs(false)
        await openMenu()

        expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument()
        expect(screen.queryByRole("link", { name: "Admin Panel" })).not.toBeInTheDocument()
    })
})
