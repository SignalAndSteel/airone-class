import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["300", "400", "500", "600"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500"] });

export const metadata: Metadata = {
  title: { default: "Aironé Ops", template: "%s · Aironé Ops" },
  robots: { index: false, follow: false },
};

/**
 * Draft looks (see globals.css): open any page with ?look=a, ?look=b or ?look=c to switch.
 * The choice is remembered in this browser. Runs before paint so there is no flash.
 * Once a look is chosen, delete the other two from globals.css and drop this script.
 */
const LOOK_SCRIPT = `try{var l=new URLSearchParams(location.search).get("look");if(l&&/^[abc]$/.test(l))localStorage.setItem("airone-admin-look",l);document.documentElement.dataset.look=localStorage.getItem("airone-admin-look")||"b"}catch(e){document.documentElement.dataset.look="b"}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`} data-look="b" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
