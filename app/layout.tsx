import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteNav } from "./components/site-nav";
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
      <body>
        <a className="skip" href="#main">Skip to content</a>

        <header className="masthead">
          <div className="wrap">
            <div className="brand-lockup">
              <a className="wordmark" href="/">PDT Partners</a>
              <p className="brand-caption">
                <span>Independent concept by Drew</span>
                <a href="https://pdtpartners.com/">Official site</a>
              </p>
            </div>
            <SiteNav />
          </div>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-layout">
            <div className="footer-about">
              <a className="wordmark" href="/">PDT Partners</a>
              <p className="credit">Independent design concept by Drew. Illustrative photography.</p>
            </div>
            <nav className="footer-links" aria-label="Official PDT resources">
              <a href="https://pdtpartners.com/puzzle-answers">Puzzle Answers</a>
              <a href="https://pdtpartners.com/legal-notices">Privacy &amp; Legal Notices</a>
              <a href="https://pdtpartners.com/fraud-and-impersonations-warning">Fraud and Impersonation Warning</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
