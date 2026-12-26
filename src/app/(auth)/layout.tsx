import { AppShell } from "@/components/layout/AppShell";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
