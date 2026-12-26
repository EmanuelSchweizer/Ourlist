/**
 * @jest-environment node
 */
import { deleteAccount } from "@/features/auth/actions/deleteAccount";
import { authFetch } from "@/lib/server/api-client";
import { ApiError } from "@/lib/errors";

jest.mock("@/lib/server/api-client", () => ({
    authFetch: jest.fn(),
}));

const mockAuthFetch = authFetch as jest.Mock;

describe("deleteAccount", () => {
    beforeEach(() => {
        jest.resetAllMocks();
        jest.spyOn(console, "error").mockImplementation(() => {});
    });

    it("deletes the signed in user in the backend", async () => {
        mockAuthFetch.mockResolvedValue(undefined);

        await expect(deleteAccount()).resolves.toEqual({ success: true, data: undefined });

        expect(mockAuthFetch).toHaveBeenCalledWith("/User/me", { method: "DELETE" });
    });

    it("returns the message of the backend when it refuses", async () => {
        mockAuthFetch.mockRejectedValue(new ApiError(400, JSON.stringify({ message: "Admin accounts can't be deleted" })));

        await expect(deleteAccount()).resolves.toEqual({ success: false, message: "Admin accounts can't be deleted" });
    });
});
