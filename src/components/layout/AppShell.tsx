"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ConnectionStatus } from "@/features/shoppingLists/components/ConnectionStatus";
import { Avatar } from "@/components/ui/Avatar";
import { MenuSlotProvider } from "@/components/ui/MenuSlot";
import { Brand } from "./Brand";
import { MainNav } from "./MainNav";
import { ProfileMenu } from "./ProfileMenu";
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
        <div className="flex items-center gap-2">
          {isSignedIn && <SideBarMenu />}
          <Brand className="lg:px-1.5 lg:pb-3" />
        </div>
        {isSignedIn ? (
          <>
            <MainNav className="max-lg:hidden" />
            <div className="flex items-center gap-2 lg:mt-auto lg:gap-2.5 lg:px-1.5 lg:pt-2">
              <Avatar name={userName} className="hidden size-10 shrink-0 text-[17px] lg:inline-flex" />
              <div className="flex min-w-0 flex-col lg:flex-1">
                <strong className="hidden truncate text-sm lg:block">{userName}</strong>
                <ConnectionStatus />
              </div>
              <ProfileMenu />
            </div>
          </>
        ) : pathname !== "/signIn" && (
          <Link href="/signIn" className="text-sm font-semibold text-primary hover:text-primary-hover underline">
            Sign in
          </Link>
        )}
      </header>
      <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <MenuSlotProvider menu={isSignedIn ? <SideBarMenu /> : null}>{children}</MenuSlotProvider>
      </main>
    </div>
  );
};
