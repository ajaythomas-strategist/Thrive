import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "THRIVE by KVJ Analytics",
  description: "Manage Growth. Build Success. — Marketing, CRM, Sales & Business Development Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
