"use client";

import React, { useRef, useState } from "react";
import {
  playCardWhoosh,
  playHoloReveal,
  playPackRip,
} from "../lib/sound";

interface TradingCardData {
  id: string;
  number: string;
  title: string;
  alias: string;
  rarity: "UNCOMMON" | "RARE" | "EPIC" | "HOLOGRAPHIC";
  isHolo?: boolean;
  image: string;
  frameAccent: string;
  badgeBg: string;
  tagline: string;
  origin: string;
  signatureMove: string;
  weapons: string[];
  powerGrid: { label: string; score: number }[];
}

const CARDS: TradingCardData[] = [
  {
    id: "web",
    number: "01",
    title: "WEB ENGINEER",
    alias: "THE PIXEL-SLINGER",
    rarity: "UNCOMMON",
    image: "/marvel-assets/hero-web.jpg",
    frameAccent: "#ec1d24",
    badgeBg: "#1f5eff",
    tagline: "Weaves 60fps interfaces, infinite canvases, and razor-sharp UX.",
    origin:
      "Forged in the fires of React, Next.js, and infinite SVG worlds. Capable of turning blank screens into tactile interactive spaces overnight.",
    signatureMove: "Zero-Jank Hydration Web",
    weapons: ["TypeScript", "Next.js", "React 19", "Canvas & SVG", "CSS 3D"],
    powerGrid: [
      { label: "UI Craft", score: 7 },
      { label: "Speed", score: 6 },
      { label: "Animation", score: 7 },
      { label: "Architecture", score: 6 },
      { label: "Debugging", score: 6 },
    ],
  },
  {
    id: "backend",
    number: "02",
    title: "BACKEND ENGINEER",
    alias: "THE IRON ARCHITECT",
    rarity: "UNCOMMON",
    image: "/marvel-assets/hero-backend.jpg",
    frameAccent: "#d97706",
    badgeBg: "#92400e",
    tagline: "Channels high-throughput data pipelines and unbreakable APIs.",
    origin:
      "Armored in distributed queues, Temporal workflows, and clean schemas. Keeps mission-critical systems humming while everyone else sleeps.",
    signatureMove: "Idempotent Pipeline Blast",
    weapons: ["Node.js", "Postgres", "Temporal", "REST & RPC", "Docker"],
    powerGrid: [
      { label: "Systems", score: 7 },
      { label: "Reliability", score: 7 },
      { label: "Data Flow", score: 6 },
      { label: "Scale", score: 6 },
      { label: "Latency", score: 7 },
    ],
  },
  {
    id: "builder",
    number: "03",
    title: "0-TO-1 BUILDER",
    alias: "CAPTAIN SHIP-IT",
    rarity: "RARE",
    image: "/marvel-assets/hero-builder.jpg",
    frameAccent: "#e11d48",
    badgeBg: "#b91c1c",
    tagline: "Turns napkin sketches into live production products — fast.",
    origin:
      "Wields a blueprint energy shield forged from shipped real-world sites: Wijelaw, Dr. Kemi, Athena, Optomdle, and beyond.",
    signatureMove: "Friday Night Production Deploy",
    weapons: ["Full-Stack", "Product Sense", "SEO", "Vercel", "Zero-to-One"],
    powerGrid: [
      { label: "Velocity", score: 7 },
      { label: "Ownership", score: 7 },
      { label: "Polish", score: 6 },
      { label: "Product IQ", score: 7 },
      { label: "Grit", score: 7 },
    ],
  },
  {
    id: "creative",
    number: "04",
    title: "CREATIVE TECH",
    alias: "THE LAB FORGER",
    rarity: "RARE",
    image: "/marvel-assets/hero-creative.jpg",
    frameAccent: "#ea580c",
    badgeBg: "#c2410c",
    tagline: "Solders WebGL, Three.js, custom game engines, and delight.",
    origin:
      "Operates out of a secret Toronto workshop crafting 3D slot machines, sprite animators, and custom physics loops purely for the joy of it.",
    signatureMove: "60FPS Shader Conjuration",
    weapons: ["Three.js", "WebGL", "Game Loops", "Web Audio", "Sprites"],
    powerGrid: [
      { label: "Creativity", score: 7 },
      { label: "3D & Visuals", score: 6 },
      { label: "Playfulness", score: 7 },
      { label: "Math", score: 6 },
      { label: "Chaos Control", score: 6 },
    ],
  },
  {
    id: "inventor",
    number: "05",
    title: "PRODUCT INVENTOR",
    alias: "THE CHAOS TINKERER",
    rarity: "EPIC",
    image: "/marvel-assets/hero-inventor.jpg",
    frameAccent: "#f59e0b",
    badgeBg: "#b45309",
    tagline: "Invents ranked Duck Duck Goose, daily puzzles, and rogue chess.",
    origin:
      "Never met an absurd side-project idea he wouldn't turn into a playable web app before Monday morning.",
    signatureMove: "Rubber Duck Resonance",
    weapons: ["Game Design", "Prototyping", "Extensions", "Systems", "Humor"],
    powerGrid: [
      { label: "Originality", score: 7 },
      { label: "Fun Factor", score: 7 },
      { label: "Execution", score: 7 },
      { label: "Range", score: 7 },
      { label: "Sleep", score: 2 },
    ],
  },
  {
    id: "ai",
    number: "06",
    title: "AI ENGINEER",
    alias: "THE NEURAL SORCERER",
    rarity: "HOLOGRAPHIC",
    isHolo: true,
    image: "/marvel-assets/hero-ai.jpg",
    frameAccent: "#ffd43b",
    badgeBg: "#0e7490",
    tagline:
      "More experience talking to Artificial Intelligences than Human Intelligences.",
    origin:
      "Ascended across the latent multiverse. Commands agentic workflows, tool-calling pipelines, and next-gen AI products with cosmic precision.",
    signatureMove: "Multimodal Agent Convergence",
    weapons: ["AI Agents", "LLM Evals", "Tool Calling", "RAG", "Prompt Craft"],
    powerGrid: [
      { label: "AI Mastery", score: 7 },
      { label: "Agentic Flow", score: 7 },
      { label: "Shipping", score: 7 },
      { label: "Context IQ", score: 7 },
      { label: "Cosmic Aura", score: 7 },
    ],
  },
];

