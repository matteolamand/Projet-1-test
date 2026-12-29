import type { Metadata } from "next";
import { Lexend, Manrope, Space_Grotesk, Great_Vibes, Outfit, Oswald, Kanit } from "next/font/google";
import "./globals.css";
import RetourTactile from "@/components/RetourTactile";

const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin"], weight: "400" });
// Carte joueur (prompt Matteo) : Outfit nom/poste, Oswald numéro.
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["500", "700", "800"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"], weight: ["600"] });
// Cadre carte joueur final (SVG Matteo) : Kanit italique 600.
const kanit = Kanit({ variable: "--font-kanit", subsets: ["latin", "latin-ext"], weight: ["600"], style: ["italic"] });

export const metadata: Metadata = {
  title: "CardCollector — Collect. Analyse. Domine.",
  description:
    "Jeu de collection de cartes de football : complète tes albums par compétition, joue aux mini-jeux, gagne des Coins et grimpe au classement.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${lexend.variable} ${manrope.variable} ${spaceGrotesk.variable} ${greatVibes.variable} ${outfit.variable} ${oswald.variable} ${kanit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <RetourTactile />
        {children}
      </body>
    </html>
  );
}
