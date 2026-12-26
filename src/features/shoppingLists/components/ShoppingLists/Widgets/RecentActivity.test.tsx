import { render, screen } from '@testing-library/react';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import { ListItem, ShoppingList, UserSummary } from '@/types';
import { RecentActivity } from './RecentActivity';

jest.mock("next-auth/react");

const me = { id: 1, name: "Dana" }
const emanuel = { id: 2, name: "Emanuel" }
const mara = { id: 3, name: "Mara" }

const at = (day: number, hour: number) => new Date(2026, 11, day, hour)

const item = (id: number, name: string, createdByUser: UserSummary, createdAt: Date, boughtByUser: UserSummary | null = null, boughtAt: Date | null = null): ListItem => ({
    id,
    name,
    bought: boughtByUser !== null,
    createdAt,
    updatedAt: createdAt,
    listId: 1,
    createdByUser,
    boughtByUser,
    boughtAt,
})

const list = (id: number, items: ListItem[]): ShoppingList => ({
    id,
    name: `List ${id}`,
    createdAt: at(1, 0),
    updatedAt: at(1, 0),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items,
})

const entries = () => screen.getAllByRole("listitem").map((entry) => entry.textContent)

describe("RecentActivity", () => {
    beforeEach(() => {
        (useSession as jest.Mock).mockReturnValue({
            data: { user: { id: "1" }, expires: "999_999" } as Session,
            status: "authenticated",
        })
    })

    it("shows the newest events of all lists first", () => {
        render(<RecentActivity lists={[
            list(1, [item(1, "Skyr", me, at(20, 9))]),
            list(2, [item(2, "Cheese", mara, at(19, 9), emanuel, at(20, 18)), item(3, "Foil", mara, at(19, 10))]),
        ]} />)

        expect(screen.getByRole("heading", { name: "Recently" })).toBeInTheDocument()
        expect(entries()).toEqual([
            expect.stringMatching(/Emanuel bought 1 item.*Cheese/),
            expect.stringMatching(/You added 1 item.*Skyr/),
            expect.stringMatching(/Mara added 2 items.*Cheese, Foil/),
        ])
    })

    it("shows only the four newest events", () => {
        const items = [1, 2, 3, 4, 5].map((day) => item(day, `Item ${day}`, me, at(day, 9)))
        render(<RecentActivity lists={[list(1, items)]} />)

        expect(entries()).toHaveLength(4)
        expect(screen.queryByText("Item 1")).not.toBeInTheDocument()
    })

    it("says when nothing happened yet", () => {
        render(<RecentActivity lists={[]} />)

        expect(screen.getByText("No activity yet")).toBeInTheDocument()
    })
})
