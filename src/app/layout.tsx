import type { Metadata } from "next";
import "./globals.css";
import { GlobalShopDock } from "@/components/GlobalShopDock";

export const metadata: Metadata = {
  title: "EaziBook — Visual Service Builder, Appointments & Walk-In Queue",
  description: "EaziBusiness Ecosystem • Smart Salon, Clinic & Service Booking",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#E3EBF0] text-[#0B5374] antialiased">{children}
        <GlobalShopDock /></body>
    </html>
  );
}
