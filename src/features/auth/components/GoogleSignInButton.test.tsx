import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { GoogleSignInButton } from './GoogleSignInButton';

jest.mock('next-auth/react');
jest.mock("next/navigation");

const mockSignIn = signIn as jest.Mock;
const mockUseRouter = useRouter as jest.Mock;
const mockPush = jest.fn();
const mockRefresh = jest.fn();

describe("Google SignIn button", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockUseRouter.mockReturnValue({ push: mockPush, refresh: mockRefresh });
    });

    it("logs in with google", async () => {
        const user = userEvent.setup()
        mockSignIn.mockResolvedValue({ error: null, ok: true, status: 201, url: null })
        render(<GoogleSignInButton />)

        await user.click(screen.getByRole('button', { name: /Sign in with Google/i }))

        await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('google', { callbackUrl: '/' }))
        expect(mockPush).not.toHaveBeenCalled()
        expect(mockRefresh).not.toHaveBeenCalled()
    })

    it("returns to the invite link after signing in with google", async () => {
        const user = userEvent.setup()
        window.history.pushState({}, "", "/signIn?callbackUrl=%2Fjoin%2Fabc")
        render(<GoogleSignInButton />)

        await user.click(screen.getByRole('button', { name: /Sign in with Google/i }))

        expect(mockSignIn).toHaveBeenCalledWith('google', { callbackUrl: '/join/abc' })
        window.history.pushState({}, "", "/")
    })
})
