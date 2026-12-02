import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aironé",
  description: "Fragrance refills and the diffusion systems that carry them.",
  // Pre-launch: keep search engines out until the storefront is live.
  robots: { index: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
