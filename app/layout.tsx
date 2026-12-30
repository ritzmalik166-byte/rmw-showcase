import type { Metadata } from "next";
import { Azeret_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/features/landing/components/SiteHeader";
import { WhatsAppButton } from "@/features/landing/components/WhatsAppButton";
import { PageTransitions } from "@/features/landing/motion/PageTransitions";
import { SmoothScroll } from "@/features/landing/motion/SmoothScroll";
import "./globals.css";

const switzer = localFont({
  variable: "--font-switzer",
  src: [
    { path: "./fonts/Switzer-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Switzer-Medium.woff2", weight: "500", style: "normal" },
  ],
});

const azeret = Azeret_Mono({
  variable: "--font-azeret",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RMW Showcase",
  description: "Selected brand, campaign, film and digital projects by RMW.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${switzer.variable} ${azeret.variable}`}>
      <body className="font-grotesk">
        <PageTransitions />
        <SmoothScroll />
        <SiteHeader />
        <main>{children}</main>
        <WhatsAppButton />
      </body>
    </html>
  );
}
