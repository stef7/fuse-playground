import "./globals.css";

import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";

const schib = Schibsted_Grotesk({ preload: true, subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Fuse.js playground",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={schib.className}>
      <body>{children}</body>
    </html>
  );
}
