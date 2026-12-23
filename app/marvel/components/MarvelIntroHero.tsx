"use client";

import React, { useEffect, useRef, useState } from "react";
import { playOrchestralSlam, playPageFlip } from "../lib/sound";

type IntroPhase = "flipping" | "cinema" | "lockup" | "hero";

interface MarvelIntroHeroProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPhaseChange?: (phase: IntroPhase) => void;
}

const COMIC_FLIP_FRAMES = [
  {
    src: "/marvel-assets/comic-collage.jpg",
    caption: "ISSUE #01 · ZERO TO ONE",
    sfx: "KRA-CODE!",
    tint: "rgba(236, 29, 36, 0.14)",
  },
  {
    src: "/marvel-assets/panel-coding.jpg",
    caption: "CODING AT LIGHTSPEED...",
    sfx: "ZAP!",
    tint: "rgba(255, 212, 59, 0.14)",
  },
  {
    src: "/marvel-assets/panel-bugfight.jpg",
    caption: "SQUASHING PROD MONSTERS!",
    sfx: "POW!",
    tint: "rgba(236, 29, 36, 0.18)",
  },
  {
    src: "/marvel-assets/hero-backend.jpg",
    caption: "IRON ARCHITECTURE...",
    sfx: "KLANG!",
    tint: "rgba(245, 185, 66, 0.16)",
  },
  {
    src: "/marvel-assets/panel-blueprint.jpg",
    caption: "INVENTING AT 3 A.M.",
    sfx: "SPARK!",
    tint: "rgba(38, 120, 255, 0.16)",
  },
  {
    src: "/marvel-assets/hero-builder.jpg",
    caption: "SHIPPING PRODUCTS FAST!",
    sfx: "WHOOSH!",
    tint: "rgba(236, 29, 36, 0.22)",
  },
  {
    src: "/marvel-assets/panel-launch.jpg",
    caption: "LIFTOFF TO PRODUCTION!",
    sfx: "BOOM!",
    tint: "rgba(255, 180, 30, 0.18)",
  },
  {
    src: "/marvel-assets/hero-inventor.jpg",
    caption: "CHAOS LABS · TORONTO",
    sfx: "BZZZT!",
    tint: "rgba(236, 29, 36, 0.26)",
  },
  {
    src: "/marvel-assets/hero-ai.jpg",
    caption: "THE NEURAL ASCENSION",
    sfx: "FWOOM!",
    tint: "rgba(236, 29, 36, 0.34)",
  },
];

const CINEMA_SCENES = [
  {
    src: "/marvel-assets/intro-coding.jpg",
    label: "CODING · ARCHITECTING SYSTEMS",
    bgPos: "center 32%",
  },
  {
    src: "/marvel-assets/intro-team.jpg",
    label: "COLLABORATING · SOLVING TOGETHER",
    bgPos: "center 36%",
  },
  {
    src: "/marvel-assets/intro-inventing.jpg",
    label: "INVENTING · BUILDING FROM SCRATCH",
    bgPos: "center 32%",
  },
  {
    src: "/marvel-assets/hero-builder.jpg",
    label: "SHIPPING · ZERO TO ONE",
    bgPos: "center 24%",
  },
  {
    src: "/marvel-assets/hero-ai.jpg",
    label: "ENGINEERING · AI & BEYOND",
    bgPos: "center 20%",
  },
];

