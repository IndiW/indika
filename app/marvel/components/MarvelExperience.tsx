"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import MarvelIntroHero from "./MarvelIntroHero";
import CardPackOpening from "./CardPackOpening";
import OriginsComicBook from "./OriginsComicBook";
import ThanosSnapGame from "./ThanosSnapGame";

export default function MarvelExperience() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  const handlePhaseChange = useCallback(
    (phase: "flipping" | "cinema" | "lockup" | "hero") => {
      setIntroDone(phase === "hero");
    },
    [],
  );

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setReplayNonce((n) => n + 1);
  };

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#f5f2eb]">
      {/* Floating Cinema Navigation Bar (fades in smoothly after intro evolves to Hero) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
          introDone
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-3">
          <nav
            aria-label="Marvel page navigation"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#0b0b10]/85 border border-white/10 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-xs font-cinema font-semibold text-white/65 hover:text-white transition"
              >
                ← indika.dev
              </Link>
              <span className="h-4 w-[1px] bg-white/15 hidden sm:inline-block" />
              <a
                href="#intro-hero"
                className="bg-[#ec1d24] px-2 py-0.5 font-marvel text-base leading-none text-white tracking-tight"
              >
                INDIKA
              </a>
            </div>

            <div className="hidden md:flex items-center gap-6 text-xs font-cinema font-semibold uppercase tracking-[0.18em] text-white/70">
              <a href="#pack-opening" className="hover:text-white transition">
                Card Pack
              </a>
              <a href="#origins-comic" className="hover:text-white transition">
                Origins #1
              </a>
              <a href="#thanos-snap" className="hover:text-[#ffd43b] transition">
                The Snap
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReplayIntro}
                className="px-2.5 py-1.5 rounded bg-white/[0.06] hover:bg-white/[0.14] text-white/80 hover:text-white text-[11px] font-cinema font-semibold uppercase tracking-[0.14em] transition cursor-pointer"
              >
                Replay Intro
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className={`px-2.5 py-1.5 rounded text-[11px] font-cinema font-bold uppercase tracking-[0.14em] transition cursor-pointer ${
                  soundEnabled
                    ? "bg-[#ec1d24]/25 border border-[#ec1d24]/60 text-white"
                    : "bg-white/[0.05] border border-white/15 text-white/50"
                }`}
              >
                {soundEnabled ? "SFX ON" : "SFX OFF"}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Vertical Experience */}
      <main>
        <MarvelIntroHero
          key={replayNonce}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onPhaseChange={handlePhaseChange}
        />

        <CardPackOpening soundEnabled={soundEnabled} />

        <OriginsComicBook soundEnabled={soundEnabled} />

        <ThanosSnapGame soundEnabled={soundEnabled} />
      </main>

      {/* Classic Marvel Post-Credits Footer */}
      <footer className="relative border-t border-white/10 bg-[#050507] py-16 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <p className="font-cinema text-[11px] uppercase tracking-[0.38em] text-white/40">
            POST-CREDITS SCENE
          </p>
          <p className="mt-3 font-marvel text-3xl sm:text-5xl uppercase tracking-wide text-white">
            INDIKA WILL RETURN...
          </p>
          <p className="mt-2 text-xs sm:text-sm text-white/50 font-cinema">
            Toronto, ON · Earth-616 · Shipping full-stack & AI products from zero to one.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs font-cinema font-bold uppercase tracking-[0.18em]">
            <Link
              href="/"
              className="px-4 py-2 bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-white transition"
            >
              ← Return to Canvas
            </Link>
            <a
              href="https://github.com/IndiW"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#ec1d24] hover:bg-[#ff2b33] text-white transition"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/indika-wijesundera/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-[#ffd43b] transition"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
