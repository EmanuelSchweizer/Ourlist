"use client";

import { FaCircle } from "react-icons/fa6";
import { useShoppingListsStore } from "../store";

// A pill in the top bar, plain text in the sidebar on large screens.
export const ConnectionStatus = () => {
  const isConnected = useShoppingListsStore((state) => state.isConnected);

  return (
    <div
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium lg:gap-0 lg:border-0 lg:bg-transparent lg:p-0 lg:text-[13px] lg:font-normal lg:text-muted ${
        isConnected
          ? "border-success/20 bg-success/10 text-success"
          : "border-border bg-white text-muted"
      }`}
    >
      <FaCircle aria-hidden className={`w-2 h-2 lg:hidden ${isConnected ? "text-success animate-pulse" : "text-control-border"}`} />
      <span>{isConnected ? "Live" : "Offline"}</span>
      {isConnected && <span className="hidden whitespace-pre lg:inline"> · synced</span>}
    </div>
  );
};
