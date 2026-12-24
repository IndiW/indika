"use client";

import React, { useEffect, useRef, useState } from "react";
import { playThanosSnap, playTimeStoneRewind } from "../lib/sound";

type SnapState = "ready" | "charging" | "snapped" | "survived";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  delay: number;
  color: string;
}

interface ThanosSnapGameProps {
  soundEnabled: boolean;
}

function unbiasedCoinFlip(): boolean {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return (arr[0] & 1) === 1;
  }
  return Math.random() < 0.5;
}

export default function ThanosSnapGame({ soundEnabled }: ThanosSnapGameProps) {
  const [snapState, setSnapState] = useState<SnapState>("ready");
  const [flashKey, setFlashKey] = useState(0);
  const [stats, setStats] = useState({ snapped: 0, survived: 0 });
  const [rewinding, setRewinding] = useState(false);

  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  // Particle engine for both Dust Disintegration (snapped) and Golden Embers (survived)
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    cancelAnimationFrame(rafRef.current);

    if (snapState === "ready" || snapState === "charging") {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const particles: DustParticle[] = [];

    if (snapState === "snapped") {
      // Spawn dense grid of disintegrating ash particles sweeping left-to-right across the visitor pass
      const colors = ["#d4cfc4", "#9e988d", "#6e685f", "#c89d54", "#47423c"];
      const cols = 48;
      const rows = 28;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = (c / cols) * w * 0.84 + w * 0.08 + (Math.random() - 0.5) * 6;
          const py = (r / rows) * h * 0.72 + h * 0.14 + (Math.random() - 0.5) * 6;
          // Right side starts disintegrating first, sweeping leftward!
          const distFromRight = 1 - c / cols;
          particles.push({
            x: px,
            y: py,
            vx: 1.2 + Math.random() * 3.4,
            vy: -0.7 - Math.random() * 1.9,
            size: 1.8 + Math.random() * 3.1,
            alpha: 0.92,
            decay: 0.008 + Math.random() * 0.011,
            delay: distFromRight * 42 + Math.random() * 16,
            color: colors[(r * 7 + c * 3) % colors.length],
          });
        }
      }
    } else if (snapState === "survived") {
      // Radiant golden embers drifting upward triumphantly
      const colors = ["#ffd43b", "#f5b942", "#fff3b0", "#ff9f43"];
      for (let i = 0; i < 140; i++) {
        particles.push({
          x: Math.random() * w,
          y: h * (0.4 + Math.random() * 0.6),
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.1 - Math.random() * 2.4,
          size: 1.5 + Math.random() * 3.5,
          alpha: 0.95,
          decay: 0.006 + Math.random() * 0.009,
          delay: Math.random() * 24,
          color: colors[i % colors.length],
        });
      }
    }

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.alpha <= 0) continue;
        alive++;

        if (frame >= p.delay) {
          p.x += p.vx;
          p.y += p.vy;
          if (snapState === "snapped") {
            p.vx *= 1.014;
            p.vy -= 0.015;
            p.x += Math.sin(frame * 0.08 + i) * 0.45;
          }
          p.alpha -= p.decay;
        }

        if (p.alpha > 0) {
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (alive > 0) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [snapState]);

  const handleSnap = () => {
    if (snapState === "charging") return;

    setSnapState("charging");

    window.setTimeout(() => {
      const wasSnapped = unbiasedCoinFlip();
      setFlashKey((k) => k + 1);
      playThanosSnap(soundEnabled, wasSnapped);
      setSnapState(wasSnapped ? "snapped" : "survived");
      setStats((prev) => ({
        snapped: prev.snapped + (wasSnapped ? 1 : 0),
        survived: prev.survived + (wasSnapped ? 0 : 1),
      }));
    }, 540);
  };

  const handleTimeStoneRewind = () => {
    if (rewinding) return;
    setRewinding(true);
    playTimeStoneRewind(soundEnabled);
    window.setTimeout(() => {
      setSnapState("ready");
      setRewinding(false);
    }, 480);
  };

  const isSnappedPose = snapState === "snapped" || snapState === "survived";
  const isCharging = snapState === "charging";

  return (
    <section
      id="thanos-snap"
      className="relative scroll-mt-20 py-24 sm:py-28 px-5 sm:px-8 border-t border-white/10 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 80% 58% at 50% 35%, rgba(217, 119, 6, 0.16) 0%, rgba(120, 22, 16, 0.12) 45%, #070709 80%)",
      }}
    >
      {/* Snap Impact Flash */}
      {flashKey > 0 && (snapState === "snapped" || snapState === "survived") && (
        <div
          key={flashKey}
          className="fixed inset-0 z-50 pointer-events-none animate-snap-flash"
          style={{
            background:
              "radial-gradient(circle at center, #ffffff 0%, #ffe699 35%, rgba(245,158,11,0.4) 70%, transparent 100%)",
          }}
        />
      )}

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#d97706] text-[#0a0a0c] font-cinema text-[11px] font-bold uppercase tracking-[0.22em] mb-4">
            <span>MINI-GAME</span>
            <span>·</span>
            <span>50 / 50 FATE</span>
          </div>
          <h2
            className="font-marvel uppercase text-white tracking-tight leading-[0.95]"
            style={{ fontSize: "clamp(2.6rem, 7vw, 4.8rem)" }}
          >
            THE INFINITY SNAP
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#b8b4ac] font-cinema">
            Half of all visitors vanish into dust. Half survive to see another
            deploy. Click the Gauntlet to test your 50/50 fate.
          </p>
        </div>

        {/* Main Interactive Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Articulated Forged-Gold Infinity Gauntlet */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <button
              type="button"
              id="thanos-gauntlet-btn"
              onClick={
                snapState === "ready" ? handleSnap : handleTimeStoneRewind
              }
              aria-label={
                snapState === "ready"
                  ? "Snap the Infinity Gauntlet"
                  : "Rewind with the Time Stone"
              }
              className={`group relative w-[260px] sm:w-[290px] h-[340px] sm:h-[370px] flex items-center justify-center focus:outline-none cursor-pointer ${
                isCharging ? "animate-gauntlet-charge" : ""
              }`}
            >
              {/* Ambient Cosmic Halo Behind Gauntlet */}
              <div
                className="absolute inset-4 rounded-full transition-all duration-500 pointer-events-none"
                style={{
                  background: isCharging
                    ? "radial-gradient(circle, rgba(255,230,128,0.55) 0%, rgba(236,29,36,0.28) 50%, transparent 72%)"
                    : snapState === "snapped"
                      ? "radial-gradient(circle, rgba(160,150,140,0.22) 0%, transparent 70%)"
                      : "radial-gradient(circle, rgba(245,185,66,0.25) 0%, rgba(180,83,9,0.12) 48%, transparent 72%)",
                }}
              />

              {/* Time Stone Green Mystic Rune Ring when rewinding */}
              {rewinding && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <svg
                    viewBox="0 0 260 260"
                    className="w-64 h-64 animate-time-rune"
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r="112"
                      fill="none"
                      stroke="#22c55e"
                      strokeWidth="3"
                      strokeDasharray="10 6"
                    />
                    <rect
                      x="52"
                      y="52"
                      width="156"
                      height="156"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="2.5"
                      transform="rotate(45 130 130)"
                    />
                    <rect
                      x="52"
                      y="52"
                      width="156"
                      height="156"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              )}

              {/* Sculpted Articulated Infinity Gauntlet SVG */}
              <svg
                viewBox="0 0 280 360"
                className="relative z-10 w-full h-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-[1.03]"
              >
                <defs>
                  <linearGradient id="uruGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="28%" stopColor="#d99b26" />
                    <stop offset="62%" stopColor="#925e12" />
                    <stop offset="100%" stopColor="#4f3108" />
                  </linearGradient>
                  <linearGradient id="uruGoldLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fff3b0" />
                    <stop offset="50%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#854d0e" />
                  </linearGradient>
                  <linearGradient id="uruDark" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b2406" />
                    <stop offset="50%" stopColor="#71480d" />
                    <stop offset="100%" stopColor="#2a1904" />
                  </linearGradient>
                </defs>

                {/* Forearm Gauntlet Cuff */}
                <path
                  d="M84 226 L196 226 L208 338 Q140 354 72 338 Z"
                  fill="url(#uruGold)"
                  stroke="#241504"
                  strokeWidth="4"
                />
                {/* Ornate Cuff Armor Ribs */}
                <path
                  d="M82 252 Q140 264 198 252"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="3"
                  opacity="0.7"
                />
                <path
                  d="M78 286 Q140 300 202 286"
                  fill="none"
                  stroke="#3b2406"
                  strokeWidth="4"
                />
                <path
                  d="M75 316 Q140 330 205 316"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  opacity="0.55"
                />
                {/* Central Cuff Ridge */}
                <path
                  d="M140 228 L140 344"
                  stroke="#3b2406"
                  strokeWidth="3.5"
                />

                {/* Back Fingers (Ring & Pinky — curled into fist) */}
                <rect
                  x="166"
                  y="98"
                  width="28"
                  height="64"
                  rx="12"
                  fill="url(#uruDark)"
                  stroke="#241504"
                  strokeWidth="3.5"
                />
                <rect
                  x="192"
                  y="112"
                  width="24"
                  height="56"
                  rx="11"
                  fill="url(#uruDark)"
                  stroke="#241504"
                  strokeWidth="3.5"
                />

                {/* Index Finger (Raised slightly for snap) */}
                <g
                  style={{
                    transformOrigin: "106px 140px",
                    transform: isSnappedPose
                      ? "rotate(-16deg) translate(-4px, -6px)"
                      : "rotate(-4deg)",
                    transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <rect
                    x="86"
                    y="44"
                    width="30"
                    height="98"
                    rx="14"
                    fill="url(#uruGoldLight)"
                    stroke="#241504"
                    strokeWidth="4"
                  />
                  <line
                    x1="88"
                    y1="78"
                    x2="114"
                    y2="78"
                    stroke="#4f3108"
                    strokeWidth="3"
                  />
                  <line
                    x1="88"
                    y1="106"
                    x2="114"
                    y2="106"
                    stroke="#4f3108"
                    strokeWidth="3"
                  />
                </g>

                {/* Middle Finger — THE SNAPPING FINGER! */}
                <g
                  style={{
                    transformOrigin: "140px 145px",
                    transform: isCharging
                      ? "rotate(-10deg) translate(-6px, 8px)"
                      : isSnappedPose
                        ? "rotate(42deg) translate(22px, 34px)"
                        : "rotate(-6deg) translate(-2px, 2px)",
                    transition: "transform 0.16s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <rect
                    x="123"
                    y="32"
                    width="32"
                    height="108"
                    rx="15"
                    fill="url(#uruGoldLight)"
                    stroke="#241504"
                    strokeWidth="4"
                  />
                  <line
                    x1="125"
                    y1="68"
                    x2="153"
                    y2="68"
                    stroke="#4f3108"
                    strokeWidth="3"
                  />
                  <line
                    x1="125"
                    y1="100"
                    x2="153"
                    y2="100"
                    stroke="#4f3108"
                    strokeWidth="3"
                  />
                </g>

                {/* Main Sculpted Hand / Knuckle Plate */}
                <path
                  d="M78 148 Q76 124 104 122 L192 124 Q216 128 214 156 L202 228 L82 228 Z"
                  fill="url(#uruGold)"
                  stroke="#241504"
                  strokeWidth="4"
                />
                {/* Knuckle Ridge Highlights */}
                <path
                  d="M84 146 Q146 136 208 148"
                  fill="none"
                  stroke="#fff3b0"
                  strokeWidth="3"
                  opacity="0.7"
                />

                {/* Articulated Thumb (Snaps across!) + TIME STONE */}
                <g
                  style={{
                    transformOrigin: "84px 190px",
                    transform: isCharging
                      ? "rotate(16deg) translate(10px, -6px)"
                      : isSnappedPose
                        ? "rotate(-18deg) translate(-6px, -10px)"
                        : "rotate(10deg) translate(4px, -2px)",
                    transition: "transform 0.16s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  <path
                    d="M78 206 C42 184 44 134 74 108 C92 94 114 108 106 130 L96 184 Z"
                    fill="url(#uruGoldLight)"
                    stroke="#241504"
                    strokeWidth="4"
                  />
                  {/* TIME STONE (Emerald Green on Thumb!) */}
                  <ellipse
                    cx="78"
                    cy="154"
                    rx="11"
                    ry="14"
                    fill="#22c55e"
                    stroke="#fef08a"
                    strokeWidth="2.5"
                    className="infinity-stone-glow"
                    style={{ color: "#22c55e" }}
                  />
                </g>

                {/* ── THE 5 BACK-OF-HAND INFINITY STONES ── */}
                {/* 1. POWER STONE (Magenta-Violet) */}
                <ellipse
                  cx="102"
                  cy="148"
                  rx="10"
                  ry="12"
                  fill="#d946ef"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  className="infinity-stone-glow"
                  style={{ color: "#d946ef", animationDelay: "0.1s" }}
                />
                {/* 2. SPACE STONE (Electric Blue) */}
                <ellipse
                  cx="132"
                  cy="144"
                  rx="10.5"
                  ry="13"
                  fill="#3b82f6"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  className="infinity-stone-glow"
                  style={{ color: "#3b82f6", animationDelay: "0.35s" }}
                />
                {/* 3. REALITY STONE (Crimson Red) */}
                <ellipse
                  cx="162"
                  cy="146"
                  rx="10.5"
                  ry="13"
                  fill="#ef4444"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  className="infinity-stone-glow"
                  style={{ color: "#ef4444", animationDelay: "0.6s" }}
                />
                {/* 4. SOUL STONE (Molten Orange) */}
                <ellipse
                  cx="191"
                  cy="152"
                  rx="10"
                  ry="12"
                  fill="#f97316"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  className="infinity-stone-glow"
                  style={{ color: "#f97316", animationDelay: "0.85s" }}
                />
                {/* 5. MIND STONE (Large Centerpiece Gold) */}
                <ellipse
                  cx="146"
                  cy="188"
                  rx="16"
                  ry="19"
                  fill="#fde047"
                  stroke="#fffbeb"
                  strokeWidth="3"
                  className="infinity-stone-glow"
                  style={{ color: "#fde047", animationDelay: "0.2s" }}
                />

                {/* Snap Spark Starburst at Finger Contact Point! */}
                {(isCharging || isSnappedPose) && (
                  <g transform="translate(115, 76)">
                    <path
                      d="M0 -34 L7 -7 L34 0 L7 7 L0 34 L-7 7 L-34 0 L-7 -7 Z"
                      fill="#ffffff"
                      opacity={isCharging ? 0.95 : 0.7}
                    />
                    <circle
                      cx="0"
                      cy="0"
                      r={isCharging ? 18 : 11}
                      fill="#ffd43b"
                      opacity="0.7"
                    />
                  </g>
                )}
              </svg>
            </button>

            {/* Primary Action Button */}
            <div className="mt-4 flex flex-col items-center gap-2">
              {snapState === "ready" ? (
                <button
                  type="button"
                  id="snap-trigger-btn"
                  onClick={handleSnap}
                  className="px-8 py-3.5 bg-gradient-to-r from-[#b45309] via-[#f59e0b] to-[#d97706] hover:brightness-110 text-[#0a0a0c] font-cinema font-extrabold text-sm uppercase tracking-[0.22em] shadow-[0_12px_36px_rgba(245,158,11,0.4)] transition hover:-translate-y-0.5 cursor-pointer"
                >
                  Snap Your Fingers
                </button>
              ) : snapState === "charging" ? (
                <div className="px-8 py-3.5 bg-[#f59e0b]/20 border border-[#f59e0b] text-[#ffd43b] font-cinema font-bold text-sm uppercase tracking-[0.24em]">
                  Channeling All 6 Stones...
                </div>
              ) : (
                <button
                  type="button"
                  id="time-stone-btn"
                  onClick={handleTimeStoneRewind}
                  className="px-7 py-3.5 bg-[#15803d] hover:bg-[#16a34a] text-white font-cinema font-bold text-xs sm:text-sm uppercase tracking-[0.2em] shadow-[0_0_28px_rgba(34,197,94,0.45)] transition hover:-translate-y-0.5 cursor-pointer"
                >
                  ↺ Use Time Stone · Flip Again
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Fate Result Stage + Disintegrating Earth-616 Visitor Pass */}
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl border border-white/10 bg-[#0d0d12]/90 p-6 sm:p-8 min-h-[340px] flex flex-col justify-between overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.7)]">
              {/* Real HTML5 Canvas Dust / Ember Overlay */}
              <canvas
                ref={dustCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-20"
              />

              {/* Visitor Pass Card (Disintegrates smoothly if snapped!) */}
              <div
                className={`relative z-10 rounded-xl border-2 p-5 transition-all duration-1000 ${
                  snapState === "snapped"
                    ? "opacity-15 scale-[0.96] blur-[2px] border-white/10 bg-white/[0.02]"
                    : snapState === "survived"
                      ? "opacity-100 border-[#ffd43b] bg-gradient-to-br from-[#1f180b] to-[#111015] shadow-[0_0_40px_rgba(255,212,59,0.18)]"
                      : "opacity-100 border-white/15 bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[10px] font-cinema font-bold uppercase tracking-[0.25em] text-[#f5b942]">
                      EARTH-616 VISITOR CREDENTIAL
                    </div>
                    <div className="font-marvel text-2xl tracking-wide text-white">
                      TRUE BELIEVER #616
                    </div>
                  </div>

                  {/* Dynamic Status Stamp */}
                  <div
                    className={`px-3 py-1 font-cinema font-bold text-[11px] uppercase tracking-[0.2em] border ${
                      snapState === "snapped"
                        ? "border-white/25 text-white/40 line-through"
                        : snapState === "survived"
                          ? "border-[#ffd43b] bg-[#ffd43b] text-[#0a0a0c]"
                          : "border-white/20 text-white/60"
                    }`}
                  >
                    {snapState === "snapped"
                      ? "TURNED TO DUST"
                      : snapState === "survived"
                        ? "SPARED · SURVIVOR"
                        : "FATE PENDING"}
                  </div>
                </div>

                {/* Big Fate Outcome Typography */}
                <div className="py-6 text-center">
                  {snapState === "ready" && (
                    <>
                      <p className="font-comic-display text-3xl sm:text-4xl tracking-wider text-white/90">
                        &ldquo;DREAD IT. RUN FROM IT. DESTINY ARRIVES ALL THE SAME.&rdquo;
                      </p>
                      <p className="mt-2 text-xs sm:text-sm text-white/50 font-cinema">
                        Press the Infinity Gauntlet to roll a true 50/50 coin flip.
                      </p>
                    </>
                  )}

                  {snapState === "charging" && (
                    <p className="font-marvel text-4xl sm:text-5xl tracking-wider text-[#ffd43b] uppercase">
                      I AM INEVITABLE...
                    </p>
                  )}

                  {snapState === "snapped" && (
                    <div className="space-y-2">
                      <h3
                        id="snap-outcome-title"
                        className="font-marvel text-4xl sm:text-6xl uppercase tracking-tight text-white/85"
                      >
                        YOU WOULD HAVE BEEN SNAPPED.
                      </h3>
                      <p className="font-cinema text-sm sm:text-base text-white/60 max-w-md mx-auto">
                        Mr. Stark, I don&rsquo;t feel so good... You were turned to
                        dust inside the Soul Stone for the balance of the
                        universe.
                      </p>
                    </div>
                  )}

                  {snapState === "survived" && (
                    <div className="space-y-2">
                      <h3
                        id="snap-outcome-title"
                        className="font-marvel text-4xl sm:text-6xl uppercase tracking-tight text-[#ffd43b]"
                      >
                        YOU WOULD HAVE SURVIVED THE SNAP.
                      </h3>
                      <p className="font-cinema text-sm sm:text-base text-[#e6dfd1] max-w-md mx-auto">
                        You were spared by Thanos. Earth&rsquo;s Mightiest Builders
                        still need you to ship the next big thing.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Playful Balance Tally Footer */}
              <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-cinema uppercase tracking-[0.18em] text-white/55">
                <div className="flex items-center gap-4">
                  <span>
                    Snapped:{" "}
                    <strong className="text-white">{stats.snapped}</strong>
                  </span>
                  <span>
                    Survived:{" "}
                    <strong className="text-[#ffd43b]">{stats.survived}</strong>
                  </span>
                </div>
                <span className="text-white/40">
                  {stats.snapped + stats.survived === 0
                    ? "50% ODDS · CRYPTO-RANDOM"
                    : stats.snapped === stats.survived
                      ? "PERFECTLY BALANCED"
                      : `${Math.round(
                          (stats.survived / (stats.snapped + stats.survived)) *
                            100,
                        )}% SURVIVAL RATE`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
