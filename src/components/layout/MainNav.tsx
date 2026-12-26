import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { FaPlus } from "react-icons/fa6";
import { IoHomeOutline, IoShieldCheckmarkOutline, IoStatsChartOutline } from "react-icons/io5";
import { twMerge } from "tailwind-merge";
import { useNow } from "@/features/shoppingLists/hooks/useNow";
import { AddNewListButton } from "@/features/shoppingLists/components/ShoppingLists/AddNewListButton";
import { ListTile } from "@/features/shoppingLists/components/ShoppingLists/ListCards/ListTile";
import { sortByLastChange, summarizeList } from "@/features/shoppingLists/lib/listSummary";
import { useShoppingListsStore } from "@/features/shoppingLists/store";

const PAGES = [
  { href: "/", title: "Home", Icon: IoHomeOutline },
  { href: "/statistics", title: "Statistics", Icon: IoStatsChartOutline },
];

const ADMIN_PAGE = { href: "/admin", title: "Admin Panel", Icon: IoShieldCheckmarkOutline };

const LINK_CLASSES = "flex h-11 shrink-0 items-center gap-3 rounded-[14px] text-[15px] hover:bg-primary-soft";

interface Props {
  className?: string;
  onNavigate?: () => void;
}

export const MainNav = ({ className, onNavigate }: Props) => {
  const { data: session } = useSession();
  const pages = session?.user?.isAdmin ? [...PAGES, ADMIN_PAGE] : PAGES;
  const pathname = usePathname();
  const lists = useShoppingListsStore((state) => state.shoppingLists);
  const now = useNow();

  return (
    <nav aria-label="Main" className={twMerge("flex min-h-0 flex-col gap-1.5 overflow-y-auto", className)}>
      {pages.map(({ href, title, Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={pathname === href ? "page" : undefined}
          className={`${LINK_CLASSES} px-3.5 font-semibold ${pathname === href ? "bg-primary-soft text-primary" : "text-ink"}`}
        >
          <Icon className="size-5" aria-hidden />
          {title}
        </Link>
      ))}
      <span className="px-2.5 pt-5 pb-1.5 text-[13px] font-bold text-muted">My lists</span>
      {sortByLastChange(lists).map((list) => {
        const href = `/lists/${list.id}`;
        return (
          <Link
            key={list.id}
            href={href}
            onClick={onNavigate}
            aria-current={pathname === href ? "page" : undefined}
            className={`${LINK_CLASSES} px-2.5 text-ink ${pathname === href ? "bg-primary-soft" : ""}`}
          >
            <ListTile list={list} className="size-7 rounded-[9px] text-[13px]" />
            <span className="min-w-0 flex-1 truncate">{list.name}</span>
            <span className="text-[13px] text-muted">{summarizeList(list, now).openCount}</span>
          </Link>
        );
      })}
      <AddNewListButton className="h-11 w-full shrink-0 justify-start gap-3 rounded-[14px] border border-dashed border-control-border bg-transparent px-3.5 text-[15px] font-semibold text-ink hover:bg-primary-soft">
        <FaPlus className="size-4" aria-hidden />
        New list
      </AddNewListButton>
    </nav>
  );
};
