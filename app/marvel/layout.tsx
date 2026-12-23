import type { Metadata } from "next";
import { Anton, Bangers, Comic_Neue, Space_Grotesk } from "next/font/google";
import "./marvel.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marvel-logo",
});

const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-comic-display",
});

const comicNeue = Comic_Neue({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-comic-body",
});

const spaceGrotesk = Space_Grotesk({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cinema-ui",
});

export const metadata: Metadata = {
  title: "INDIKA · Marvel Universe",
  description:
    "An over-the-top Marvel-inspired interactive experience by Indika Wijesundera — Avengers Endgame intro, holographic trading card pack opening, 3D Three.js Origins comic book, and the Thanos Snap.",
  openGraph: {
    title: "INDIKA · Marvel Universe",
    description:
      "Flip through comic panels, rip open collector trading cards, read the 3D Origins comic book, and test your fate against the Infinity Gauntlet.",
  },
};

export default function MarvelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${anton.variable} ${bangers.variable} ${comicNeue.variable} ${spaceGrotesk.variable} marvel-root`}
    >
      {children}
    </div>
  );
}