export default function MarvelIntroHero({
  soundEnabled,
  onToggleSound,
  onPhaseChange,
}: MarvelIntroHeroProps) {
  const [phase, setPhase] = useState<IntroPhase>("flipping");
  const [flipIndex, setFlipIndex] = useState(0);
  const [cinemaIndex, setCinemaIndex] = useState(0);
  const [cinemaProgress, setCinemaProgress] = useState(0); // 0 -> 1 pullback
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [phase, onPhaseChange]);

  // Master timeline controller (remounted cleanly via parent key on replay)
  useEffect(() => {
    // Phase 1: Rapid comic page flips (0 - 2650ms)
    const flipInterval = window.setInterval(() => {
      setFlipIndex((prev) => {
        const next = (prev + 1) % COMIC_FLIP_FRAMES.length;
        playPageFlip(soundRef.current);
        return next;
      });
    }, 135);

    const tCinema = window.setTimeout(() => {
      window.clearInterval(flipInterval);
      setPhase("cinema");
    }, 2650);

    const tLockup = window.setTimeout(() => {
      setPhase("lockup");
      playOrchestralSlam(soundRef.current);
    }, 6250);

    const tHero = window.setTimeout(() => {
      setPhase("hero");
    }, 7650);

    return () => {
      window.clearInterval(flipInterval);
      window.clearTimeout(tCinema);
      window.clearTimeout(tLockup);
      window.clearTimeout(tHero);
    };
  }, []);

  // Phase 2: Cinema cross-cuts & smooth 3D pullback animation
  useEffect(() => {
    if (phase !== "cinema") return;
    let rafId = 0;
    const start = performance.now();
    const duration = 3550;

    const sceneInterval = window.setInterval(() => {
      setCinemaIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
      playPageFlip(soundRef.current);
    }, 700);

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out pullback
      const eased = 1 - Math.pow(1 - t, 2.6);
      setCinemaProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(sceneInterval);
    };
  }, [phase]);

  const skipIntro = () => {
    setPhase("hero");
  };

  const replayIntro = () => {
    setPhase("flipping");
    setFlipIndex(0);
    setCinemaIndex(0);
    setCinemaProgress(0);
    // Re-trigger via direct local restart by calling parent or internal state:
    // We also scroll smoothly to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentFlip = COMIC_FLIP_FRAMES[flipIndex];
  const currentScene = CINEMA_SCENES[cinemaIndex];

  // Camera pullback math for Phase 2 (Avengers: Endgame 3D letter extrusion)
  const pullbackScale = 2.65 - cinemaProgress * 1.65; // 2.65 -> 1.0
  const pullbackRotateY = -16 * (1 - cinemaProgress);
  const pullbackRotateX = 9 * (1 - cinemaProgress);
  const pullbackTranslateZ = 180 * (1 - cinemaProgress);

  return (
    <section
      id="intro-hero"
      className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#070709] select-none"
    >
      {/* ── PHASE 1: COMIC BOOK PAGE FLIP-THROUGH ─────────────────────────── */}
      {phase === "flipping" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#120406]">
          {/* Animated flipping comic sheet */}
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={currentFlip.src}
              alt={currentFlip.caption}
              className="w-full h-full object-cover animate-comic-flip"
              style={{
                filter: "contrast(1.18) saturate(1.25)",
              }}
            />

            {/* Comic halftone & gutter frame overlay */}
            <div className="absolute inset-0 marvel-halftone opacity-55 pointer-events-none" />
            <div
              className="absolute inset-0 pointer-events-none transition-colors duration-100"
              style={{ backgroundColor: currentFlip.tint }}
            />

            {/* Vintage Comic Panel Gutter Lines */}
            <div className="absolute inset-6 sm:inset-10 border-[5px] border-black/85 pointer-events-none shadow-[inset_0_0_80px_rgba(0,0,0,0.55)]" />
            <div className="absolute inset-y-6 sm:inset-y-10 left-1/2 w-[4px] bg-black/75 pointer-events-none" />

            {/* Moving comic page flip crease shadow */}
            <div
              className="absolute inset-y-0 w-32 pointer-events-none"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(0,0,0,0.55) 45%, rgba(255,255,255,0.28) 55%, transparent)",
                left: `${((flipIndex * 29) % 100)}%`,
                transition: "left 110ms linear",
              }}
            />

            {/* Comic Narrator Box & Sound Effect */}
            <div className="absolute top-10 sm:top-14 left-10 sm:left-16 comic-caption-box px-4 py-1.5 font-comic-body font-bold uppercase tracking-wider text-xs sm:text-sm -rotate-1">
              {currentFlip.caption}
            </div>
            <div
              className="absolute bottom-14 right-10 sm:right-20 font-comic-display text-4xl sm:text-6xl text-[#ffd43b] tracking-wider rotate-[-6deg]"
              style={{
                textShadow:
                  "4px 4px 0 #0a0a0c, -2px -2px 0 #0a0a0c, 0 0 24px rgba(236,29,36,0.6)",
              }}
            >
              {currentFlip.sfx}
            </div>

            {/* Subtle rising crimson bleed */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at center, transparent 30%, rgba(165, 12, 18, 0.72) 100%)",
              }}
            />
          </div>
        </div>
      )}

      {/* ── PHASE 2: ENDGAME 3D METALLIC LETTERS + CINEMA SCENES INSIDE ────── */}
      {phase === "cinema" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#160306]">
          {/* Crimson-graded widescreen movie backdrop */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              key={`bg-${cinemaIndex}`}
              src={currentScene.src}
              alt={currentScene.label}
              className="w-full h-full object-cover transition-transform duration-700 ease-out"
              style={{
                objectPosition: currentScene.bgPos,
                transform: `scale(${1.12 + cinemaProgress * 0.14})`,
                filter:
                  "grayscale(0.35) contrast(1.25) brightness(0.42) sepia(0.35) hue-rotate(-32deg) saturate(2.6)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(236, 29, 36, 0.42) 0%, rgba(75, 4, 9, 0.85) 65%, rgba(7, 7, 9, 0.98) 100%)",
              }}
            />
          </div>

          {/* 2.39:1 Cinema Letterbox Bars */}
          <div className="absolute top-0 inset-x-0 h-[10vh] bg-black z-30 flex items-center justify-between px-6 sm:px-12">
            <span className="text-[10px] sm:text-xs tracking-[0.35em] uppercase text-white/45 font-cinema">
              EARTH-616 · ARCHIVE REEL
            </span>
            <span className="text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#ec1d24] font-cinema font-semibold">
              {currentScene.label}
            </span>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-[10vh] bg-black z-30" />

          {/* 3D Extruded "INDIKA" Letters with Live MCU Footage Clipped Inside */}
          <div
            className="relative z-20 w-[92vw] max-w-[1040px] aspect-[16/6.2] flex items-center justify-center"
            style={{
              perspective: "1200px",
            }}
          >
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{
                transformStyle: "preserve-3d",
                transform: `translateZ(${pullbackTranslateZ}px) scale(${pullbackScale}) rotateY(${pullbackRotateY}deg) rotateX(${pullbackRotateX}deg)`,
                willChange: "transform",
              }}
            >
              {/* Stacked metallic 3D extrusion depth layers behind the letters */}
              {[10, 8, 6, 4, 2].map((depth) => (
                <div
                  key={depth}
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{
                    transform: `translate3d(${depth * 1.1}px, ${depth * 1.15}px, ${-depth * 3}px)`,
                  }}
                >
                  <span
                    className="font-marvel uppercase leading-none text-center tracking-[-0.02em]"
                    style={{
                      fontSize: "clamp(5.2rem, 21vw, 17.5rem)",
                      color: depth > 6 ? "#3b0408" : "#870b12",
                      WebkitTextStroke: "2px rgba(255,255,255,0.12)",
                    }}
                  >
                    INDIKA
                  </span>
                </div>
              ))}

              {/* Front SVG Masked Cinema Face: Movie Scenes Playing Inside "INDIKA" */}
              <svg
                viewBox="0 0 1000 340"
                className="relative w-full h-full drop-shadow-[0_18px_45px_rgba(0,0,0,0.9)]"
                role="img"
                aria-label="INDIKA cinematic logo reveal"
              >
                <defs>
                  <clipPath id="indika-letter-clip">
                    <text
                      x="500"
                      y="272"
                      textAnchor="middle"
                      fontFamily="var(--font-marvel-logo), Impact, sans-serif"
                      fontSize="305"
                      letterSpacing="-4"
                    >
                      INDIKA
                    </text>
                  </clipPath>
                  <linearGradient id="crimson-bevel" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="35%" stopColor="#ff9a9e" stopOpacity="0.65" />
                    <stop offset="68%" stopColor="#ec1d24" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
                  </linearGradient>
                </defs>

                {/* Live Movie Footage Clipped Inside the Letters */}
                <g clipPath="url(#indika-letter-clip)">
                  <rect width="1000" height="340" fill="#2a0408" />
                  <image
                    href={currentScene.src}
                    x="-40"
                    y="-30"
                    width="1080"
                    height="400"
                    preserveAspectRatio="xMidYMid slice"
                    style={{
                      filter: "contrast(1.22) saturate(1.35) brightness(1.08)",
                    }}
                  />
                  {/* Subtle crimson studio wash fading to white as lockup approaches */}
                  <rect
                    width="1000"
                    height="340"
                    fill={`rgba(236, 29, 36, ${0.26 + cinemaProgress * 0.22})`}
                  />
                  <rect
                    width="1000"
                    height="340"
                    fill={`rgba(255, 255, 255, ${Math.max(0, (cinemaProgress - 0.72) * 2.8)})`}
                  />
                </g>

                {/* Gleaming Metallic Letter Rim Stroke */}
                <text
                  x="500"
                  y="272"
                  textAnchor="middle"
                  fontFamily="var(--font-marvel-logo), Impact, sans-serif"
                  fontSize="305"
                  letterSpacing="-4"
                  fill="none"
                  stroke="url(#crimson-bevel)"
                  strokeWidth="4.5"
                >
                  INDIKA
                </text>
              </svg>
            </div>
          </div>

          {/* Horizontal Anamorphic Lens Flare */}
          <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center overflow-hidden">
            <div
              className="w-[140vw] h-[3px] animate-lens-flare"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(236,29,36,0.8) 25%, #ffffff 50%, rgba(236,29,36,0.8) 75%, transparent)",
                boxShadow: "0 0 36px 8px rgba(236, 29, 36, 0.75)",
              }}
            />
          </div>
        </div>
      )}

      {/* ── PHASE 3 & 4: ICONIC MARVEL RED BOX LOCKUP -> SEAMLESS HERO ──────── */}
      {(phase === "lockup" || phase === "hero") && (
        <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center px-6 py-24">
          {/* Deep Atmospheric Crimson Cinema Backdrop */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 75% 58% at 50% 45%, rgba(236, 29, 36, 0.22) 0%, rgba(60, 4, 8, 0.32) 48%, rgba(7, 7, 9, 1) 82%)",
            }}
          />
          <div className="absolute inset-0 marvel-halftone opacity-35 pointer-events-none" />

          {/* Subtle ambient framed cinema montage ghosts behind the hero */}
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${
              phase === "hero" ? "opacity-[0.09]" : "opacity-25"
            }`}
          >
            <img
              src="/marvel-assets/intro-coding.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover"
              style={{
                filter: "grayscale(0.6) contrast(1.2)",
                maskImage:
                  "radial-gradient(ellipse 68% 58% at 50% 48%, black 15%, transparent 78%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 68% 58% at 50% 48%, black 15%, transparent 78%)",
              }}
            />
          </div>

          {/* THE ICONIC "INDIKA" MARVEL LOCKUP — EVOLVES RIGHT INTO THE HERO */}
          <div className="relative z-20 flex flex-col items-center text-center max-w-4xl">
            <div
              className={`marvel-logo-box px-7 sm:px-14 md:px-20 py-2.5 sm:py-4 md:py-5 animate-logo-slam`}
            >
              {/* Subtle top/bottom studio hairlines inside box */}
              <div className="absolute inset-x-4 top-2 h-[1.5px] bg-white/30 pointer-events-none" />
              <div className="absolute inset-x-4 bottom-2 h-[1.5px] bg-white/30 pointer-events-none" />

              <h1
                className="font-marvel uppercase text-white leading-[0.88] tracking-[-0.02em] relative z-10"
                style={{
                  fontSize: "clamp(4.6rem, 17vw, 13.5rem)",
                  textShadow: "0 4px 24px rgba(0, 0, 0, 0.35)",
                }}
              >
                INDIKA
              </h1>
            </div>

            {/* Subtle Hero Evolution Details (fade in cleanly after slam) */}
            <div
              className={`mt-7 flex flex-col items-center transition-all duration-1000 ${
                phase === "hero"
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4 pointer-events-none"
              }`}
            >
              <div className="flex items-center gap-3 sm:gap-5">
                <span className="h-[1px] w-8 sm:w-16 bg-gradient-to-r from-transparent to-white/50" />
                <p className="font-cinema uppercase tracking-[0.38em] text-xs sm:text-sm text-white/85 font-semibold">
                  WIJESUNDERA
                </p>
                <span className="h-[1px] w-8 sm:w-16 bg-gradient-to-l from-transparent to-white/50" />
              </div>

              <p className="mt-3 text-sm sm:text-base text-[#b8b4ac] max-w-md font-cinema">
                Software Engineer · Zero-to-One Builder · Earth-616 (Toronto)
              </p>

              {/* Hero Action Controls */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#pack-opening"
                  className="px-6 py-3 bg-[#ec1d24] hover:bg-[#ff2b33] text-white font-cinema font-bold text-xs sm:text-sm uppercase tracking-[0.18em] transition-all shadow-[0_10px_30px_rgba(236,29,36,0.4)] hover:-translate-y-0.5"
                >
                  Open Character Pack
                </a>
                <a
                  href="#origins-comic"
                  className="px-5 py-3 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-cinema font-semibold text-xs sm:text-sm uppercase tracking-[0.16em] transition-all hover:-translate-y-0.5"
                >
                  Read Origins #1
                </a>
                <a
                  href="#thanos-snap"
                  className="px-5 py-3 bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[#f5b942] font-cinema font-semibold text-xs sm:text-sm uppercase tracking-[0.16em] transition-all hover:-translate-y-0.5"
                >
                  Test The Snap
                </a>
              </div>
            </div>
          </div>

          {/* Scroll Cue */}
          <div
            className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-opacity duration-700 ${
              phase === "hero" ? "opacity-100" : "opacity-0"
            }`}
          >
            <span className="text-[10px] uppercase tracking-[0.34em] text-white/45 font-cinema">
              Scroll to explore
            </span>
            <div className="w-5 h-8 rounded-full border border-white/25 flex items-start justify-center p-1">
              <div className="w-1 h-2 rounded-full bg-[#ec1d24] animate-scroll-cue" />
            </div>
          </div>
        </div>
      )}

      {/* Subtle Cinema Film Grain */}
      <div className="absolute inset-0 marvel-film-grain opacity-30 z-30 pointer-events-none" />

      {/* Intro Controls (Skip during playback / Sound toggle) */}
      {phase !== "hero" && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            className="px-3.5 py-2 rounded bg-black/75 border border-white/20 text-white/85 hover:text-white hover:border-white/40 text-xs font-cinema uppercase tracking-[0.18em] backdrop-blur-md transition cursor-pointer"
          >
            {soundEnabled ? "SFX: ON" : "SFX: OFF"}
          </button>
          <button
            type="button"
            onClick={skipIntro}
            className="px-4 py-2 rounded bg-[#ec1d24] hover:bg-[#ff2b33] text-white text-xs font-cinema font-bold uppercase tracking-[0.2em] shadow-lg transition cursor-pointer"
          >
            Skip Intro →
          </button>
        </div>
      )}

      {/* Keep replayIntro referenced cleanly via custom event if needed */}
      {phase === "hero" && (
        <button
          type="button"
          onClick={replayIntro}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        >
          Replay
        </button>
      )}
    </section>
  );
}
