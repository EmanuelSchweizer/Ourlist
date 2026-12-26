import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Session } from 'next-auth';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { deleteAccount } from '@/features/auth/actions/deleteAccount';
import { useShoppingListsStore } from '@/features/shoppingLists/store';
import { showErrorToast } from '@/components/ui/toast';
import { ShoppingList } from '@/types';
import { DangerArea } from './DangerArea';

jest.mock("next-auth/react");
jest.mock("next/navigation");
jest.mock("@/features/auth/actions/deleteAccount", () => ({ deleteAccount: jest.fn() }));
jest.mock("@/features/shoppingLists/actions", () => ({ getAllShoppingLists: jest.fn() }));
jest.mock("@/components/ui/toast", () => ({ showErrorToast: jest.fn() }));

const push = jest.fn();
const mockDeleteAccount = deleteAccount as jest.Mock;

const signIn = (isAdmin = false) => (useSession as jest.Mock).mockReturnValue({
    data: { user: { id: "1", email: "dana@example.com", isAdmin }, expires: "999_999" } as unknown as Session,
    status: "authenticated",
});

const openDialog = async () => {
    const user = userEvent.setup();
    render(<DangerArea />);
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    return user;
};

const confirmButton = () => screen.getByRole("button", { name: "Delete forever" });

const confirmDeletion = async () => {
    const user = await openDialog();
    await user.type(screen.getByLabelText("Your email address"), "dana@example.com");
    await user.click(confirmButton());
};

describe("DangerArea", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        (useRouter as jest.Mock).mockReturnValue({ push, refresh: jest.fn() });
        useShoppingListsStore.setState({ shoppingLists: [{ id: 1 } as ShoppingList] });
        signIn();
    });

    it("is marked as danger area", () => {
        render(<DangerArea />);

        expect(screen.getByRole("region", { name: "Danger area" })).toBeInTheDocument();
    });

    it("is not offered to admins", () => {
        signIn(true);
        render(<DangerArea />);

        expect(screen.queryByRole("button", { name: "Delete account" })).not.toBeInTheDocument();
    });

    it("warns that shared lists disappear for everyone", async () => {
        await openDialog();

        expect(screen.getByRole("dialog")).toHaveTextContent("also for everyone you share them with");
    });

    it("only allows deleting after the own email address was typed", async () => {
        const user = await openDialog();
        const input = screen.getByLabelText("Your email address");

        expect(confirmButton()).toBeDisabled();
        await user.type(input, "someone@example.com");
        expect(confirmButton()).toBeDisabled();
        await user.clear(input);
        await user.type(input, " Dana@Example.com ");
        expect(confirmButton()).toBeEnabled();
        expect(mockDeleteAccount).not.toHaveBeenCalled();
    });

    it("signs out, forgets the lists and goes to sign in after deleting", async () => {
        mockDeleteAccount.mockResolvedValue({ success: true });

        await confirmDeletion();

        await waitFor(() => expect(push).toHaveBeenCalledWith("/signIn"));
        expect(signOut).toHaveBeenCalledWith({ redirect: false });
        expect(useShoppingListsStore.getState().shoppingLists).toEqual([]);
    });

    it("stays signed in and shows the reason when deleting fails", async () => {
        mockDeleteAccount.mockResolvedValue({ success: false, message: "account deletion failed." });

        await confirmDeletion();

        await waitFor(() => expect(showErrorToast).toHaveBeenCalledWith("account deletion failed."));
        expect(signOut).not.toHaveBeenCalled();
        expect(push).not.toHaveBeenCalled();
    });
});
