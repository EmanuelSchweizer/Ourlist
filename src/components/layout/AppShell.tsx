"use client";

import { FaBasketShopping } from "react-icons/fa6";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ConnectionStatus } from "@/features/shoppingLists/components/ConnectionStatus";
import { SideBarMenu } from "./SideBarMenu";

export const AppShell = ({ children }: Readonly<{ children: React.ReactNode }>) => {
  const { status } = useSession();

  return (
    <>
      <header className="sticky inset-x-0 top-0 z-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex min-h-11 items-center gap-2.5 font-display text-[22px] font-extrabold text-ink">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
                <FaBasketShopping className="size-5" aria-hidden />
              </span>
              Ourlist
            </Link>
            {status === "authenticated" ? (
              <div className="flex items-center gap-3">
                <ConnectionStatus />
                <SideBarMenu />
              </div>
            ) : (
              <Link href="/signIn" className="text-sm font-semibold text-primary hover:text-primary-hover underline">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 min-h-0 overflow-hidden">{children}</main>
    </>
  );
};
