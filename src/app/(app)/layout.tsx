"use client";

import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SocketConnection } from "@/features/shoppingLists/SocketConnection";
import { useShoppingListsStore } from "@/features/shoppingLists/store";

// Stays mounted while switching pages, so the lists are loaded once and SignalR stays connected.
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const fetchShoppingLists = useShoppingListsStore((state) => state.fetchShoppingLists);

  useEffect(() => {
    fetchShoppingLists();
  }, [fetchShoppingLists]);

  return (
    <AppShell>
      <SocketConnection />
      {children}
    </AppShell>
  );
}
