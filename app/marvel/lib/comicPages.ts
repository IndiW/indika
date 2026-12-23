// High-resolution HTML5 Canvas comic book page painter for the Three.js 3D
// "INDIKA: ORIGINS #1" comic book. Generates authentic Marvel-style covers,
// comic panels, speech bubbles, yellow narrator boxes, Ben-Day halftone textures,
// and custom vector comic illustrations composited with our artwork.

export const PAGE_W = 768;
export const PAGE_H = 1056;

export interface SpreadMeta {
  index: number;
  label: string;
  chapter: string;
  projects: { name: string; href: string; external?: boolean }[];
}

export const SPREADS: SpreadMeta[] = [
  {
    index: 0,
    label: "COVER",
    chapter: "INDIKA: ORIGINS #1",
    projects: [],
  },
  {
    index: 1,
    label: "PAGES 2–3",
    chapter: "CH. 1 · ORIGINS & ZERO TO ONE",
    projects: [],
  },
  {
    index: 2,
    label: "PAGES 4–5",
    chapter: "CH. 2 · WIJELAW, DR. KEMI & ATHENA",
    projects: [
      { name: "Wijelaw", href: "https://wijelaw.com", external: true },
      { name: "Dr. Kemi", href: "https://drkemi.ca", external: true },
      { name: "Athena", href: "/athena" },
    ],
  },
  {
    index: 3,
    label: "PAGES 6–7",
    chapter: "CH. 3 · PUZZLES & CHAOS LABS",
    projects: [
      { name: "Flashcards", href: "/flashcards" },
      { name: "Optomdle", href: "https://optodle.com", external: true },
      { name: "SystemDesigndle", href: "/system-design-dle" },
      { name: "Duck Duck Goose", href: "/duck-duck-goose" },
      { name: "Color Hunt Wheel", href: "/color-hunt-wheel" },
    ],
  },
  {
    index: 4,
    label: "PAGES 8–9",
    chapter: "EPILOGUE · AI FRONTIER & BULLPEN",
    projects: [
      { name: "GitHub · IndiW", href: "https://github.com/IndiW", external: true },
      {
        name: "LinkedIn",
        href: "https://www.linkedin.com/in/indika-wijesundera/",
        external: true,
      },
    ],
  },
  {
    index: 5,
    label: "BACK COVER",
    chapter: "ISSUE #1 · COLLECTOR AD",
    projects: [
      { name: "Back to Canvas", href: "/" },
      { name: "GitHub · IndiW", href: "https://github.com/IndiW", external: true },
    ],
  },
];

type ImageBank = Record<string, HTMLImageElement>;

const IMAGE_SOURCES: Record<string, string> = {
  builder: "/marvel-assets/hero-builder.jpg",
  backend: "/marvel-assets/hero-backend.jpg",
  inventor: "/marvel-assets/hero-inventor.jpg",
  ai: "/marvel-assets/hero-ai.jpg",
  web: "/marvel-assets/hero-web.jpg",
  creative: "/marvel-assets/hero-creative.jpg",
  introCoding: "/marvel-assets/intro-coding.jpg",
  introTeam: "/marvel-assets/intro-team.jpg",
  introInventing: "/marvel-assets/intro-inventing.jpg",
  panelCoding: "/marvel-assets/panel-coding.jpg",
  panelBugfight: "/marvel-assets/panel-bugfight.jpg",
  panelBlueprint: "/marvel-assets/panel-blueprint.jpg",
  panelLaunch: "/marvel-assets/panel-launch.jpg",
};

export async function loadComicImages(): Promise<ImageBank> {
  const bank: ImageBank = {};
  const entries = Object.entries(IMAGE_SOURCES);
  await Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            bank[key] = img;
            resolve();
          };
          img.onerror = () => resolve();
          img.src = src;
        }),
    ),
  );
  return bank;
}

// ── Canvas Comic Drawing Primitives ──────────────────────────────────────────

