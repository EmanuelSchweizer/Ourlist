import { Button as HeroUIButton, ButtonProps } from "@heroui/react"
import { twMerge } from "tailwind-merge";

type Intent = "primary" | "secondary"| "danger" | "light"

const BUTTON_STYLES: Record<Intent, string> = {
  primary: "bg-primary hover:bg-primary-hover text-white font-semibold",
  secondary: "border hover:bg-primary-soft border-border bg-white text-primary",
  danger: "bg-danger/10 hover:bg-danger/20 text-danger font-semibold border border-danger/20",
  light: "bg-transparent hover:bg-primary-soft text-primary"
} as const;

interface Props extends ButtonProps {
  intent?: Intent;
}

export const Button = ({ intent = "primary", className, ...rest }: Props) => {

  return (
    <HeroUIButton
      {...rest}
      className={twMerge("min-h-11 rounded-[14px]", BUTTON_STYLES[intent], className as string | undefined)} />
  )
}