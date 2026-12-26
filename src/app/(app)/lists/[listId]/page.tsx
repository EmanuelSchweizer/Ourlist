import { ListView } from "@/features/shoppingLists/components/ListView";

interface Props {
    params: Promise<{ listId: string }>
}

export default async function ListPage({ params }: Props) {
    const { listId } = await params

    return <ListView listId={Number(listId)} />
}
