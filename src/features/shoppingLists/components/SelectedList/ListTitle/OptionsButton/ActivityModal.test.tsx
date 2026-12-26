import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { ShoppingList } from '@/types';
import { ActivityModal } from './ActivityModal';

jest.mock("next-auth/react");

const mockUseSession = useSession as jest.Mock;

const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000)

const list: ShoppingList = {
    id: 1,
    name: "MyExampleList",
    createdAt: twoHoursAgo,
    updatedAt: twoHoursAgo,
    ownerId: 1,
    ownerName: "TestUser",
    ownerEmail: "example@email.com",
    items: [{
        id: 1,
        name: "Coffee",
        bought: true,
        createdAt: twoHoursAgo,
        updatedAt: twoHoursAgo,
        listId: 1,
        createdByUser: { id: 1, name: "TestUser" },
        boughtByUser: { id: 2, name: "OtherUser" },
        boughtAt: twoHoursAgo,
    }],
}

describe("ActivityModal", () => {
    it("still shows items that are no longer visible in the list", () => {
        mockUseSession.mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
        render(<ActivityModal list={list} isOpen setIsOpen={jest.fn()} />)

        const entries = screen.getAllByRole("listitem").map((entry) => entry.textContent)
        expect(entries).toContainEqual(expect.stringMatching(/OtherUser bought 1 item.*Coffee/))
    })
})
