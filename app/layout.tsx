import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDT Partners — Independent Design Concept",
  description: "An independent homepage modernization concept for PDT Partners.",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/icon.png?v=pdt", type: "image/png", sizes: "32x33" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x97" },
    ],
  },
};

export const viewport: Viewport = { themeColor: "#f6f7f8", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
