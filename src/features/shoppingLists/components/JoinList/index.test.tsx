import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { redirect } from 'next/navigation';
import { joinList } from '@/features/shoppingLists/actions';
import { JoinList } from '.';

jest.mock('next/navigation');
jest.mock("@/features/shoppingLists/actions", () => ({
    joinList: jest.fn(),
}));

const mockJoinList = joinList as jest.Mock;
const mockRedirect = redirect as unknown as jest.Mock;

describe("JoinList", () => {
    beforeEach(() => {
        jest.resetAllMocks()
    })

    it("joins the list of the link and opens it", async () => {
        mockJoinList.mockResolvedValue({ success: true, data: { listId: 5 } })

        await JoinList({ token: "abc" })

        expect(mockJoinList).toHaveBeenCalledWith("abc")
        expect(mockRedirect).toHaveBeenCalledWith("/lists/5")
    })

    it("explains why the list could not be joined", async () => {
        mockJoinList.mockResolvedValue({ success: false, message: "Invite link is invalid or expired" })

        render(await JoinList({ token: "old" }))

        expect(screen.getByText("Invite link is invalid or expired")).toBeInTheDocument()
        expect(screen.getByRole("link", { name: /Go to your lists/i })).toHaveAttribute("href", "/")
        expect(mockRedirect).not.toHaveBeenCalled()
    })
})
