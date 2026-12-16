import * as THREE from 'three';
import { createCanvasTexture, mulberry32 } from './textures-base.js';

const W = 512;
const H = 768;
const SANS = '"Arial Black", "Arial Bold", Arial, sans-serif';
const TEXT = 'Arial, "Helvetica Neue", sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

function track(ctx, px) {
  ctx.letterSpacing = `${px}px`;
}

function fitFont(ctx, text, weight, family, startSize, maxWidth, minSize = 18) {
  let size = startSize;
  for (;;) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth || size <= minSize) return size;
    size -= 2;
  }
}

function posterBerlin(ctx, seed) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f8c873');
  g.addColorStop(0.42, '#ee8a6e');
  g.addColorStop(0.78, '#8d426b');
  g.addColorStop(1, '#3d2352');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(348, 232, 8, 348, 232, 190);
  glow.addColorStop(0, 'rgba(255,242,198,0.98)');
  glow.addColorStop(0.36, 'rgba(255,218,148,0.75)');
  glow.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(348, 232, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(348, 232, 78, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,240,215,0.42)';
  ctx.lineWidth = 3;
  for (const r of [128, 160, 194]) {
    ctx.beginPath();
    ctx.arc(348, 232, r, Math.PI * 1.04, Math.PI * 1.76);
    ctx.stroke();
  }

  // Fernsehturm silhouette
  ctx.strokeStyle = '#2a1739';
  ctx.fillStyle = '#2a1739';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(118, 660);
  ctx.lineTo(114, 318);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(114, 318);
  ctx.lineTo(112, 256);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(114, 348, 30, 0, Math.PI * 2);
  ctx.fill();

  // skyline
  const towers = [
    [150, 658, 54, 110],
    [208, 690, 40, 78],
    [252, 642, 62, 126],
    [322, 676, 50, 92],
    [378, 636, 58, 132],
    [444, 672, 68, 96],
  ];
  towers.forEach(([x, y, w, h], i) => {
    ctx.fillStyle = i % 2 ? '#2f1a40' : '#241431';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,205,140,0.5)';
    for (let wy = y + 14; wy < y + h - 10; wy += 18) {
      for (let wx = x + 8; wx < x + w - 8; wx += 14) {
        if ((wx * 7 + wy * 3 + i) % 5 < 2) ctx.fillRect(wx, wy, 4, 6);
      }
    }
  });
  ctx.fillStyle = '#1c0f28';
  ctx.fillRect(0, 738, W, 30);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff5e3';
  track(ctx, 5);
  ctx.font = `700 27px ${TEXT}`;
  ctx.fillText('BERLIN', 38, 66);
  track(ctx, 0);
  fitFont(ctx, 'LIEBT', 900, SANS, 118, W - 64);
  ctx.fillStyle = '#fff7eb';
  ctx.shadowColor = 'rgba(70, 24, 60, 0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillText('LIEBT', 32, 502);
  fitFont(ctx, 'DICH.', 900, SANS, 118, W - 64);
  ctx.fillText('DICH.', 32, 608);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  track(ctx, 3);
  ctx.font = `700 20px ${TEXT}`;
  ctx.fillStyle = 'rgba(255,245,228,0.9)';
  ctx.fillText('DEINE STADT · DEINE GESCHICHTEN', 36, 706);
  track(ctx, 0);
  void seed;
}

