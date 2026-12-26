"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { LuShoppingBasket } from "react-icons/lu";
import { ConnectionStatus } from "@/features/shoppingLists/components/ConnectionStatus";
import { Avatar } from "@/components/ui/Avatar";
import { DesktopNav } from "./DesktopNav";
import { SideBarMenu } from "./SideBarMenu";

// A top bar on small screens. For signed in users it becomes a sidebar on large screens.
export const AppShell = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  const { data: session, status } = useSession();
  const isSignedIn = status === "authenticated";
  const userName = session?.user?.name?.trim() || "?";
  const pathname = usePathname();
  // These pages bring their own header on small screens.
  const hasOwnHeader = pathname?.startsWith("/lists/") || pathname === "/statistics";

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${isSignedIn ? "lg:flex-row" : ""}`}>
      <header
        className={`z-20 flex shrink-0 items-center justify-between gap-3 px-5 pt-5 pb-2 ${
          isSignedIn ? "lg:w-62 lg:flex-col lg:items-stretch lg:justify-start lg:gap-1.5 lg:border-r lg:border-border lg:bg-white lg:px-4 lg:py-[22px]" : ""
        } ${isSignedIn && hasOwnHeader ? "max-lg:hidden" : ""}`}
      >
        <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-[22px] font-extrabold text-ink lg:px-1.5 lg:pb-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
            <LuShoppingBasket className="size-[22px]" aria-hidden />
          </span>
          Ourlist
        </Link>
        {isSignedIn ? (
          <>
            <DesktopNav />
            <div className="flex items-center gap-2 lg:mt-auto lg:gap-2.5 lg:px-1.5 lg:pt-2">
              <Avatar name={userName} className="hidden size-10 shrink-0 text-[17px] lg:inline-flex" />
              <div className="flex min-w-0 flex-col lg:flex-1">
                <strong className="hidden truncate text-sm lg:block">{userName}</strong>
                <ConnectionStatus />
              </div>
              <SideBarMenu />
            </div>
          </>
        ) : (
          <Link href="/signIn" className="text-sm font-semibold text-primary hover:text-primary-hover underline">
            Sign in
          </Link>
        )}
      </header>
      <main className="min-h-0 min-w-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
};
