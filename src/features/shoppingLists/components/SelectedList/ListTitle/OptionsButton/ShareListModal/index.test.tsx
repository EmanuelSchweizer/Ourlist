import '@testing-library/jest-dom';
import { screen, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShareListModal } from '.';
import { createInviteLink, getSharedUserList, unShareList } from '@/features/shoppingLists/actions';
import { ActionResult } from '@/lib/server/action';
import { SharedUser, SharedUserList } from '@/features/shoppingLists/types';
import { showErrorToast, showSuccessToast } from '@/components/ui/toast';

jest.mock("@/features/shoppingLists/actions", () => ({
    getSharedUserList: jest.fn(),
    createInviteLink: jest.fn(),
    unShareList: jest.fn(),
}));

jest.mock("@/components/ui/toast", () => ({
    showErrorToast: jest.fn(),
    showWarningToast: jest.fn(),
    showSuccessToast: jest.fn(),
}));

const mockGetSharedUserList = getSharedUserList as jest.Mock;
const mockCreateInviteLink = createInviteLink as jest.Mock;
const mockUnShareList = unShareList as jest.Mock;
const mockShowErrorToast = showErrorToast as jest.Mock;
const mockShowSuccessToast = showSuccessToast as jest.Mock;

const exampleSharedUsers: SharedUser[] = [
    { id: 1, name: "Alice", email: "alice@example.com" },
    { id: 2, name: "Bob", email: "bob@example.com" },
]

const setIsOpen = jest.fn()

