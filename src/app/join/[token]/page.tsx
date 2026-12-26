import { JoinList } from "@/features/shoppingLists/components/JoinList";

export default async function JoinPage({ params }: Readonly<{ params: Promise<{ token: string }> }>) {
    const { token } = await params;

    return <JoinList token={token} />;
}
