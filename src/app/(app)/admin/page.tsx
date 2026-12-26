"use server";

import { DefaultPageLayout } from "@/components/ui/DefaultPageLayout";
import { UserTable } from "@/features/admin/components/UserTable";
import { authFetch } from "@/lib/server/api-client";
import { User } from "@/types";

export default async function AdminPage() {
    const users = await authFetch<User[]>("/User/allUsers", { method: "GET" });

    return (<DefaultPageLayout className="flex flex-col gap-3">
        <h1 className="shrink-0 text-[28px] font-extrabold text-ink lg:text-[34px]">Admin Panel</h1>
        <UserTable users={users} />
    </DefaultPageLayout>)
}
