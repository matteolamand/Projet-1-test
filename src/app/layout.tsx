import type { Metadata } from "next";
import { Lexend, Manrope, Space_Grotesk, Great_Vibes } from "next/font/google";
import "./globals.css";

const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "CardCollector — Collect. Analyse. Domine.",
  description:
    "Jeu de collection de cartes de football : complète tes albums par compétition, joue aux mini-jeux, gagne des Coins et grimpe au classement.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${lexend.variable} ${manrope.variable} ${spaceGrotesk.variable} ${greatVibes.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
