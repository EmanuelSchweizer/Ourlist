import Link from "next/link";
import { LuShoppingBasket } from "react-icons/lu";
import { twMerge } from "tailwind-merge";

export const Brand = ({ className }: { className?: string }) => (
  <Link href="/" className={twMerge("flex min-h-11 items-center gap-2.5 font-display text-[22px] font-extrabold text-ink", className)}>
    <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
      <LuShoppingBasket className="size-[22px]" aria-hidden />
    </span>
    Ourlist
  </Link>
);
