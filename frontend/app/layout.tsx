import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { EnvironmentProvider } from "@/hooks/use-environment";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Vesperyn", template: "%s · Vesperyn" },
  description: "Observe. Investigate. Understand. Resolve. Incident intelligence, running on simulated data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body>
        <EnvironmentProvider>
          <AppShell>{children}</AppShell>
        </EnvironmentProvider>
      </body>
    </html>
  );
}
