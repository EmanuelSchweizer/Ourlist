import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { ViewportScrollReset } from "@/components/layout/ViewportScrollReset";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ourlist",
  description: "Manage your shopping list efficiently.",
  icons: {
    icon: "/favicon.ico?v=2",
    shortcut: "/favicon.ico?v=2",
  },
};

// Every page depends on the auth cookie (middleware redirects), so nothing may be
// prerendered: static pages get `s-maxage=31536000`, and Amplify's CloudFront would
// then serve the cached page without ever running the middleware.
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} h-full overflow-hidden antialiased`}
    >
      <body className="h-[var(--app-height,100dvh)] flex flex-col overflow-hidden">
        <Providers>
          <ViewportScrollReset />
          {children}
        </Providers>
      </body>
    </html>
  );
}
