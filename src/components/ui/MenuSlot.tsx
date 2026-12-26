"use client";

import { createContext, ReactNode, useContext } from "react";

// Lets pages with their own header show the app menu without importing from layout.
const MenuContext = createContext<ReactNode>(null);

export const MenuSlotProvider = ({ menu, children }: { menu: ReactNode; children: ReactNode }) => (
  <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>
);

export const MenuSlot = () => useContext(MenuContext);
