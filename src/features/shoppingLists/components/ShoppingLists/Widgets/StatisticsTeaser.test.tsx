import { render, screen } from '@testing-library/react';
import { ListItem, ShoppingList } from '@/types';
import { StatisticsTeaser } from './StatisticsTeaser';

// A Saturday, so the current week started on Monday the 21st.
const now = new Date("2026-12-26T12:00:00")

const item = (id: number, boughtAt: string | null): ListItem => ({
    id,
    name: `Item ${id}`,
    bought: boughtAt !== null,
    createdAt: new Date("2026-12-01T10:00:00"),
    updatedAt: new Date("2026-12-01T10:00:00"),
    listId: 1,
    createdByUser: { id: 1, name: "Dana" },
    boughtByUser: boughtAt ? { id: 1, name: "Dana" } : null,
    boughtAt: boughtAt as unknown as Date | null,
})

const lists = (items: ListItem[]): ShoppingList[] => [{
    id: 1,
    name: "Food",
    createdAt: new Date("2026-12-01T10:00:00"),
    updatedAt: new Date("2026-12-01T10:00:00"),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items,
}]

describe("StatisticsTeaser", () => {
    it("counts the purchases since Monday and links to the statistics", () => {
        const items = [
            item(1, "2026-12-21T00:00:00"),
            item(2, "2026-12-26T09:00:00"),
            item(3, "2026-12-20T23:59:00"),
            item(4, null),
        ]
        render(<StatisticsTeaser lists={lists(items)} now={now} />)

        const link = screen.getByRole("link", { name: /Statistics/ })
        expect(link).toHaveAttribute("href", "/statistics")
        expect(link).toHaveTextContent("2 items bought this week")
    })

    it("uses the singular for one purchase", () => {
        render(<StatisticsTeaser lists={lists([item(1, "2026-12-22T10:00:00")])} now={now} />)

        expect(screen.getByRole("link")).toHaveTextContent("1 item bought this week")
    })
})