function posterNacht(ctx, seed) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#090616');
  bg.addColorStop(0.55, '#0d071b');
  bg.addColorStop(1, '#05040b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const mg = ctx.createRadialGradient(70, 170, 10, 70, 170, 320);
  mg.addColorStop(0, 'rgba(255,40,170,0.5)');
  mg.addColorStop(1, 'rgba(255,40,170,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(0, 0, W, 520);
  const cg = ctx.createRadialGradient(455, 410, 10, 455, 410, 300);
  cg.addColorStop(0, 'rgba(30,215,255,0.42)');
  cg.addColorStop(1, 'rgba(30,215,255,0)');
  ctx.fillStyle = cg;
  ctx.fillRect(150, 110, 362, 560);

  // neon perspective floor
  const vx = 256;
  const vy = 548;
  ctx.strokeStyle = 'rgba(255,62,190,0.55)';
  ctx.lineWidth = 2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(vx + i * 7, vy - 68);
    ctx.lineTo(vx + i * 88, H + 20);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(54,224,255,0.48)';
  for (let k = 0; k < 9; k++) {
    const y = vy + Math.pow(k / 8, 2.1) * (H - vy + 12);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // slanted neon slab
  ctx.save();
  ctx.translate(256, 505);
  ctx.rotate(-0.09);
  const sg = ctx.createLinearGradient(-270, 0, 270, 0);
  sg.addColorStop(0, 'rgba(255,38,160,0)');
  sg.addColorStop(0.25, 'rgba(255,38,160,0.85)');
  sg.addColorStop(0.8, 'rgba(255,86,120,0.85)');
  sg.addColorStop(1, 'rgba(255,86,120,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(-280, -16, 560, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(-280, -5, 560, 4);
  ctx.restore();

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#62e8ff';
  track(ctx, 5);
  ctx.font = `700 21px ${TEXT}`;
  ctx.fillText('U6 PRÄSENTIERT', 36, 74);
  track(ctx, 0);

  ctx.save();
  ctx.shadowColor = 'rgba(255, 58, 190, 0.8)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#fff7ff';
  fitFont(ctx, 'NACHT', 900, SANS, 114, W - 66);
  ctx.fillText('NACHT', 32, 266);
  fitFont(ctx, 'FAHRT', 900, SANS, 114, W - 66);
  ctx.fillText('FAHRT', 32, 374);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 420);
  ctx.lineTo(288, 420);
  ctx.stroke();

  ctx.fillStyle = '#ffd23f';
  fitFont(ctx, 'SA 23:00 · KREUZBERG · LIVE', 800, TEXT, 31, W - 70);
  ctx.fillText('SA 23:00 · KREUZBERG · LIVE', 35, 468);

  ctx.fillStyle = 'rgba(235,230,255,0.7)';
  track(ctx, 3);
  ctx.font = `600 18px ${TEXT}`;
  ctx.fillText('EINTRITT FREI BIS 00 UHR', 36, 726);
  track(ctx, 0);
  ctx.fillStyle = '#ff3fb4';
  ctx.fillRect(36, 742, 80, 5);
  void seed;
}

function posterMuseum(ctx, seed) {
  ctx.fillStyle = '#f2c21c';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#1c4eae';
  ctx.beginPath();
  ctx.arc(403, 143, 112, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#121212';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(403, 143, 136, 0.25, 2.55);
  ctx.stroke();

  // halftone corner
  ctx.fillStyle = '#141414';
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 6; x++) {
      const r = 2.2 + (x + y) * 0.5;
      ctx.beginPath();
      ctx.arc(398 + x * 17, 306 + y * 17, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(244, 654);
  ctx.rotate(-0.055);
  ctx.fillStyle = '#d93a28';
  ctx.fillRect(-260, -86, 440, 172);
  ctx.fillStyle = '#fff8ea';
  fitFont(ctx, 'DINGE, DIE', 900, SANS, 54, 370);
  ctx.fillText('DINGE, DIE', -230, -6);
  ctx.fillText('BLEIBEN.', -230, 54);
  ctx.restore();

  ctx.fillStyle = '#111';
  track(ctx, 4);
  ctx.font = `800 23px ${TEXT}`;
  ctx.fillText('MUSEUM FÜR DINGE', 36, 64);
  track(ctx, 0);

  fitFont(ctx, 'NEUE', 900, SANS, 122, W - 64);
  ctx.fillText('NEUE', 30, 284);
  fitFont(ctx, 'AUSSTELLUNG', 900, SANS, 60, W - 66);
  ctx.fillText('AUSSTELLUNG', 32, 354);

  ctx.font = `700 26px ${TEXT}`;
  ctx.fillText('12. OKTOBER — 3. MÄRZ', 36, 402);

  ctx.fillStyle = '#111';
  ctx.fillRect(36, 430, 224, 5);
  ctx.font = `600 19px ${TEXT}`;
  ctx.fillStyle = 'rgba(17,17,17,0.82)';
  ctx.fillText('TÄGLICH 10–19 UHR · HALLE 2', 36, 464);
  ctx.fillText('EINTRITT: 6 EURO', 36, 490);
  void seed;
}

function posterCoffee(ctx, seed) {
  ctx.fillStyle = '#0f352e';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(243,231,205,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  ctx.fillStyle = '#f2e7ce';
  ctx.beginPath();
  ctx.arc(250, 245, 170, 0, Math.PI * 2);
  ctx.fill();

  // steam
  ctx.strokeStyle = 'rgba(15,53,46,0.6)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = 200 + i * 46;
    ctx.beginPath();
    ctx.moveTo(x, 150);
    ctx.bezierCurveTo(x - 22, 132, x + 22, 112, x, 94);
    ctx.stroke();
  }

  // saucer
  ctx.fillStyle = '#2a1811';
  ctx.beginPath();
  ctx.ellipse(250, 370, 126, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // cup body
  ctx.beginPath();
  ctx.moveTo(166, 268);
  ctx.lineTo(334, 268);
  ctx.quadraticCurveTo(328, 352, 282, 360);
  ctx.lineTo(218, 360);
  ctx.quadraticCurveTo(172, 352, 166, 268);
  ctx.closePath();
  ctx.fillStyle = '#2a1811';
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2a1811';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.ellipse(338, 304, 30, 34, 0.1, -1.25, 1.25);
  ctx.stroke();
  // coffee surface
  ctx.fillStyle = '#744421';
  ctx.beginPath();
  ctx.ellipse(250, 268, 84, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.45)';
  ctx.beginPath();
  ctx.ellipse(236, 265, 42, 5, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // orange stamp
  ctx.fillStyle = '#e8892e';
  ctx.beginPath();
  ctx.arc(422, 112, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b120c';
  ctx.font = `900 20px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('SEIT', 422, 107);
  ctx.fillText('1958', 422, 130);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f2e7ce';
  fitFont(ctx, 'KAFFEE', 900, SANS, 108, W - 68);
  ctx.fillText('KAFFEE', 32, 606);

  ctx.fillStyle = '#ffb347';
  track(ctx, 4);
  ctx.font = `800 22px ${TEXT}`;
  ctx.fillText('BROT & KAFFEE · GLEIS 2', 36, 654);
  track(ctx, 0);

  ctx.fillStyle = 'rgba(242,231,206,0.78)';
  ctx.font = `600 19px ${TEXT}`;
  ctx.fillText('FRISCH GEMAHLEN · HEISS SERVIERT', 36, 706);
  void seed;
}

function posterUBahn(ctx, seed) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0b2a61');
  g.addColorStop(0.55, '#071a3d');
  g.addColorStop(1, '#040d21');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(92,150,255,0.14)';
  ctx.lineWidth = 1.5;
  for (let i = -6; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 70, 0);
    ctx.lineTo(i * 70 + 240, 620);
    ctx.stroke();
  }

  // U badge
  rr(ctx, 34, 34, 86, 86, 16);
  ctx.fillStyle = '#0b4da6';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `900 64px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('U', 77, 99);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  track(ctx, 4);
  ctx.font = `700 21px ${TEXT}`;
  ctx.fillText('BERLINER U-BAHN', 140, 70);
  ctx.fillStyle = 'rgba(255,255,255,0.56)';
  ctx.fillText('LINIE U6 · GLEIS 2', 140, 100);
  track(ctx, 0);

  ctx.fillStyle = '#fff';
  fitFont(ctx, 'NACHTLINIE', 900, SANS, 76, W - 68);
  ctx.fillText('NACHTLINIE', 32, 204);

  ctx.fillStyle = '#ffd02e';
  fitFont(ctx, 'FR 22–4 UHR · ALLE 10 MINUTEN', 800, TEXT, 27, W - 66);
  ctx.fillText('FR 22–4 UHR · ALLE 10 MINUTEN', 35, 248);

  // route strip
  const pts = [
    [44, 404],
    [134, 356],
    [228, 438],
    [322, 374],
    [468, 330],
  ];
  ctx.strokeStyle = '#ffcf24';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();

  const labels = ['ALT-TEGEL', 'K.-SCHUMACHER-PL.', 'ALT-MARIENDORF'];
  pts.forEach(([x, y], i) => {
    ctx.fillStyle = '#f7f8ff';
    ctx.beginPath();
    ctx.arc(x, y, i === 1 ? 14 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b3575';
    ctx.beginPath();
    ctx.arc(x, y, i === 1 ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `700 16px ${TEXT}`;
  ctx.fillText('ALT-TEGEL', 28, 438);
  ctx.fillText('K.-SCHUMACHER-PL.', 122, 482);
  ctx.textAlign = 'right';
  ctx.fillText('ALT-MARIENDORF', 484, 386);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffcf24';
  ctx.fillRect(0, 612, W, 156);
  ctx.fillStyle = '#14110a';
  fitFont(ctx, 'NACH HAUSE', 900, SANS, 54, W - 64);
  ctx.fillText('NACH HAUSE', 32, 684);
  fitFont(ctx, 'KOMMST DU IMMER.', 900, SANS, 54, W - 64);
  ctx.fillText('KOMMST DU IMMER.', 32, 742);
  void seed;
}

function posterKino(ctx, seed) {
  ctx.fillStyle = '#ebe4d5';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#161412';
  ctx.beginPath();
  ctx.arc(300, 250, 142, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#e23324';
  ctx.beginPath();
  ctx.arc(388, 294, 132, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(235,228,213,0.8)';
  ctx.lineWidth = 3;
  for (const r of [42, 72, 102]) {
    ctx.beginPath();
    ctx.arc(300, 250, r, -1.9, -0.2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(40, 500);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#e23324';
  ctx.fillRect(-20, -50, 250, 26);
  ctx.restore();

  ctx.fillStyle = '#141210';
  track(ctx, 4);
  ctx.font = `800 22px ${TEXT}`;
  ctx.fillText('LICHTSPIELE BERLIN', 34, 60);
  track(ctx, 0);

  fitFont(ctx, 'KINO', 900, SANS, 158, W - 62);
  ctx.fillText('KINO', 26, 540);

  ctx.font = `800 44px ${TEXT}`;
  ctx.fillStyle = '#141210';
  ctx.fillText('DREI FILME.', 36, 600);
  ctx.fillStyle = '#d92c1f';
  ctx.fillText('EINE NACHT.', 36, 646);

  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 684, W, 84);
  ctx.fillStyle = '#f2ecdf';
  track(ctx, 3);
  ctx.font = `700 22px ${TEXT}`;
  ctx.fillText('DIESE WOCHE · TÄGLICH AB 20 UHR', 34, 734);
  track(ctx, 0);
  ctx.fillStyle = '#f2c21c';
  ctx.beginPath();
  ctx.arc(466, 726, 8, 0, Math.PI * 2);
  ctx.fill();
  void seed;
}

function finishPoster(ctx, seed) {
  const r = mulberry32(seed);
  const sheen = ctx.createLinearGradient(0, 0, W * 0.72, H * 0.5);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.26, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.055)';
    ctx.fillRect(r() * W, r() * H, 1.5, 1.5);
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, W - 24, H - 24);
}

const POSTER_DRAWERS = [posterBerlin, posterNacht, posterMuseum, posterCoffee, posterUBahn, posterKino];

export function createPosterTexture(index) {
  const n = ((index % POSTER_DRAWERS.length) + POSTER_DRAWERS.length) % POSTER_DRAWERS.length;
  const drawer = POSTER_DRAWERS[n];
  return createCanvasTexture(
    W,
    H,
    (ctx) => {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      drawer(ctx, 900 + n * 37);
      finishPoster(ctx, 51 + n * 13);
    },
    { clamp: true },
  );
}

export function createWallPlateTexture() {
  return createCanvasTexture(
    1024,
    196,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#123049');
      g.addColorStop(1, '#0a1c2c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, w - 12, h - 12);

      rr(ctx, 28, 34, 104, 126, 12);
      ctx.fillStyle = '#0c4ea5';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `900 92px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText('U', 80, 132);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#f4f2ec';
      fitFont(ctx, 'Kurt-Schumacher-Platz', 700, TEXT, 70, 810, 44);
      ctx.fillText('Kurt-Schumacher-Platz', 156, 112);

      ctx.fillStyle = '#aebfca';
      ctx.letterSpacing = '5px';
      ctx.font = `600 27px ${TEXT}`;
      ctx.fillText('U6  ·  GLEIS 2  ·  RICHTUNG ALT-TEGEL', 158, 156);
      ctx.letterSpacing = '0px';

      rr(ctx, 916, 46, 66, 66, 10);
      ctx.fillStyle = '#f2c21c';
      ctx.fill();
      ctx.fillStyle = '#161208';
      ctx.font = `900 29px ${TEXT}`;
      ctx.textAlign = 'center';
      ctx.fillText('U6', 949, 89);
      ctx.textAlign = 'left';
    },
    { clamp: true },
  );
}
