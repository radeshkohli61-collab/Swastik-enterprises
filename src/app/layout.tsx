import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Swastik Enterprises | Event Planning, Tent & Decor Experts",
  description:
    "Plan • Decor • Celebrate — GST Registered Event & Tent Contractor in Sunderbani, J&K.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased bg-stone-50 text-stone-900 overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
