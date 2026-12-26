import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

describe("Avatar", () => {
    it("shows the initial and names the person", () => {
        render(<Avatar name="Anna Berger" />)

        expect(screen.getByRole("img", { name: "Anna Berger" })).toHaveTextContent("A")
    })

    it("shows the name as soon as the pointer is over it", () => {
        render(<Avatar name="Anna Berger" />)

        const avatar = screen.getByRole("img", { name: "Anna Berger" })
        expect(avatar).toHaveAttribute("data-name", "Anna Berger")
        expect(avatar).toHaveClass("after:content-[attr(data-name)]", "after:hidden", "hover:after:block")
        // The slow tooltip of the browser would show up on top of it.
        expect(avatar).not.toHaveAttribute("title")
    })
})
