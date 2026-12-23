"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import {
  loadComicImages,
  renderComicPage,
  SPREADS,
} from "../lib/comicPages";
import { playPageFlip } from "../lib/sound";

interface OriginsComicBookProps {
  soundEnabled: boolean;
}

const SHEET_COUNT = 5; // 5 double-sided sheets = 10 pages (Cover -> Spreads 1..4 -> Back Cover)
const BOOK_W = 2.28;
const BOOK_H = 3.14;
const SEG_X = 28;
const SEG_Y = 10;

interface SheetRig {
  pivot: THREE.Group;
  frontGeo: THREE.PlaneGeometry;
  backGeo: THREE.PlaneGeometry;
  frontBaseX: Float32Array;
  backBaseX: Float32Array;
  frontMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
  currentProgress: number; // 0 = right side, 1 = flipped to left side
}

function applyPageCurl(
  geo: THREE.PlaneGeometry,
  baseX: Float32Array,
  progress: number,
  isBack: boolean,
  zBias: number,
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  // Bell-curve curl intensity peaks mid-flip (progress = 0.5)
  const flipCurl = Math.sin(progress * Math.PI);
  // Subtle natural comic book spine arch even when open at rest
  const restArch = 0.045;
  const count = pos.count;

  for (let i = 0; i < count; i++) {
    const lx = baseX[i]; // 0 at spine -> BOOK_W at outer edge
    const u = Math.max(0, Math.min(1, lx / BOOK_W));
    // Realistic paper curl: lifts near the middle & tapers at spine
    const dynamicBend = flipCurl * 0.44 * Math.sin(u * Math.PI);
    const gentleBow = restArch * Math.sin(u * Math.PI);
    const zOffset = dynamicBend + gentleBow;

    // Slight horizontal foreshortening while curving so page width stays believable
    const foreshorten = 1 - flipCurl * 0.065 * Math.sin(u * Math.PI);
    pos.setX(i, lx * foreshorten);
    // Back mesh faces -Z (rotated Y by PI), so negate Z bend in its local coords
    pos.setZ(i, isBack ? -zOffset - zBias : zOffset + zBias);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export default function OriginsComicBook({ soundEnabled }: OriginsComicBookProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const targetSpreadRef = useRef(0);
  const soundRef = useRef(soundEnabled);

  const [spread, setSpread] = useState(0); // 0 = Cover, 1..4 = Inside Spreads, 5 = Back Cover
  const [ready, setReady] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [pagePreviews, setPagePreviews] = useState<string[]>([]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    targetSpreadRef.current = spread;
  }, [spread]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    // ── Three.js Scene Setup ──
    const scene = new THREE.Scene();

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, -0.35, 7.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting — collector's comic-shop warm spotlight + dramatic crimson rim
    const ambient = new THREE.AmbientLight(0xfff5e8, 0.88);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.45);
    keyLight.position.set(2.8, 4.2, 6.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xec1d24, 1.4, 18);
    rimLight.position.set(-4.5, 2.2, 3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x9ec5ff, 0.35);
    fillLight.position.set(-3.5, -2.0, 4.0);
    scene.add(fillLight);

    // Master book assembly group (moves smoothly to stay centered when closed vs open)
    const bookGroup = new THREE.Group();
    bookGroup.rotation.x = -0.14;
    scene.add(bookGroup);

    // Soft collector's shadow underneath the comic book
    const shadowGeo = new THREE.PlaneGeometry(BOOK_W * 2.5, BOOK_H * 1.24);
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext("2d")!;
    const sg = sctx.createRadialGradient(128, 128, 15, 128, 128, 124);
    sg.addColorStop(0, "rgba(0,0,0,0.72)");
    sg.addColorStop(0.65, "rgba(0,0,0,0.32)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadowPlane.position.set(0, -0.12, -0.35);
    bookGroup.add(shadowPlane);

    // Glossy silver saddle-stitch spine staples
    const stapleMat = new THREE.MeshStandardMaterial({
      color: 0xd9dce2,
      metalness: 0.9,
      roughness: 0.25,
    });
    [-0.95, 0.95].forEach((sy) => {
      const staple = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.24, 0.06),
        stapleMat,
      );
      staple.position.set(0, sy, 0.02);
      bookGroup.add(staple);
    });

    // Build 5 Double-Sided Curving Comic Sheets
    const sheets: SheetRig[] = [];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    for (let i = 0; i < SHEET_COUNT; i++) {
      const pivot = new THREE.Group();
      // Stack sheets neatly in Z so cover sits on top when closed
      pivot.position.z = (SHEET_COUNT - 1 - i) * 0.012;
      bookGroup.add(pivot);

      // Front face (x from 0 to BOOK_W)
      const frontGeo = new THREE.PlaneGeometry(BOOK_W, BOOK_H, SEG_X, SEG_Y);
      frontGeo.translate(BOOK_W / 2, 0, 0);
      const frontPos = frontGeo.attributes.position as THREE.BufferAttribute;
      const frontBaseX = new Float32Array(frontPos.count);
      for (let v = 0; v < frontPos.count; v++) {
        frontBaseX[v] = frontPos.getX(v);
      }

      // Back face (rotated PI around Y so outward normal points -Z, text reads cleanly!)
      const backGeo = new THREE.PlaneGeometry(BOOK_W, BOOK_H, SEG_X, SEG_Y);
      backGeo.rotateY(Math.PI);
      backGeo.translate(BOOK_W / 2, 0, 0);
      const backPos = backGeo.attributes.position as THREE.BufferAttribute;
      const backBaseX = new Float32Array(backPos.count);
      for (let v = 0; v < backPos.count; v++) {
        backBaseX[v] = backPos.getX(v);
      }

      const frontMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: i === 0 ? 0.28 : 0.42,
        metalness: i === 0 ? 0.08 : 0.02,
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: i === SHEET_COUNT - 1 ? 0.28 : 0.42,
        metalness: i === SHEET_COUNT - 1 ? 0.08 : 0.02,
      });

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      const backMesh = new THREE.Mesh(backGeo, backMat);
      pivot.add(frontMesh);
      pivot.add(backMesh);

      sheets.push({
        pivot,
        frontGeo,
        backGeo,
        frontBaseX,
        backBaseX,
        frontMat,
        backMat,
        currentProgress: 0,
      });
    }

    // Paint all 10 high-resolution comic pages asynchronously with real images
    const textures: THREE.CanvasTexture[] = [];
    loadComicImages().then((imgBank) => {
      if (disposed) return;
      const urls: string[] = [];

      for (let s = 0; s < SHEET_COUNT; s++) {
        const frontCanvas = renderComicPage(s * 2, imgBank);
        const backCanvas = renderComicPage(s * 2 + 1, imgBank);

        urls.push(frontCanvas.toDataURL("image/jpeg", 0.86));
        urls.push(backCanvas.toDataURL("image/jpeg", 0.86));

        const frontTex = new THREE.CanvasTexture(frontCanvas);
        frontTex.colorSpace = THREE.SRGBColorSpace;
        frontTex.anisotropy = Math.min(8, maxAniso);
        frontTex.needsUpdate = true;

        const backTex = new THREE.CanvasTexture(backCanvas);
        backTex.colorSpace = THREE.SRGBColorSpace;
        backTex.anisotropy = Math.min(8, maxAniso);
        backTex.needsUpdate = true;

        textures.push(frontTex, backTex);

        sheets[s].frontMat.map = frontTex;
        sheets[s].frontMat.needsUpdate = true;
        sheets[s].backMat.map = backTex;
        sheets[s].backMat.needsUpdate = true;
      }

      setPagePreviews(urls);
      setReady(true);
    });

    // Subtle pointer parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    // Responsive ResizeObserver
    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      // Pull camera slightly further on narrow viewports so full 2-page spread fits cleanly
      camera.position.z = w < 640 ? 9.8 : w < 900 ? 8.4 : 7.3;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    // ── Render Loop with Smooth Page Curl & Centering ──
    let currentBookX = -BOOK_W / 2;
    let lastTime = performance.now();

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetSpread = targetSpreadRef.current;

      // Center the book cleanly depending on Cover (0), Open Spread (1..4), or Back Cover (5)
      const desiredX =
        targetSpread === 0
          ? -BOOK_W * 0.5
          : targetSpread === SHEET_COUNT
            ? BOOK_W * 0.5
            : 0;
      currentBookX += (desiredX - currentBookX) * Math.min(1, dt * 6.5);
      bookGroup.position.x = currentBookX;

      // Smooth pointer parallax tilt
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);
      bookGroup.rotation.y = pointer.x * 0.14;
      bookGroup.rotation.x = -0.11 + pointer.y * 0.08;

      // Animate each sheet's flip angle, stacking depth, and vertex curl
      for (let i = 0; i < SHEET_COUNT; i++) {
        const sheet = sheets[i];
        const target = i < targetSpread ? 1 : 0;
        const speed = 5.8;
        sheet.currentProgress +=
          (target - sheet.currentProgress) * Math.min(1, dt * speed);
        if (Math.abs(target - sheet.currentProgress) < 0.0008) {
          sheet.currentProgress = target;
        }

        const p = sheet.currentProgress;
        // Rotate around spine: 0 -> -Math.PI (tiny fan angle when stacked so no z-fighting)
        const restRight = -i * 0.006;
        const restLeft = -Math.PI + (SHEET_COUNT - 1 - i) * 0.006;
        sheet.pivot.rotation.y = restRight + (restLeft - restRight) * p;

        // Smoothly re-order Z stack height across the flip so top page stays on top on BOTH sides!
        const zRight = (SHEET_COUNT - 1 - i) * 0.014;
        const zLeft = i * 0.014;
        const flipLift = Math.sin(p * Math.PI) * 0.12;
        sheet.pivot.position.z = zRight + (zLeft - zRight) * p + flipLift;

        // Deform vertices for genuine 3D curved paper flip
        applyPageCurl(sheet.frontGeo, sheet.frontBaseX, p, false, 0.002);
        applyPageCurl(sheet.backGeo, sheet.backBaseX, p, true, 0.002);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      textures.forEach((t) => t.dispose());
      shadowTex.dispose();
      shadowGeo.dispose();
      stapleMat.dispose();
      sheets.forEach((s) => {
        s.frontGeo.dispose();
        s.backGeo.dispose();
        s.frontMat.dispose();
        s.backMat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  const flipTo = (nextSpread: number) => {
    const clamped = Math.max(0, Math.min(SHEET_COUNT, nextSpread));
    if (clamped !== spread) {
      setSpread(clamped);
      playPageFlip(soundEnabled);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX > 0.5) {
      flipTo(spread + 1);
    } else {
      flipTo(spread - 1);
    }
  };

  const currentMeta = SPREADS[spread];

  // Determine which page images correspond to the current spread for the Zoom Reader
  const readerPages: number[] =
    spread === 0
      ? [0]
      : spread === SHEET_COUNT
        ? [9]
        : [spread * 2 - 1, spread * 2];

  return (
    <section
      id="origins-comic"
      className="relative scroll-mt-20 py-24 sm:py-28 px-5 sm:px-8 border-t border-white/10 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 75% 55% at 50% 40%, rgba(245, 185, 66, 0.09) 0%, #07070b 70%)",
      }}
    >
      <div className="absolute inset-0 marvel-halftone opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ffd43b] text-[#0a0a0c] font-cinema text-[11px] font-bold uppercase tracking-[0.22em] mb-4">
            <span>THREE.JS INTERACTIVE 3D COMIC</span>
            <span>·</span>
            <span>ISSUE #1</span>
          </div>
          <h2
            className="font-marvel uppercase text-white tracking-tight leading-[0.95]"
            style={{ fontSize: "clamp(2.6rem, 7vw, 4.8rem)" }}
          >
            INDIKA: ORIGINS #1
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#b8b4ac] font-cinema">
            Flip through a real 3D Marvel-style comic book telling the playful
            origin story — from the day Indika got his name to the projects he
            built across the web.
          </p>
        </div>

        {/* 3D WebGL Comic Book Stage */}
        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#131118] via-[#0c0b10] to-[#08080c] shadow-[0_32px_90px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Top Comic HUD Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-white/10 bg-black/45">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#ec1d24] text-white font-marvel text-xs px-2 py-0.5 tracking-wider">
                {currentMeta.label}
              </span>
              <span className="font-cinema text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                {currentMeta.chapter}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-[11px] font-cinema text-white/45">
                Click left / right page to flip
              </span>
              <button
                type="button"
                onClick={() => setReaderOpen(true)}
                disabled={!ready}
                className="px-3 py-1 bg-white/[0.08] hover:bg-[#ffd43b] hover:text-[#0a0a0c] text-white text-[11px] font-cinema font-bold uppercase tracking-[0.16em] rounded transition cursor-pointer disabled:opacity-40"
              >
                Zoom Reader ⤢
              </button>
            </div>
          </div>

          {/* Three.js Canvas Mount */}
          <div
            ref={mountRef}
            onClick={handleCanvasClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") flipTo(spread + 1);
              if (e.key === "ArrowLeft") flipTo(spread - 1);
            }}
            aria-label="Interactive 3D Origins Comic Book. Click right half to turn to next page or left half to turn back."
            className="relative w-full h-[430px] sm:h-[540px] md:h-[600px] cursor-pointer"
          />

          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-xs pointer-events-none">
              <span className="font-comic-display text-2xl tracking-wider text-[#ffd43b]">
                INKING ISSUE #1...
              </span>
            </div>
          )}

          {/* Subtle Left / Right Hover Affordance Arrows */}
          {spread > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                flipTo(spread - 1);
              }}
              aria-label="Previous comic page"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/65 hover:bg-[#ec1d24] border border-white/20 text-white flex items-center justify-center text-lg transition cursor-pointer"
            >
              ←
            </button>
          )}
          {spread < SHEET_COUNT && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                flipTo(spread + 1);
              }}
              aria-label="Next comic page"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/65 hover:bg-[#ec1d24] border border-white/20 text-white flex items-center justify-center text-lg transition cursor-pointer"
            >
              →
            </button>
          )}

          {/* Bottom Navigation Bar + Live Project Links for Current Spread */}
          <div className="px-5 py-4 border-t border-white/10 bg-black/55 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Chapter Jump Pills */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {SPREADS.map((s) => (
                <button
                  key={s.index}
                  type="button"
                  onClick={() => flipTo(s.index)}
                  className={`px-3 py-1.5 text-[11px] font-cinema font-bold uppercase tracking-[0.14em] transition cursor-pointer ${
                    spread === s.index
                      ? "bg-[#ec1d24] text-white"
                      : "bg-white/[0.06] hover:bg-white/[0.14] text-white/65"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Contextual Project Launch Links */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {currentMeta.projects.length > 0 ? (
                <>
                  <span className="text-[10px] font-cinema uppercase tracking-[0.18em] text-[#ffd43b] mr-1">
                    Featured:
                  </span>
                  {currentMeta.projects.map((proj) =>
                    proj.external ? (
                      <a
                        key={proj.name}
                        href={proj.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-[#ffd43b] hover:bg-white text-[#0a0a0c] font-cinema font-bold text-xs uppercase tracking-wider transition"
                      >
                        {proj.name} ↗
                      </a>
                    ) : (
                      <Link
                        key={proj.name}
                        href={proj.href}
                        className="px-3 py-1 bg-[#ffd43b] hover:bg-white text-[#0a0a0c] font-cinema font-bold text-xs uppercase tracking-wider transition"
                      >
                        {proj.name} →
                      </Link>
                    ),
                  )}
                </>
              ) : (
                <button
                  type="button"
                  id="open-comic-btn"
                  onClick={() => flipTo(spread < SHEET_COUNT ? spread + 1 : 0)}
                  className="px-5 py-2 bg-[#ec1d24] hover:bg-[#ff2b33] text-white font-cinema font-bold text-xs uppercase tracking-[0.2em] transition cursor-pointer"
                >
                  {spread === 0 ? "Open Issue #1 →" : "Flip Next Page →"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Crisp Fullscreen Close-Up Reader Modal */}
      {readerOpen && pagePreviews.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setReaderOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white">
              <span className="font-comic-display text-2xl tracking-wider text-[#ffd43b]">
                {currentMeta.chapter} ({currentMeta.label})
              </span>
              <button
                type="button"
                onClick={() => setReaderOpen(false)}
                className="px-4 py-1.5 bg-[#ec1d24] hover:bg-[#ff2b33] text-white font-cinema font-bold text-xs uppercase tracking-[0.18em] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div
              className={`grid gap-3 w-full max-h-[76vh] ${
                readerPages.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 max-w-md mx-auto"
              }`}
            >
              {readerPages.map((pIdx) => (
                <img
                  key={pIdx}
                  src={pagePreviews[pIdx]}
                  alt={`Indika Origins page ${pIdx + 1}`}
                  className="w-full h-auto max-h-[74vh] object-contain rounded border-2 border-white/20 shadow-2xl"
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={spread === 0}
                onClick={() => flipTo(spread - 1)}
                className="px-5 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white font-cinema text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={spread === SHEET_COUNT}
                onClick={() => flipTo(spread + 1)}
                className="px-5 py-2 bg-[#ec1d24] hover:bg-[#ff2b33] disabled:opacity-30 text-white font-cinema text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
