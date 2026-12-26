"use server";

import { createAction } from "@/lib/server/action";
import { authFetch } from "@/lib/server/api-client";

export const deleteAccount = createAction<void, void>(
    () => authFetch("/User/me", { method: "DELETE" }),
    "account deletion failed.",
);
