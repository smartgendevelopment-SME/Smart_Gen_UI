import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SmartGen - Smart. Connected. Reliable.",
  description: "SmartGen is a complete service, repair, inventory, and sales management platform for modern multi-branch repair shops.",
  icons: {
    icon: "/SmartGen Teal Techburst Logo.png",
    shortcut: "/SmartGen Teal Techburst Logo.png",
    apple: "/SmartGen Teal Techburst Logo.png",
  },
};

import { StoreProvider } from "@/components/providers/store-provider";
import { AuthLoader } from "@/components/auth/auth-loader";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/components/providers/i18n-provider";

import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <StoreProvider>
          <AuthLoader>
            <I18nProvider>
              <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                {children}
                <Toaster richColors position="top-right" />
              </ThemeProvider>
            </I18nProvider>
          </AuthLoader>
        </StoreProvider>
      </body>
    </html>
  );
}
