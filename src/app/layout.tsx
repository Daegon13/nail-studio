import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar, Footer } from "@/components/Shell";
import { ThemeClient } from "@/components/ThemeClient";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Atelier Rosé Nails — Demo",
  description:
    "Demo de studio de uñas (agenda, upsell, no-show guard) con Next.js App Router + Tailwind + TypeScript."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen font-sans">
        <ThemeClient />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