describe("ShareListModal", () => {
    beforeEach(() => {
        jest.resetAllMocks()
    })

    it("displays the shared users returned by getSharedUserList", async () => {
        mockGetSharedUserList.mockResolvedValue({
            success: true,
            data: { listId: 1, sharedUsers: exampleSharedUsers },
        } as ActionResult<SharedUserList>)

        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)

        await waitFor(() => expect(mockGetSharedUserList).toHaveBeenCalledWith(1))
        expect(await screen.findByText("Alice")).toBeInTheDocument()
        expect(screen.getByText("alice@example.com")).toBeInTheDocument()
        expect(screen.getByText("Bob")).toBeInTheDocument()
        expect(screen.getByText("bob@example.com")).toBeInTheDocument()
        expect(screen.queryByText("No participants yet.")).not.toBeInTheDocument()
    })

    it("shows a 'no participants' message when the shared user list is empty", async () => {
        mockGetSharedUserList.mockResolvedValue({
            success: true,
            data: { listId: 1, sharedUsers: [] },
        } as ActionResult<SharedUserList>)

        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)

        expect(await screen.findByText("No participants yet.")).toBeInTheDocument()
    })

    const renderWithoutParticipants = async () => {
        mockGetSharedUserList.mockResolvedValue({ success: true, data: { listId: 1, sharedUsers: [] } })
        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)
        await screen.findByText("No participants yet.")
    }

    const linkFor = (token: string) => `${window.location.origin}/join/${token}`

    it("creates an invite link and copies it", async () => {
        const user = userEvent.setup()
        mockCreateInviteLink.mockResolvedValue({ success: true, data: { token: "abc" } })
        await renderWithoutParticipants()

        await user.click(screen.getByRole("button", { name: /Create invite link/i }))
        expect(mockCreateInviteLink).toHaveBeenCalledWith(1)
        expect(await screen.findByLabelText("invite link")).toHaveValue(linkFor("abc"))
        await user.click(screen.getByRole("button", { name: /Copy link/i }))

        expect(await navigator.clipboard.readText()).toBe(linkFor("abc"))
        expect(mockShowSuccessToast).toHaveBeenCalledWith("Link copied.")
    })

    it("sends the invite link with the share menu of the device", async () => {
        const user = userEvent.setup()
        const share = jest.fn().mockResolvedValue(undefined)
        Object.defineProperty(navigator, "share", { value: share, configurable: true })
        mockCreateInviteLink.mockResolvedValue({ success: true, data: { token: "abc" } })
        await renderWithoutParticipants()

        await user.click(screen.getByRole("button", { name: /Create invite link/i }))
        await user.click(await screen.findByRole("button", { name: /Send link/i }))

        expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: linkFor("abc") }))
        Reflect.deleteProperty(navigator, "share")
    })

    it("shows an error toast when no invite link can be created", async () => {
        const user = userEvent.setup()
        mockCreateInviteLink.mockResolvedValue({ success: false, message: "post failed." })
        await renderWithoutParticipants()

        await user.click(screen.getByRole("button", { name: /Create invite link/i }))

        await waitFor(() => expect(mockShowErrorToast).toHaveBeenCalledWith("post failed."))
        expect(screen.queryByLabelText("invite link")).not.toBeInTheDocument()
    })

    it("hides the invite link after removing a participant, because it stops working", async () => {
        const user = userEvent.setup()
        mockGetSharedUserList.mockResolvedValue({ success: true, data: { listId: 1, sharedUsers: exampleSharedUsers } })
        mockUnShareList.mockResolvedValue({ success: true, data: undefined })
        mockCreateInviteLink.mockResolvedValue({ success: true, data: { token: "abc" } })
        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)
        await screen.findByText("Alice")
        await user.click(screen.getByRole("button", { name: /Create invite link/i }))
        await screen.findByLabelText("invite link")

        await user.click(screen.getByRole("button", { name: "remove alice@example.com button" }))
        await user.click(screen.getByRole("button", { name: /confirm remove button/ }))

        await waitFor(() => expect(screen.queryByLabelText("invite link")).not.toBeInTheDocument())
    })

    it("removes a participant after confirming in the popover", async () => {
        const user = userEvent.setup()
        mockGetSharedUserList
            .mockResolvedValueOnce({ success: true, data: { listId: 1, sharedUsers: exampleSharedUsers } } as ActionResult<SharedUserList>)
            .mockResolvedValueOnce({ success: true, data: { listId: 1, sharedUsers: [exampleSharedUsers[1]] } } as ActionResult<SharedUserList>)
        mockUnShareList.mockResolvedValue({ success: true, data: undefined } as ActionResult<void>)

        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)
        await screen.findByText("Alice")

        await user.click(screen.getByRole("button", { name: "remove alice@example.com button" }))
        expect(await screen.findByText("Remove participant?")).toBeInTheDocument()
        expect(mockUnShareList).not.toHaveBeenCalled()

        await user.click(screen.getByRole("button", { name: /confirm remove button/ }))

        await waitFor(() => expect(mockUnShareList).toHaveBeenCalledWith({ listId: 1, sharedUserId: 1 }))
        await waitFor(() => expect(mockGetSharedUserList).toHaveBeenCalledTimes(2))
        await waitFor(() => expect(screen.queryByText("Alice")).not.toBeInTheDocument())
    })

    it("does not remove a participant when the confirmation popover is cancelled", async () => {
        const user = userEvent.setup()
        mockGetSharedUserList.mockResolvedValue({
            success: true,
            data: { listId: 1, sharedUsers: exampleSharedUsers },
        } as ActionResult<SharedUserList>)

        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)
        await screen.findByText("Alice")

        await user.click(screen.getByRole("button", { name: "remove alice@example.com button" }))
        await screen.findByText("Remove participant?")

        await user.click(screen.getByRole("button", { name: /cancel remove button/ }))

        expect(mockUnShareList).not.toHaveBeenCalled()
        expect(screen.getByText("Alice")).toBeInTheDocument()
    })

    it("shows an error toast when removing a participant fails", async () => {
        const user = userEvent.setup()
        mockGetSharedUserList.mockResolvedValue({
            success: true,
            data: { listId: 1, sharedUsers: exampleSharedUsers },
        } as ActionResult<SharedUserList>)
        mockUnShareList.mockResolvedValue({ success: false, message: "Removal failed." } as ActionResult<void>)

        render(<ShareListModal listId={1} listName="Groceries" isOpen setIsOpen={setIsOpen} />)
        await screen.findByText("Alice")

        await user.click(screen.getByRole("button", { name: "remove alice@example.com button" }))
        await user.click(screen.getByRole("button", { name: /confirm remove button/ }))

        await waitFor(() => expect(mockShowErrorToast).toHaveBeenCalledWith("Removal failed."))
        expect(mockGetSharedUserList).toHaveBeenCalledTimes(1)
        expect(screen.getByText("Alice")).toBeInTheDocument()
    })
})
