import { Archivo_Narrow, Cormorant_Garamond, Courier_Prime, Inter } from "next/font/google";

/** Brand serif, kept for the shared auth form's display classes. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

/** Body text. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

/** Condensed grotesque for the uppercase nav, titles and labels. */
const archivoNarrow = Archivo_Narrow({
  variable: "--font-archivo-narrow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Typewriter face for notes, taglines and the printed labels. */
const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  subsets: ["latin"],
  weight: ["400", "700"],
});

/**
 * Class names that define every font variable. Drawers and toasts portal to <body>, outside the
 * store layout, so they need these classes too.
 */
export const fontVars = `${cormorant.variable} ${inter.variable} ${archivoNarrow.variable} ${courierPrime.variable}`;
