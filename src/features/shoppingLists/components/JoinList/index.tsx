import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { AUTH_ERROR_CLASSES, AUTH_LINK_CLASSES } from "@/features/auth/components/authStyles";
import { joinList } from "@/features/shoppingLists/actions";

export async function JoinList({ token }: { token: string }) {
    const result = await joinList(token);
    if (result.success) return redirect(`/lists/${result.data.listId}`);

    return (
        <AuthCard title="Join list">
            <p className={AUTH_ERROR_CLASSES}>{result.message}</p>
            <Link href="/" className={AUTH_LINK_CLASSES}>Go to your lists</Link>
        </AuthCard>
    );
}
