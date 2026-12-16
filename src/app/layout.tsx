import type { Metadata } from "next";
import "./globals.css";
import { AppStoreProvider } from "@/context/AppStoreContext";

export const metadata: Metadata = {
  title: "Zoho Books — NEXSYS PROCESS SYSTEMS | Field Extra Work & Billing Suite",
  description:
    "Static Zoho Books-inspired ERP & Accounting suite with Field Extra Work Change Requests, Customer Acceptance, and Finance Invoicing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#f4f6f9] text-slate-800 antialiased">
        <AppStoreProvider>{children}</AppStoreProvider>
      </body>
    </html>
  );
}