interface CardItemProps {
  card: TradingCardData;
  flipped: boolean;
  onToggleFlip: () => void;
  compact?: boolean;
}

function CollectorCard({ card, flipped, onToggleFlip, compact = false }: CardItemProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, angle: 125 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 22;
    const rx = (0.5 - py) * 20;
    const angle = Math.round(90 + (px - 0.5) * 110 + (py - 0.5) * 40);
    setTilt({
      rx,
      ry,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      angle,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, angle: 125 });
  };

  const widthClass = compact
    ? "w-full max-w-[270px] aspect-[5/7]"
    : "w-[295px] sm:w-[340px] aspect-[5/7]";

  return (
    <div
      className={`tcg-scene ${widthClass} mx-auto select-none`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={onToggleFlip}
    >
      <div
        ref={cardRef}
        className="tcg-card-3d w-full h-full"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          ["--holo-x" as string]: `${tilt.mx}%`,
          ["--holo-y" as string]: `${tilt.my}%`,
          ["--holo-angle" as string]: `${tilt.angle}deg`,
        }}
      >
        <div className={`tcg-flip-inner ${flipped ? "is-flipped" : ""}`}>
          {/* ── FRONT OF CLASSIC 90s MARVEL TRADING CARD ── */}
          <div
            className="tcg-face rounded-[14px] overflow-hidden p-[7px] flex flex-col"
            style={{
              background: card.isHolo
                ? "linear-gradient(135deg, #ffe259 0%, #ffa751 25%, #7df9ff 52%, #ff6b9d 76%, #ffe259 100%)"
                : `linear-gradient(145deg, #f7eed6 0%, ${card.frameAccent} 55%, #16161a 100%)`,
              boxShadow: card.isHolo
                ? "0 24px 70px rgba(255, 212, 59, 0.35), 0 0 0 2px rgba(255,255,255,0.45) inset"
                : "0 24px 55px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255,255,255,0.16) inset",
            }}
          >
            <div className="relative flex-1 rounded-[9px] overflow-hidden bg-[#101014] border-[2.5px] border-[#0a0a0c] flex flex-col">
              {/* Top Collector Strip */}
              <div className="relative z-20 flex items-center justify-between px-2.5 py-1.5 bg-[#0a0a0c] border-b-2 border-[#0a0a0c]">
                <div className="flex items-center gap-1.5">
                  <span className="bg-[#ec1d24] text-white font-marvel text-[11px] leading-none px-1.5 py-0.5 tracking-wider">
                    INDIKA
                  </span>
                  <span className="text-[10px] font-cinema font-bold tracking-[0.14em] text-[#f5b942] uppercase">
                    SERIES 1
                  </span>
                </div>
                <span
                  className="text-[9px] font-cinema font-bold uppercase tracking-[0.15em] px-1.5 py-0.5 rounded-sm text-white"
                  style={{
                    backgroundColor: card.isHolo ? "#b45309" : card.badgeBg,
                    boxShadow: card.isHolo
                      ? "0 0 12px rgba(255, 212, 59, 0.7)"
                      : undefined,
                  }}
                >
                  {card.isHolo ? "★ HOLO FOIL" : card.rarity}
                </span>
              </div>

              {/* Card Portrait Artwork */}
              <div className="relative flex-1 overflow-hidden">
                <img
                  src={card.image}
                  alt={`${card.title} — ${card.alias}`}
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                />

                {/* Subtle classic comic print corner number */}
                <div className="absolute top-2 left-2 z-20 bg-[#ffd43b] text-[#0a0a0c] border-2 border-[#0a0a0c] px-1.5 py-0.5 font-comic-display text-sm leading-none shadow-[2px_2px_0_#0a0a0c]">
                  #{card.number}
                </div>

                {/* Flip Hint Chip */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFlip();
                  }}
                  className="absolute top-2 right-2 z-30 bg-black/75 hover:bg-[#ec1d24] text-white text-[9px] font-cinema font-bold uppercase tracking-[0.16em] px-2 py-1 rounded border border-white/25 transition cursor-pointer"
                >
                  STATS ↻
                </button>

                {/* Prismatic Holographic Foil Layers (AI Engineer #6 ONLY!) */}
                {card.isHolo && (
                  <>
                    <div className="absolute inset-0 z-10 holo-foil-rainbow pointer-events-none" />
                    <div className="absolute inset-0 z-10 holo-foil-lines pointer-events-none" />
                    <div className="absolute inset-0 z-10 holo-foil-sparkles pointer-events-none" />
                  </>
                )}

                {/* Dynamic Specular Light Glare */}
                <div
                  className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-150"
                  style={{
                    background: `radial-gradient(circle 190px at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,${
                      card.isHolo ? 0.36 : 0.22
                    }), transparent 70%)`,
                    mixBlendMode: "overlay",
                  }}
                />

                {/* Bottom Gradient Scrim */}
                <div
                  className="absolute inset-x-0 bottom-0 h-24 z-10 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10,10,12,0.96) 10%, rgba(10,10,12,0.55) 60%, transparent 100%)",
                  }}
                />
              </div>

              {/* Classic Slanted 90s Comic Nameplate Banner */}
              <div className="relative z-20 px-3 pt-2 pb-2.5 bg-[#0e0e13] border-t-[2.5px] border-[#0a0a0c]">
                <div
                  className="inline-block -mt-7 mb-1 px-2.5 py-0.5 -skew-x-12 border-2 border-[#0a0a0c] shadow-[3px_3px_0_#0a0a0c]"
                  style={{
                    backgroundColor: card.isHolo ? "#ffd43b" : card.frameAccent,
                  }}
                >
                  <span
                    className={`block skew-x-12 font-comic-display tracking-wider leading-none ${
                      compact ? "text-lg" : "text-2xl"
                    } ${card.isHolo ? "text-[#0a0a0c]" : "text-white"}`}
                  >
                    {card.title}
                  </span>
                </div>
                <p className="font-cinema text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5b942]">
                  {card.alias}
                </p>
                <p className="mt-1 font-comic-body text-xs text-white/80 leading-snug line-clamp-2">
                  {card.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* ── BACK OF CLASSIC 90s MARVEL TRADING CARD (POWER GRID!) ── */}
          <div
            className="tcg-face tcg-face-back rounded-[14px] overflow-hidden p-[7px] flex flex-col"
            style={{
              background: card.isHolo
                ? "linear-gradient(135deg, #ffd43b, #0e7490, #ffd43b)"
                : "#d9cdb2",
              boxShadow: "0 24px 55px rgba(0, 0, 0, 0.8)",
            }}
          >
            <div className="flex-1 rounded-[9px] bg-[#f7eed6] text-[#111114] border-[2.5px] border-[#0a0a0c] p-3.5 flex flex-col justify-between relative overflow-hidden">
              {/* Vintage Card Back Header */}
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#0a0a0c] pb-2">
                  <div>
                    <div className="text-[9px] font-cinema font-bold uppercase tracking-[0.22em] text-[#ec1d24]">
                      OFFICIAL INDIKA-VERSE FILE · #{card.number}
                    </div>
                    <h4 className="font-comic-display text-xl leading-tight tracking-wide text-[#0a0a0c]">
                      {card.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFlip();
                    }}
                    className="bg-[#0a0a0c] hover:bg-[#ec1d24] text-white text-[9px] font-cinema font-bold uppercase tracking-[0.14em] px-2 py-1 rounded transition cursor-pointer"
                  >
                    FRONT ↻
                  </button>
                </div>

                {/* Power Grid Bar Chart (1-7 scale like 1992 Marvel Cards!) */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-cinema font-bold uppercase tracking-[0.16em] text-[#0a0a0c]/75 mb-1.5">
                    <span>POWER GRID</span>
                    <span>SCALE 1 – 7</span>
                  </div>
                  <div className="space-y-1.5">
                    {card.powerGrid.map((stat) => (
                      <div key={stat.label} className="flex items-center gap-2">
                        <span className="w-20 text-[10px] font-cinema font-bold uppercase tracking-wider text-[#111] shrink-0">
                          {stat.label}
                        </span>
                        <div className="flex-1 grid grid-cols-7 gap-0.5 h-3">
                          {[1, 2, 3, 4, 5, 6, 7].map((pip) => (
                            <div
                              key={pip}
                              className="border border-[#0a0a0c]/80"
                              style={{
                                backgroundColor:
                                  pip <= stat.score
                                    ? card.isHolo
                                      ? "#d97706"
                                      : "#ec1d24"
                                    : "rgba(10,10,12,0.08)",
                              }}
                            />
                          ))}
                        </div>
                        <span className="w-3 text-right font-comic-display text-xs text-[#0a0a0c]">
                          {stat.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Origin File */}
                <div className="mt-3 bg-[#fff7e2] border-2 border-[#0a0a0c] p-2">
                  <div className="text-[9px] font-cinema font-bold uppercase tracking-[0.18em] text-[#ec1d24]">
                    ORIGIN DOSSIER
                  </div>
                  <p className="mt-0.5 font-comic-body text-[11px] leading-snug text-[#1c1c20]">
                    {card.origin}
                  </p>
                </div>
              </div>

              {/* Signature Ability & Stack */}
              <div className="mt-2 pt-2 border-t-2 border-[#0a0a0c]/20">
                <div className="text-[9px] font-cinema font-bold uppercase tracking-[0.16em] text-[#0a0a0c]/70">
                  SIGNATURE MOVE:{" "}
                  <span className="text-[#ec1d24]">{card.signatureMove}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {card.weapons.map((w) => (
                    <span
                      key={w}
                      className="text-[9px] font-cinema font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#0a0a0c] text-[#ffd43b]"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CardPackOpeningProps {
  soundEnabled: boolean;
}

export default function CardPackOpening({ soundEnabled }: CardPackOpeningProps) {
  const [stage, setStage] = useState<"sealed" | "ripping" | "revealing" | "gallery">("sealed");
  const [ripProgress, setRipProgress] = useState(0); // 0 -> 100
  const [isDraggingTear, setIsDraggingTear] = useState(false);
  const [packTilt, setPackTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxRevealed, setMaxRevealed] = useState(0);
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [holoFlashKey, setHoloFlashKey] = useState(0);

  const tearTrackRef = useRef<HTMLDivElement>(null);

  const triggerOpenPack = () => {
    if (stage !== "sealed") return;
    setRipProgress(100);
    setStage("ripping");
    playPackRip(soundEnabled);

    window.setTimeout(() => {
      setStage("revealing");
      setCurrentIndex(0);
      setMaxRevealed(0);
      setFlippedMap({});
      playCardWhoosh(soundEnabled);
    }, 620);
  };

  const updateTearFromPointer = (clientX: number) => {
    const el = tearTrackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setRipProgress(pct);
    if (pct >= 74) {
      setIsDraggingTear(false);
      triggerOpenPack();
    }
  };

  const handlePackMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setPackTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
    });
  };

  const goToCard = (idx: number) => {
    if (idx < 0 || idx >= CARDS.length) return;
    setCurrentIndex(idx);
    if (idx > maxRevealed) setMaxRevealed(idx);
    if (CARDS[idx].isHolo) {
      setHoloFlashKey((k) => k + 1);
      playHoloReveal(soundEnabled);
    } else {
      playCardWhoosh(soundEnabled);
    }
  };

  const handleNextCard = () => {
    if (currentIndex < CARDS.length - 1) {
      goToCard(currentIndex + 1);
    } else {
      setStage("gallery");
      playCardWhoosh(soundEnabled);
    }
  };

  const toggleFlip = (id: string) => {
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
    playCardWhoosh(soundEnabled);
  };

  const resetPack = () => {
    setStage("sealed");
    setRipProgress(0);
    setCurrentIndex(0);
    setMaxRevealed(0);
    setFlippedMap({});
  };

  const activeCard = CARDS[currentIndex];

  return (
    <section
      id="pack-opening"
      className="relative scroll-mt-20 py-24 sm:py-28 px-5 sm:px-8 border-t border-white/10 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 80% 50% at 50% 25%, rgba(236, 29, 36, 0.12) 0%, #09090d 65%)",
      }}
    >
      <div className="absolute inset-0 marvel-halftone opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Masthead */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ec1d24] text-white font-cinema text-[11px] font-bold uppercase tracking-[0.24em] mb-4">
            <span>COLLECTOR BOOSTER PACK</span>
            <span>·</span>
            <span>SERIES 1</span>
          </div>
          <h2
            className="font-marvel uppercase text-white tracking-tight leading-[0.95]"
            style={{ fontSize: "clamp(2.6rem, 7vw, 4.8rem)" }}
          >
            THE MULTIVERSE OF INDIKA
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#b8b4ac] font-cinema">
            Tear open a classic 90s collector pack to reveal all 6 engineering
            forms — including the guaranteed{" "}
            <span className="text-[#ffd43b] font-semibold">
              Ultra-Rare Holographic AI Engineer
            </span>{" "}
            at the end of the stack.
          </p>
        </div>

        {/* ── STAGE 1: SEALED / RIPPING FOIL PACK ─────────────────────────── */}
        {(stage === "sealed" || stage === "ripping") && (
          <div className="flex flex-col items-center">
            <div
              className="tcg-scene"
              onPointerMove={handlePackMove}
              onPointerLeave={() =>
                setPackTilt({ rx: 0, ry: 0, mx: 50, my: 50 })
              }
            >
              <div
                className="relative w-[290px] sm:w-[330px] h-[445px] sm:h-[495px] transition-transform duration-150 ease-out"
                style={{
                  transform: `rotateX(${packTilt.rx}deg) rotateY(${packTilt.ry}deg)`,
                }}
              >
                {/* Top Tearable Foil Cap */}
                <div
                  ref={tearTrackRef}
                  onPointerDown={(e) => {
                    if (stage !== "sealed") return;
                    setIsDraggingTear(true);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateTearFromPointer(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingTear) return;
                    updateTearFromPointer(e.clientX);
                  }}
                  onPointerUp={() => {
                    setIsDraggingTear(false);
                    if (ripProgress < 74 && stage === "sealed") {
                      setRipProgress(0);
                    }
                  }}
                  className={`relative z-30 h-[62px] rounded-t-md foil-pack-shell border-b-2 border-dashed border-[#ffd43b] cursor-ew-resize overflow-hidden select-none ${
                    stage === "ripping" ? "animate-rip-away" : ""
                  }`}
                >
                  <div className="h-5 w-full foil-crimp opacity-90" />
                  <div className="flex items-center justify-between px-4 pt-2">
                    <span className="text-[10px] font-cinema font-bold uppercase tracking-[0.2em] text-[#ffd43b]">
                      ✂ DRAG HERE TO RIP →
                    </span>
                    <span className="text-[10px] font-cinema font-bold text-white/80">
                      {Math.round(ripProgress)}%
                    </span>
                  </div>
                  {/* Live tear progress beam */}
                  <div
                    className="absolute bottom-0 left-0 h-1 bg-[#ffd43b] shadow-[0_0_12px_#ffd43b] transition-[width] duration-75"
                    style={{ width: `${ripProgress}%` }}
                  />
                </div>

                {/* Main Foil Booster Body */}
                <div
                  onClick={triggerOpenPack}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerOpenPack();
                    }
                  }}
                  aria-label="Open Indika Series 1 Collector Pack"
                  className="relative z-20 h-[383px] sm:h-[433px] rounded-b-md foil-pack-shell foil-pack-ready flex flex-col justify-between p-5 cursor-pointer overflow-hidden"
                >
                  {/* Dynamic Foil Specular Glare */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle 220px at ${packTilt.mx}% ${packTilt.my}%, rgba(255,255,255,0.34), transparent 68%)`,
                      mixBlendMode: "overlay",
                    }}
                  />

                  {/* Subtle Foil Crease Reflections */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-30"
                    style={{
                      background:
                        "linear-gradient(112deg, transparent 22%, rgba(255,255,255,0.35) 26%, transparent 31%, transparent 64%, rgba(255,255,255,0.22) 68%, transparent 74%)",
                    }}
                  />

                  {/* Pack Header Branding */}
                  <div className="relative z-10 text-center">
                    <div className="inline-block bg-[#ec1d24] border-2 border-white px-4 py-1 shadow-[0_6px_20px_rgba(0,0,0,0.5)]">
                      <span className="font-marvel text-3xl sm:text-4xl text-white tracking-tight leading-none">
                        INDIKA
                      </span>
                    </div>
                    <div className="mt-2 font-comic-display text-xl sm:text-2xl tracking-wider text-[#ffd43b] drop-shadow-[2px_2px_0_#000]">
                      UNIVERSE TRADING CARDS
                    </div>
                    <div className="text-[10px] font-cinema font-bold uppercase tracking-[0.26em] text-white/80">
                      PREMIER COLLECTOR EDITION
                    </div>
                  </div>

                  {/* Center Framed Artwork Preview inside Pack */}
                  <div className="relative z-10 mx-auto w-40 h-44 rounded-lg overflow-hidden border-[3px] border-[#ffd43b] shadow-[0_12px_28px_rgba(0,0,0,0.7)] rotate-[-2deg]">
                    <img
                      src="/marvel-assets/hero-builder.jpg"
                      alt="Series 1 Pack Art"
                      className="w-full h-full object-cover object-top"
                      draggable={false}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 inset-x-0 text-center font-comic-display text-sm tracking-wider text-[#ffd43b]">
                      6 SKILL FORMS
                    </div>
                  </div>

                  {/* Bottom Foil Stamp & Crimp */}
                  <div className="relative z-10 text-center space-y-2">
                    <div className="inline-block px-3 py-1 bg-black/70 border border-[#ffd43b]/70 text-[#ffd43b] text-[10px] font-cinema font-bold uppercase tracking-[0.18em]">
                      ★ 1 GUARANTEED HOLO FOIL INSIDE ★
                    </div>
                    <div className="h-4 -mx-5 -mb-5 foil-crimp opacity-90" />
                  </div>
                </div>

                {/* Golden Burst Flash When Ripping */}
                {stage === "ripping" && (
                  <div className="absolute top-12 inset-x-0 flex justify-center z-40 pointer-events-none">
                    <div
                      className="w-64 h-64 rounded-full animate-holo-burst"
                      style={{
                        background:
                          "radial-gradient(circle, #ffffff 0%, #ffd43b 35%, rgba(236,29,36,0.5) 65%, transparent 80%)",
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center gap-2">
              <button
                type="button"
                id="rip-pack-btn"
                onClick={triggerOpenPack}
                className="px-8 py-3.5 bg-[#ec1d24] hover:bg-[#ff2b33] text-white font-cinema font-bold text-sm uppercase tracking-[0.22em] shadow-[0_12px_36px_rgba(236,29,36,0.45)] transition hover:-translate-y-0.5 cursor-pointer"
              >
                Tear Open Pack
              </button>
              <span className="text-xs text-white/45 font-cinema">
                Swipe across the gold strip or click to rip open
              </span>
            </div>
          </div>
        )}

        {/* ── STAGE 2: ONE-BY-ONE CARD REVEAL STACK ───────────────────────── */}
        {stage === "revealing" && (
          <div className="flex flex-col items-center">
            {/* Holo Pull Banner for Card #6 */}
            <div className="h-10 mb-4 flex items-center justify-center">
              {activeCard.isHolo ? (
                <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#ffd43b] via-[#fff2a6] to-[#7df9ff] text-[#0a0a0c] font-cinema font-bold text-xs uppercase tracking-[0.22em] shadow-[0_0_32px_rgba(255,212,59,0.7)]">
                  ★ ULTRA RARE HOLOGRAPHIC PULL · CARD 6 OF 6 ★
                </div>
              ) : (
                <div className="text-xs font-cinema uppercase tracking-[0.26em] text-white/55">
                  CARD {currentIndex + 1} OF {CARDS.length} · MOVE CURSOR TO
                  TILT · CLICK STATS TO FLIP
                </div>
              )}
            </div>

            {/* Active Card Stage */}
            <div className="relative flex items-center justify-center">
              {/* Background stacked cards depth illusion */}
              {currentIndex < CARDS.length - 1 && (
                <>
                  <div className="hidden sm:block absolute w-[320px] aspect-[5/7] rounded-[14px] bg-[#1a1a22] border border-white/10 translate-x-5 translate-y-3 rotate-[4deg] opacity-45 pointer-events-none" />
                  <div className="hidden sm:block absolute w-[320px] aspect-[5/7] rounded-[14px] bg-[#1f1c24] border border-white/10 -translate-x-4 translate-y-2 rotate-[-3deg] opacity-35 pointer-events-none" />
                </>
              )}

              {/* Holographic Shockwave Aura when Card #6 appears */}
              {activeCard.isHolo && (
                <div
                  key={holoFlashKey}
                  className="absolute w-[420px] h-[420px] rounded-full animate-holo-burst pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,212,59,0.55) 32%, rgba(0,220,255,0.35) 58%, transparent 78%)",
                  }}
                />
              )}

              <div key={activeCard.id} className="relative z-10 animate-card-deal">
                <CollectorCard
                  card={activeCard}
                  flipped={Boolean(flippedMap[activeCard.id])}
                  onToggleFlip={() => toggleFlip(activeCard.id)}
                />
              </div>
            </div>

            {/* Card Stack Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => goToCard(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-30 disabled:pointer-events-none border border-white/15 text-white font-cinema text-xs font-semibold uppercase tracking-[0.18em] transition cursor-pointer"
              >
                ← Prev
              </button>

              <button
                type="button"
                onClick={() => toggleFlip(activeCard.id)}
                className="px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.16] border border-[#f5b942]/50 text-[#ffd43b] font-cinema text-xs font-bold uppercase tracking-[0.18em] transition cursor-pointer"
              >
                {flippedMap[activeCard.id] ? "Show Art Front ↻" : "Flip For Power Grid ↻"}
              </button>

              <button
                type="button"
                id="next-card-btn"
                onClick={handleNextCard}
                className={`px-6 py-2.5 font-cinema text-xs font-bold uppercase tracking-[0.2em] transition hover:-translate-y-0.5 cursor-pointer ${
                  currentIndex === CARDS.length - 2
                    ? "bg-gradient-to-r from-[#f59e0b] via-[#ffd43b] to-[#f59e0b] text-[#0a0a0c] shadow-[0_0_28px_rgba(255,212,59,0.55)]"
                    : "bg-[#ec1d24] hover:bg-[#ff2b33] text-white shadow-[0_10px_28px_rgba(236,29,36,0.4)]"
                }`}
              >
                {currentIndex === CARDS.length - 2
                  ? "Reveal Final Holo Card ★"
                  : currentIndex === CARDS.length - 1
                    ? "View All 6 Cards →"
                    : "Next Card →"}
              </button>
            </div>

            {/* Progress Card Dots */}
            <div className="mt-6 flex items-center gap-2">
              {CARDS.map((c, idx) => {
                const unlocked = idx <= maxRevealed;
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => goToCard(idx)}
                    title={unlocked ? `${c.title}` : "Locked card"}
                    className={`h-2.5 rounded-full transition-all ${
                      isCurrent
                        ? c.isHolo
                          ? "w-10 bg-[#ffd43b] shadow-[0_0_12px_#ffd43b]"
                          : "w-8 bg-[#ec1d24]"
                        : unlocked
                          ? "w-2.5 bg-white/45 hover:bg-white/75 cursor-pointer"
                          : "w-2.5 bg-white/15 cursor-not-allowed"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* ── STAGE 3: COLLECTOR'S BINDER GALLERY (ALL 6 CARDS) ───────────── */}
        {stage === "gallery" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-white/10">
              <div>
                <h3 className="font-comic-display text-2xl sm:text-3xl tracking-wider text-[#ffd43b]">
                  SERIES 1 COMPLETE · 6 / 6 PULLED
                </h3>
                <p className="text-xs sm:text-sm text-white/60 font-cinema">
                  Hover any card for 3D foil tilt · Click STATS to flip & inspect the Power Grid
                </p>
              </div>
              <button
                type="button"
                onClick={resetPack}
                className="px-5 py-2.5 bg-[#ec1d24] hover:bg-[#ff2b33] text-white font-cinema font-bold text-xs uppercase tracking-[0.2em] transition cursor-pointer"
              >
                Open Another Pack ↻
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {CARDS.map((card) => (
                <div key={card.id} className="flex flex-col items-center">
                  <CollectorCard
                    card={card}
                    flipped={Boolean(flippedMap[card.id])}
                    onToggleFlip={() => toggleFlip(card.id)}
                    compact
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
