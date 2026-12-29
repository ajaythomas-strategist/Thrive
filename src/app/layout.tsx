import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThriveProvider } from "@/lib/data/store";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thrive — Analytics Training, Projects & Marketing OS",
  description:
    "Unified Project & Task Management, College & Corporate Training Tracker, Course Cohorts, Analytics Client Projects, and Social Media Marketing OS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="font-sans min-h-full text-[#1E2C27] antialiased selection:bg-[#E9F3EA] selection:text-[#174C3C]">
        <div className="ambient-canvas" aria-hidden="true" />
        <ThriveProvider>
          <AppShell>{children}</AppShell>
        </ThriveProvider>
      </body>
    </html>
  );
}
