import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { ShoppingList } from '@/types';
import { FeaturedListCard } from './FeaturedListCard';
import { ListCard } from './ListCard';

const LONG_NAME = "Wochenendeinkauf für Oma"

const list = (name: string): ShoppingList => ({
    id: 7,
    name,
    createdAt: new Date(),
    updatedAt: new Date(),
    ownerId: 1,
    ownerName: "Dana",
    ownerEmail: "dana@example.com",
    items: [],
})

describe.each([
    ["FeaturedListCard", FeaturedListCard, "text-[38px]", "text-[24px]", "lg:text-[38px]"],
    ["ListCard", ListCard, "text-[19px]", "text-base", "lg:text-[19px]"],
])("%s list name", (_, Card, fullSize, smallSize, desktopSize) => {
    it("keeps the full size for a short name", () => {
        render(<Card list={list("Food")} now={new Date()} />)

        expect(screen.getByText("Food")).toHaveClass(fullSize, desktopSize)
    })

    it("shrinks a long name on phones instead of cutting it off", () => {
        render(<Card list={list(LONG_NAME)} now={new Date()} />)

        expect(screen.getByText(LONG_NAME)).toHaveClass(smallSize, desktopSize, "wrap-anywhere")
        expect(screen.getByText(LONG_NAME)).not.toHaveClass("truncate")
    })
})