function drawPaperBase(ctx: CanvasRenderingContext2D, tint = "#f6eed8") {
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Subtle vintage newsprint speckles
  ctx.fillStyle = "rgba(80, 56, 28, 0.045)";
  for (let y = 0; y < PAGE_H; y += 16) {
    for (let x = 0; x < PAGE_W; x += 16) {
      if ((x * 7 + y * 13) % 5 === 0) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
}

function drawHalftoneOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color = "rgba(0,0,0,0.08)",
  step = 10,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = color;
  for (let py = y; py < y + h; py += step) {
    const offset = ((py / step) % 2) * (step / 2);
    for (let px = x + offset; px < x + w; px += step) {
      ctx.beginPath();
      ctx.arc(px, py, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  alignY = 0.25,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let dw = w;
    let dh = h;
    let dx = x;
    let dy = y;
    if (imgRatio > boxRatio) {
      dh = h;
      dw = h * imgRatio;
      dx = x - (dw - w) * 0.5;
    } else {
      dw = w;
      dh = w / imgRatio;
      dy = y - (dh - h) * alignY;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#1d2230");
    g.addColorStop(1, "#5c1118");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawPanelFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lineWidth = 5,
) {
  ctx.save();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCaptionBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  bg = "#ffd43b",
) {
  ctx.save();
  ctx.font = "700 20px 'Comic Neue', 'Arial Narrow', sans-serif";
  const padX = 14;
  const padY = 10;
  const lines = wrapText(ctx, text.toUpperCase(), maxWidth - padX * 2);
  const lineH = 25;
  const boxH = lines.length * lineH + padY * 2 - 4;

  // Hard comic ink shadow
  ctx.fillStyle = "#0a0a0c";
  ctx.fillRect(x + 4, y + 4, maxWidth, boxH);

  ctx.fillStyle = bg;
  ctx.fillRect(x, y, maxWidth, boxH);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x, y, maxWidth, boxH);

  ctx.fillStyle = "#0a0a0c";
  ctx.textBaseline = "top";
  lines.forEach((ln, i) => {
    ctx.fillText(ln, x + padX, y + padY + i * lineH);
  });
  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tailTargetX: number,
  tailTargetY: number,
) {
  ctx.save();
  // Tail
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy + ry * 0.55);
  ctx.lineTo(tailTargetX, tailTargetY);
  ctx.lineTo(cx + 16, cy + ry * 0.55);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Ellipse body
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Cover interior seam between tail and bubble
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.font = "700 19px 'Comic Neue', sans-serif";
  ctx.fillStyle = "#0a0a0c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrapText(ctx, text, rx * 1.62);
  const lineH = 23;
  const startY = cy - ((lines.length - 1) * lineH) / 2;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, cx, startY + i * lineH);
  });
  ctx.restore();
}

