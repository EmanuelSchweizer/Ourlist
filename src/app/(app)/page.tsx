import { DefaultPageLayout } from "@/components/ui/DefaultPageLayout";
import { ShoppingLists } from "@/features/shoppingLists/components/ShoppingLists";

export default function Home() {
  return (
    <DefaultPageLayout className="w-full sm:grid sm:grid-cols-3 gap-4">
      <ShoppingLists />
    </DefaultPageLayout>
  );
}
