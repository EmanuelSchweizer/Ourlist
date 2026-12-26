import { Button as HeroUIButton, ButtonProps } from "@heroui/react"
import { twMerge } from "tailwind-merge";

type Intent = "primary" | "secondary"| "danger" | "light"

const BUTTON_STYLES: Record<Intent, string> = {
  primary: "bg-primary hover:bg-primary-hover text-white font-semibold",
  secondary: "border hover:bg-primary-soft border-border bg-white text-primary",
  danger: "bg-red-50 hover:bg-red-100 text-red-600 font-semibold border border-red-100",
  light: "bg-transparent hover:bg-primary-soft text-primary"
} as const;

interface Props extends ButtonProps {
  intent?: Intent;
}

export const Button = ({ intent = "primary", className, ...rest }: Props) => {

  return (
    <HeroUIButton
      {...rest}
      className={twMerge(BUTTON_STYLES[intent], className as string | undefined)} />
  )
}