function drawComicSfx(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = "#ffd43b",
  angle = -0.14,
  size = 54,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `900 ${size}px Impact, 'Bangers', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 10;
  ctx.strokeText(text, 3, 4);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 3;
  ctx.strokeText(text, 0, 0);
  ctx.restore();
}

function drawPageHeaderFooter(
  ctx: CanvasRenderingContext2D,
  chapter: string,
  pageNum: number,
) {
  ctx.save();
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 16px 'Space Grotesk', Arial, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("INDIKA: ORIGINS #1", 34, 24);
  ctx.textAlign = "right";
  ctx.fillText(chapter, PAGE_W - 34, 24);

  // Page number badge at bottom
  ctx.textAlign = "center";
  ctx.fillStyle = "#0a0a0c";
  ctx.fillRect(PAGE_W / 2 - 22, PAGE_H - 38, 44, 24);
  ctx.fillStyle = "#ffd43b";
  ctx.font = "700 15px 'Space Grotesk', Arial, sans-serif";
  ctx.fillText(`${pageNum}`, PAGE_W / 2, PAGE_H - 25);
  ctx.restore();
}

// Bespoke vector comic-book illustration: Baby Indika being born & named!
function drawBirthOriginScene(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Warm comic golden starburst sky
  const cx = x + w * 0.5;
  const cy = y + h * 0.55;
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.72);
  grad.addColorStop(0, "#fff8d6");
  grad.addColorStop(0.45, "#ffd166");
  grad.addColorStop(0.85, "#e85d3f");
  grad.addColorStop(1, "#7c1d24");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Jack Kirby radiant light rays
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  for (let i = 0; i < 16; i++) {
    const a1 = (i / 16) * Math.PI * 2;
    const a2 = a1 + Math.PI / 28;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a1) * 520, cy + Math.sin(a1) * 520);
    ctx.lineTo(cx + Math.cos(a2) * 520, cy + Math.sin(a2) * 520);
    ctx.closePath();
    ctx.fill();
  }

  // Stylized hospital window silhouette with Toronto skyline hint
  ctx.fillStyle = "rgba(20, 26, 48, 0.35)";
  ctx.fillRect(x + 28, y + 36, 155, 165);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 28, y + 36, 155, 165);
  // Mini CN tower silhouette outside window
  ctx.fillStyle = "#1a1f36";
  ctx.fillRect(x + 96, y + 66, 8, 135);
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 102, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling stars
  ctx.fillStyle = "#fff6b0";
  [
    [54, 62],
    [140, 74],
    [156, 118],
    [68, 128],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(x + sx, y + sy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Mother silhouette (left, leaning in warmly)
  ctx.fillStyle = "#2b1b17";
  ctx.beginPath();
  ctx.arc(cx - 110, cy - 10, 44, 0, Math.PI * 2); // hair
  ctx.fill();
  ctx.fillStyle = "#c48457";
  ctx.beginPath();
  ctx.arc(cx - 100, cy - 4, 34, 0, Math.PI * 2); // face
  ctx.fill();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Happy curved eyes & smile (Mom)
  ctx.beginPath();
  ctx.arc(cx - 90, cy - 6, 6, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 92, cy + 8, 9, 0.1 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Shoulders
  ctx.fillStyle = "#2b6cb0";
  ctx.beginPath();
  ctx.ellipse(cx - 115, cy + 95, 76, 75, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Father silhouette (right, beaming proudly)
  ctx.fillStyle = "#1c1311";
  ctx.beginPath();
  ctx.arc(cx + 110, cy - 22, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b8774b";
  ctx.beginPath();
  ctx.arc(cx + 104, cy - 10, 35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 94, cy - 12, 6, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 96, cy + 3, 10, 0.1 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#2d3748";
  ctx.beginPath();
  ctx.ellipse(cx + 120, cy + 95, 80, 78, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Baby Indika in radiant crimson-gold superhero swaddle at center!
  // Glowing halo behind baby
  const babyGrad = ctx.createRadialGradient(cx, cy + 62, 6, cx, cy + 62, 82);
  babyGrad.addColorStop(0, "rgba(255,255,255,0.95)");
  babyGrad.addColorStop(0.6, "rgba(255,212,59,0.5)");
  babyGrad.addColorStop(1, "rgba(255,212,59,0)");
  ctx.fillStyle = babyGrad;
  ctx.beginPath();
  ctx.arc(cx, cy + 62, 82, 0, Math.PI * 2);
  ctx.fill();

  // Swaddle blanket (Marvel red with gold emblem!)
  ctx.fillStyle = "#ec1d24";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 88, 56, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Tiny golden "< />" emblem on swaddle
  ctx.fillStyle = "#ffd43b";
  ctx.font = "900 18px monospace";
  ctx.textAlign = "center";
  ctx.fillText("</>", cx, cy + 95);

  // Baby head
  ctx.fillStyle = "#d19366";
  ctx.beginPath();
  ctx.arc(cx, cy + 44, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cute baby hair tuft
  ctx.fillStyle = "#161210";
  ctx.beginPath();
  ctx.arc(cx, cy + 22, 11, Math.PI, 0);
  ctx.fill();
  // Tiny bright eyes & big smile
  ctx.fillStyle = "#0a0a0c";
  ctx.beginPath();
  ctx.arc(cx - 9, cy + 42, 3, 0, Math.PI * 2);
  ctx.arc(cx + 9, cy + 42, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + 48, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  drawHalftoneOverlay(ctx, x, y, w, h, "rgba(0,0,0,0.06)", 10);
  ctx.restore();
}

// ── Individual Page Painters (0..9) ──────────────────────────────────────────

export function renderComicPage(
  pageIndex: number,
  images: ImageBank,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext("2d")!;

  switch (pageIndex) {
    case 0:
      paintFrontCover(ctx, images);
      break;
    case 1:
      paintOriginsBirthPage(ctx, images);
      break;
    case 2:
      paintZeroToOnePage(ctx, images);
      break;
    case 3:
      paintClientMissionsPage(ctx, images);
      break;
    case 4:
      paintAthenaPage(ctx, images);
      break;
    case 5:
      paintPuzzlesPage(ctx, images);
      break;
    case 6:
      paintChaosLabsPage(ctx, images);
      break;
    case 7:
      paintAiFrontierPage(ctx, images);
      break;
    case 8:
      paintBullpenPage(ctx);
      break;
    case 9:
      paintBackCover(ctx);
      break;
    default:
      drawPaperBase(ctx);
  }

  return canvas;
}

// PAGE 0 — FRONT COVER ("INDIKA: ORIGINS #1")
function paintFrontCover(ctx: CanvasRenderingContext2D, images: ImageBank) {
  // Full-bleed dramatic hero artwork
  drawCoverImage(ctx, images.builder, 0, 0, PAGE_W, PAGE_H, 0.12);

  // Top dark gradient for unmistakable masthead legibility
  const topGrad = ctx.createLinearGradient(0, 0, 0, 270);
  topGrad.addColorStop(0, "rgba(10, 10, 14, 0.92)");
  topGrad.addColorStop(0.68, "rgba(10, 10, 14, 0.55)");
  topGrad.addColorStop(1, "rgba(10, 10, 14, 0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, PAGE_W, 270);

  // Classic Marvel Top Strip
  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(0, 0, PAGE_W, 38);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 18px 'Space Grotesk', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "INDIKA COMICS GROUP  ·  SPECIAL COLLECTOR FIRST EDITION  ·  TORONTO",
    PAGE_W / 2,
    20,
  );

  // Iconic Upper-Left Corner Issue Box
  ctx.fillStyle = "#f7eed6";
  ctx.fillRect(22, 48, 118, 174);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 48, 118, 174);

  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(22, 48, 118, 34);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 17px Impact, sans-serif";
  ctx.fillText("INDIKA", 81, 66);

  ctx.fillStyle = "#0a0a0c";
  ctx.font = "900 28px Impact, sans-serif";
  ctx.fillText("65¢", 81, 106);
  ctx.font = "900 44px Impact, sans-serif";
  ctx.fillStyle = "#ec1d24";
  ctx.fillText("#1", 81, 152);
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 14px 'Space Grotesk', sans-serif";
  ctx.fillText("EARTH-616", 81, 196);

  // Giant Comic Masthead: "ORIGINS"
  ctx.save();
  ctx.textAlign = "left";
  ctx.font = "900 118px Impact, 'Anton', sans-serif";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 16;
  ctx.strokeText("ORIGINS", 162, 162);
  const titleGrad = ctx.createLinearGradient(0, 70, 0, 175);
  titleGrad.addColorStop(0, "#fff4a3");
  titleGrad.addColorStop(0.5, "#ffd43b");
  titleGrad.addColorStop(1, "#ec1d24");
  ctx.fillStyle = titleGrad;
  ctx.fillText("ORIGINS", 162, 162);

  // Sub-banner
  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(162, 184, 574, 38);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(162, 184, 574, 38);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 23px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "THE AMAZING STORY OF INDIKA WIJESUNDERA!",
    162 + 287,
    205,
  );
  ctx.restore();

  // Comic starburst badge
  ctx.save();
  ctx.translate(632, 326);
  ctx.rotate(0.08);
  ctx.beginPath();
  const spikes = 14;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 96 : 70;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = "#ffd43b";
  ctx.fill();
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#ec1d24";
  ctx.font = "900 24px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FROM CRIB", 0, -14);
  ctx.fillStyle = "#0a0a0c";
  ctx.fillText("TO CODE!", 0, 16);
  ctx.font = "700 13px 'Space Grotesk', sans-serif";
  ctx.fillText("8 PROJECTS INSIDE", 0, 42);
  ctx.restore();

  // "Shipped in Prod Authority" stamp (top right under masthead)
  ctx.fillStyle = "#f7eed6";
  ctx.fillRect(634, 48, 108, 70);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 3;
  ctx.strokeRect(634, 48, 108, 70);
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 11px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("APPROVED BY", 688, 65);
  ctx.font = "900 15px Impact, sans-serif";
  ctx.fillStyle = "#ec1d24";
  ctx.fillText("PROD SHIP", 688, 86);
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 11px 'Space Grotesk', sans-serif";
  ctx.fillText("AUTHORITY", 688, 105);

  // Classic Bottom-Left UPC Barcode Box
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(28, PAGE_H - 166, 152, 134);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, PAGE_H - 166, 152, 134);
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 11px monospace";
  ctx.textAlign = "center";
  ctx.fillText("INDIKA.DEV #001", 104, PAGE_H - 148);
  // Barcode bars
  for (let i = 0; i < 24; i++) {
    const bw = (i * 7 + 3) % 3 === 0 ? 4 : 2;
    ctx.fillRect(42 + i * 5.2, PAGE_H - 134, bw, 74);
  }
  ctx.fillText("0 61600 10001 9", 104, PAGE_H - 46);

  // Bottom-Right Issue Teaser Ribbon
  drawCaptionBox(
    ctx,
    "FEATURING: ORIGINS · WIJELAW · ATHENA · RANKED DUCK DUCK GOOSE & MORE!",
    206,
    PAGE_H - 118,
    532,
    "#ffd43b",
  );

  // Subtle Comic Spine Edge & Outer Frame
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, 0, 14, PAGE_H);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, PAGE_W - 10, PAGE_H - 10);
}

// PAGE 1 (LEFT SPREAD 1) — ORIGINS: BIRTH & NAMING!
function paintOriginsBirthPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "CH. 1 · ORIGINS", 2);

  // Panel 1: Birth & Parents naming Indika!
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 430 };
  drawBirthOriginScene(ctx, p1.x, p1.y, p1.w, p1.h);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "ORIGIN STORY · LONG BEFORE THE VERY FIRST git init...",
    p1.x + 14,
    p1.y + 14,
    460,
  );
  drawSpeechBubble(
    ctx,
    "He's here! Let's name him... INDIKA!",
    p1.x + p1.w - 175,
    p1.y + 112,
    148,
    48,
    p1.x + p1.w - 230,
    p1.y + 205,
  );

  // Panel 2 (Bottom-Left): Blueprints & Inventing
  const p2 = { x: 32, y: 498, w: 340, h: 506 };
  drawCoverImage(ctx, images.panelBlueprint, p2.x, p2.y, p2.w, p2.h, 0.3);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h);
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
  drawCaptionBox(
    ctx,
    "EVEN EARLY ON, HE COULDN'T STOP TAKING THINGS APART TO SEE HOW THEY WORKED...",
    p2.x + 12,
    p2.y + 12,
    p2.w - 24,
  );
  drawCaptionBox(
    ctx,
    "CURIOSITY LEVEL: OMEGA.",
    p2.x + 12,
    p2.y + p2.h - 68,
    p2.w - 24,
    "#ffffff",
  );

  // Panel 3 (Bottom-Right): First Lightning Code!
  const p3 = { x: 392, y: 498, w: 344, h: 506 };
  drawCoverImage(ctx, images.panelCoding, p3.x, p3.y, p3.w, p3.h, 0.3);
  drawHalftoneOverlay(ctx, p3.x, p3.y, p3.w, p3.h);
  drawPanelFrame(ctx, p3.x, p3.y, p3.w, p3.h);
  drawCaptionBox(
    ctx,
    "UNTIL ONE NIGHT, HE DISCOVERED CODE — AND SPARKS FLEW!",
    p3.x + 12,
    p3.y + 12,
    p3.w - 24,
  );
  drawComicSfx(ctx, "KRA-CODE!", p3.x + p3.w / 2, p3.y + p3.h - 90, "#ffd43b", -0.1, 56);
}

// PAGE 2 (RIGHT SPREAD 1) — ZERO TO ONE
function paintZeroToOnePage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "ZERO TO ONE", 3);

  // Panel 1: Coding HUD
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 320 };
  drawCoverImage(ctx, images.introCoding, p1.x, p1.y, p1.w, p1.h, 0.22);
  drawHalftoneOverlay(ctx, p1.x, p1.y, p1.w, p1.h);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "TORONTO · TODAY. ARMED WITH FULL-STACK INSTINCTS AND TOO MUCH ESPRESSO...",
    p1.x + 14,
    p1.y + 14,
    470,
  );

  // Panel 2: Team War Room
  const p2 = { x: 32, y: 388, w: PAGE_W - 64, h: 300 };
  drawCoverImage(ctx, images.introTeam, p2.x, p2.y, p2.w, p2.h, 0.32);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h);
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
  drawSpeechBubble(
    ctx,
    "Wait — you shipped the whole prototype last night?!",
    p2.x + 195,
    p2.y + 66,
    170,
    44,
    p2.x + 250,
    p2.y + 142,
  );
  drawCaptionBox(
    ctx,
    "SOLVING HARD PROBLEMS WITH GREAT PEOPLE.",
    p2.x + p2.w - 330,
    p2.y + p2.h - 72,
    316,
  );

  // Panel 3: Liftoff!
  const p3 = { x: 32, y: 708, w: PAGE_W - 64, h: 296 };
  drawCoverImage(ctx, images.panelLaunch, p3.x, p3.y, p3.w, p3.h, 0.35);
  drawPanelFrame(ctx, p3.x, p3.y, p3.w, p3.h);
  drawCaptionBox(
    ctx,
    "MOTTO: SHIP FULL-STACK PRODUCTS FROM ZERO TO ONE — FAST.",
    p3.x + 14,
    p3.y + 14,
    460,
  );
  drawComicSfx(ctx, "WHOOSH!", p3.x + p3.w - 145, p3.y + 198, "#ff595e", -0.14, 58);
}

// PAGE 3 (LEFT SPREAD 2) — WIJELAW & DR. KEMI
function paintClientMissionsPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "CH. 2 · REAL-WORLD MISSIONS", 4);

  // Panel 1: Wijelaw
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 465 };
  drawCoverImage(ctx, images.backend, p1.x, p1.y, p1.w, p1.h, 0.16);
  drawHalftoneOverlay(ctx, p1.x, p1.y, p1.w, p1.h);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "MISSION 01: WIJELAW (wijelaw.com) — CRAFTING A RAZOR-SHARP LAW FIRM PLATFORM!",
    p1.x + 14,
    p1.y + 14,
    520,
  );
  drawSpeechBubble(
    ctx,
    "Objection overruled — this site loads instantaneously!",
    p1.x + p1.w - 180,
    p1.y + 150,
    158,
    46,
    p1.x + p1.w - 260,
    p1.y + 232,
  );
  drawComicSfx(ctx, "SHIPPED!", p1.x + 170, p1.y + p1.h - 74, "#ffd43b", -0.12, 54);

  // Panel 2: Dr. Kemi
  const p2 = { x: 32, y: 534, w: PAGE_W - 64, h: 470 };
  drawCoverImage(ctx, images.web, p2.x, p2.y, p2.w, p2.h, 0.18);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h);
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
  drawCaptionBox(
    ctx,
    "MISSION 02: DR. KEMI (drkemi.ca) — CALM, TRUSTWORTHY MEDICAL PRACTICE UX.",
    p2.x + 14,
    p2.y + 14,
    520,
  );
  drawSpeechBubble(
    ctx,
    "Vitals check: 100% crisp typography & effortless patient booking!",
    p2.x + 210,
    p2.y + p2.h - 90,
    182,
    50,
    p2.x + 340,
    p2.y + p2.h - 172,
  );
}

// PAGE 4 (RIGHT SPREAD 2) — ATHENA FOCUS DESK
function paintAthenaPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "ATHENA FOCUS DESK", 5);

  // Panel 1: Fighting the Distraction Monster
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 480 };
  drawCoverImage(ctx, images.panelBugfight, p1.x, p1.y, p1.w, p1.h, 0.35);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "WHEN 47 OPEN BROWSER TABS THREATENED FOCUS ACROSS TORONTO...",
    p1.x + 14,
    p1.y + 14,
    500,
  );
  drawComicSfx(ctx, "POW!!", p1.x + p1.w - 135, p1.y + p1.h - 86, "#ffd43b", 0.14, 68);

  // Panel 2: Athena Showcase Card inside Comic
  const p2 = { x: 32, y: 548, w: PAGE_W - 64, h: 456 };
  const bgGrad = ctx.createLinearGradient(p2.x, p2.y, p2.x, p2.y + p2.h);
  bgGrad.addColorStop(0, "#1c2530");
  bgGrad.addColorStop(1, "#0d1117");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(p2.x, p2.y, p2.w, p2.h);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h, "rgba(255,255,255,0.06)", 12);

  // Stylized Showa Focus Desk graphic inside comic panel
  ctx.fillStyle = "#f5b942";
  ctx.font = "900 54px Impact, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("ATHENA", p2.x + 32, p2.y + 116);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 22px 'Space Grotesk', sans-serif";
  ctx.fillText("FOCUS DESK · TIMER · TODOS · HEALTH", p2.x + 32, p2.y + 154);

  // Retro Pomodoro dial visual
  ctx.save();
  ctx.translate(p2.x + p2.w - 145, p2.y + 235);
  ctx.fillStyle = "#ec1d24";
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffd43b";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 42px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("25:00", 0, 0);
  ctx.restore();

  drawCaptionBox(
    ctx,
    "INDIKA BUILT ATHENA (/athena) — A TACTILE DESK COMPANION FOR DEEP WORK.",
    p2.x + 24,
    p2.y + 206,
    400,
  );
  drawSpeechBubble(
    ctx,
    "Zero notifications. Pure flow state!",
    p2.x + 210,
    p2.y + 372,
    170,
    44,
    p2.x + 425,
    p2.y + 310,
  );
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
}

// PAGE 5 (LEFT SPREAD 3) — FLASHCARDS, OPTOMDLE & SYSTEMDESIGNDLE
function paintPuzzlesPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "CH. 3 · TOOLS OF THE MIND", 6);

  // Panel 1: Optomdle & SystemDesigndle
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 468 };
  drawCoverImage(ctx, images.creative, p1.x, p1.y, p1.w, p1.h, 0.18);
  drawHalftoneOverlay(ctx, p1.x, p1.y, p1.w, p1.h);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "OPTOMDLE & SYSTEMDESIGNDLE — DAILY DIAGNOSTIC & ARCHITECTURE PUZZLES!",
    p1.x + 14,
    p1.y + 14,
    530,
  );
  drawSpeechBubble(
    ctx,
    "Six clinical hints. One daily diagnosis. Don't break your streak!",
    p1.x + p1.w - 188,
    p1.y + p1.h - 92,
    166,
    48,
    p1.x + p1.w - 280,
    p1.y + p1.h - 174,
  );

  // Panel 2: Flashcards
  const p2 = { x: 32, y: 536, w: PAGE_W - 64, h: 468 };
  drawCoverImage(ctx, images.introCoding, p2.x, p2.y, p2.w, p2.h, 0.25);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h);
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
  drawCaptionBox(
    ctx,
    "FLASHCARDS (/flashcards) — DOOMSCROLLING, RE-ENGINEERED FOR LEARNING.",
    p2.x + 14,
    p2.y + 14,
    530,
  );
  drawComicSfx(ctx, "BIG BRAIN!", p2.x + 190, p2.y + p2.h - 86, "#7df9ff", -0.09, 52);
}

// PAGE 6 (RIGHT SPREAD 3) — CHAOS LABS (DUCK DUCK GOOSE, COLOR HUNT WHEEL, SLOP MACHINE)
function paintChaosLabsPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx);
  drawPageHeaderFooter(ctx, "CHAOS LABS", 7);

  // Panel 1: Ranked Duck Duck Goose
  const p1 = { x: 32, y: 48, w: PAGE_W - 64, h: 520 };
  drawCoverImage(ctx, images.inventor, p1.x, p1.y, p1.w, p1.h, 0.16);
  drawHalftoneOverlay(ctx, p1.x, p1.y, p1.w, p1.h);
  drawPanelFrame(ctx, p1.x, p1.y, p1.w, p1.h);
  drawCaptionBox(
    ctx,
    "RANKED DUCK DUCK GOOSE (/duck-duck-goose) — YES, WITH A REAL RACE ENGINE!",
    p1.x + 14,
    p1.y + 14,
    535,
  );
  drawSpeechBubble(
    ctx,
    "DUCK... DUCK... GOOSE!! PROTECT YOUR ELO!",
    p1.x + 196,
    p1.y + p1.h - 92,
    172,
    46,
    p1.x + 310,
    p1.y + p1.h - 174,
  );
  drawComicSfx(ctx, "QUACK!", p1.x + p1.w - 125, p1.y + p1.h - 96, "#ffd43b", 0.15, 52);

  // Panel 2: Color Hunt Wheel & Slop Machine
  const p2 = { x: 32, y: 588, w: PAGE_W - 64, h: 416 };
  drawCoverImage(ctx, images.introInventing, p2.x, p2.y, p2.w, p2.h, 0.25);
  drawHalftoneOverlay(ctx, p2.x, p2.y, p2.w, p2.h);
  drawPanelFrame(ctx, p2.x, p2.y, p2.w, p2.h);
  drawCaptionBox(
    ctx,
    "PLUS: COLOR HUNT WHEEL, SPRITIMATOR & 3D THREE.JS SLOP MACHINE!",
    p2.x + 14,
    p2.y + 14,
    520,
  );
  drawCaptionBox(
    ctx,
    "SERIOUS ENGINEERING CAN STILL BE RIDICULOUSLY FUN.",
    p2.x + p2.w - 370,
    p2.y + p2.h - 76,
    356,
    "#ffffff",
  );
}

// PAGE 7 (LEFT SPREAD 4) — AI FRONTIER SPLASH PAGE
function paintAiFrontierPage(ctx: CanvasRenderingContext2D, images: ImageBank) {
  drawPaperBase(ctx, "#0d0f16");
  drawCoverImage(ctx, images.ai, 24, 46, PAGE_W - 48, PAGE_H - 96, 0.16);
  drawPanelFrame(ctx, 24, 46, PAGE_W - 48, PAGE_H - 96, 6);

  // Header strip
  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(0, 0, PAGE_W, 38);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 16px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EPILOGUE · THE AI FRONTIER · PAGE 8", PAGE_W / 2, 19);

  drawCaptionBox(
    ctx,
    "\"MORE EXPERIENCE TALKING TO ARTIFICIAL INTELLIGENCES THAN HUMAN INTELLIGENCES.\"",
    44,
    68,
    560,
    "#ffd43b",
  );

  drawSpeechBubble(
    ctx,
    "Agents, tools, 3D worlds... we're only getting started!",
    PAGE_W - 220,
    PAGE_H - 180,
    176,
    50,
    PAGE_W - 310,
    PAGE_H - 270,
  );

  drawComicSfx(ctx, "TO BE CONTINUED...", PAGE_W / 2, PAGE_H - 80, "#ffd43b", -0.02, 42);
}

// PAGE 8 (RIGHT SPREAD 4) — BULLPEN BULLETINS
function paintBullpenPage(ctx: CanvasRenderingContext2D) {
  drawPaperBase(ctx, "#f7eed6");
  drawPageHeaderFooter(ctx, "BULLPEN BULLETINS", 9);

  // Classic Red Banner
  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(34, 52, PAGE_W - 68, 84);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(34, 52, PAGE_W - 68, 84);
  ctx.fillStyle = "#ffd43b";
  ctx.font = "900 50px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("INDIKA'S BULLPEN BULLETINS!", PAGE_W / 2, 96);

  // Editorial boxes
  const sections = [
    {
      title: "TRUE BELIEVER'S ARSENAL",
      body: "TypeScript · React 19 · Next.js · Node.js · Python · Three.js · WebGL · Temporal · Postgres · AI Agents & Tool-Calling Systems.",
      y: 162,
      h: 175,
      bg: "#fff7e2",
    },
    {
      title: "THE BUILDER'S OATH",
      body: "Whether it's a production client site, a ranked Duck Duck Goose engine, or an over-the-top Marvel homage — ship fast, polish hard, and make people grin.",
      y: 362,
      h: 190,
      bg: "#fff7e2",
    },
    {
      title: "NEXT ISSUE TEASER (#2)",
      body: "COMING SOON: More wild AI agents, creative coding experiments, and interactive tools from Earth-616 (Toronto, ON). Keep watching indika.dev!",
      y: 578,
      h: 185,
      bg: "#ffd43b",
    },
  ];

  sections.forEach((sec) => {
    ctx.fillStyle = "#0a0a0c";
    ctx.fillRect(40, sec.y + 6, PAGE_W - 74, sec.h);
    ctx.fillStyle = sec.bg;
    ctx.fillRect(34, sec.y, PAGE_W - 74, sec.h);
    ctx.strokeStyle = "#0a0a0c";
    ctx.lineWidth = 4;
    ctx.strokeRect(34, sec.y, PAGE_W - 74, sec.h);

    ctx.fillStyle = "#ec1d24";
    ctx.font = "900 28px Impact, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(sec.title, 56, sec.y + 20);

    ctx.fillStyle = "#0a0a0c";
    ctx.font = "700 21px 'Comic Neue', sans-serif";
    const lines = wrapText(ctx, sec.body, PAGE_W - 126);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 56, sec.y + 62 + idx * 30);
    });
  });

  // Excelsior sign-off
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "900 32px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EXCELSIOR & HAPPY SHIPPING! — INDIKA", PAGE_W / 2, 845);

  ctx.font = "700 20px 'Space Grotesk', sans-serif";
  ctx.fillStyle = "#ec1d24";
  ctx.fillText("github.com/IndiW   ·   indika.dev", PAGE_W / 2, 895);
}

// PAGE 9 — BACK COVER (RETRO COMIC AD!)
function paintBackCover(ctx: CanvasRenderingContext2D) {
  drawPaperBase(ctx, "#ffd43b");
  drawHalftoneOverlay(ctx, 0, 0, PAGE_W, PAGE_H, "rgba(236, 29, 36, 0.1)", 12);

  // Outer thick comic ad border
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 12;
  ctx.strokeRect(22, 22, PAGE_W - 44, PAGE_H - 44);

  // Top shout banner
  ctx.fillStyle = "#ec1d24";
  ctx.fillRect(46, 52, PAGE_W - 92, 128);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 5;
  ctx.strokeRect(46, 52, PAGE_W - 92, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 66px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BUILD SOMETHING EPIC!", PAGE_W / 2, 118);

  // Retro comic pitch copy
  ctx.fillStyle = "#0a0a0c";
  ctx.font = "900 34px Impact, sans-serif";
  ctx.fillText("100% GENUINE ZERO-TO-ONE ENGINEERING", PAGE_W / 2, 240);

  ctx.font = "700 24px 'Comic Neue', sans-serif";
  const bullets = [
    "★ FULL-STACK WEB APPS THAT FEEL ALIVE!",
    "★ AI AGENTS & AGENTIC WORKFLOWS!",
    "★ THREE.JS, CANVAS & CREATIVE UI MAGIC!",
    "★ SHIPPED FAST FROM TORONTO, CANADA!",
  ];
  bullets.forEach((b, i) => {
    ctx.fillText(b, PAGE_W / 2, 320 + i * 54);
  });

  // Dashed Scissor-Cut Mail-Order Coupon!
  ctx.save();
  ctx.fillStyle = "#fff8e6";
  ctx.fillRect(64, 575, PAGE_W - 128, 340);
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = "#0a0a0c";
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 575, PAGE_W - 128, 340);
  ctx.setLineDash([]);

  ctx.fillStyle = "#ec1d24";
  ctx.font = "900 34px Impact, sans-serif";
  ctx.fillText("✂ CLIP THIS COUPON TO CONNECT! ✂", PAGE_W / 2, 634);

  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 22px 'Space Grotesk', sans-serif";
  ctx.fillText("GITHUB:  github.com/IndiW", PAGE_W / 2, 712);
  ctx.fillText("LINKEDIN:  /in/indika-wijesundera", PAGE_W / 2, 756);
  ctx.fillText("HOME HQ:  indika.dev", PAGE_W / 2, 800);

  ctx.fillStyle = "#0a0a0c";
  ctx.font = "700 16px monospace";
  ctx.fillText("NO POSTAGE NECESSARY · VALID ACROSS ALL TIMELINES", PAGE_W / 2, 870);
  ctx.restore();

  ctx.fillStyle = "#0a0a0c";
  ctx.font = "900 22px Impact, sans-serif";
  ctx.fillText("INDIKA COMICS GROUP · ISSUE #1 · PRINTED IN WEBGL", PAGE_W / 2, PAGE_H - 64);
}
