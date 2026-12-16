import * as THREE from 'three';
import { createCanvasTexture, mulberry32 } from './textures-base.js';
import { createPosterTexture, createWallPlateTexture } from './posters.js';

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

function makeFloorTexture() {
  const r = mulberry32(11);
  return createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      const slab = 512;
      const tones = ['#7b7770', '#807c75', '#757169', '#7d7972'];
      for (let gy = 0; gy < 2; gy++) {
        for (let gx = 0; gx < 2; gx++) {
          const x = gx * slab;
          const y = gy * slab;
          ctx.fillStyle = tones[(gx + gy * 2 + (gx ^ gy)) % tones.length];
          ctx.fillRect(x, y, slab, slab);
          for (let i = 0; i < 9; i++) {
            const px = x + r() * slab;
            const py = y + r() * slab;
            const rad = 40 + r() * 120;
            const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
            g.addColorStop(0, r() > 0.5 ? 'rgba(255,248,235,0.06)' : 'rgba(15,15,14,0.07)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.fillRect(x, y, slab, slab);
          }
        }
      }

      for (let i = 0; i < 14000; i++) {
        const x = r() * w;
        const y = r() * h;
        const s = 0.6 + r() * 2.4;
        const p = r();
        ctx.fillStyle =
          p < 0.33
            ? `rgba(228,220,205,${0.12 + r() * 0.3})`
            : p < 0.66
              ? `rgba(35,34,32,${0.15 + r() * 0.3})`
              : `rgba(150,143,132,${0.12 + r() * 0.25})`;
        ctx.beginPath();
        ctx.ellipse(x, y, s, s * (0.5 + r() * 0.6), r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < 42; i++) {
        const x = r() * w;
        const y = r() * h;
        const a = r() * Math.PI;
        const l = 20 + r() * 130;
        ctx.strokeStyle = `rgba(235,228,215,${0.04 + r() * 0.08})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(22,22,21,0.72)';
      ctx.lineWidth = 4;
      for (let i = 0; i <= 2; i++) {
        const p = i * slab;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 2; i++) {
        const p = i * slab + 3;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }

      for (let i = 0; i < 20; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 15 + r() * 60;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, 'rgba(18,17,16,0.12)');
        g.addColorStop(1, 'rgba(18,17,16,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    },
    { repeat: [1 / 2.4, 1 / 2.4] },
  );
}

function makeConcreteTexture() {
  const r = mulberry32(29);
  return createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#6e6b64';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 300; i++) {
        const x = r() * w;
        const y = r() * h;
        const rx = 20 + r() * 150;
        const ry = rx * (0.3 + r() * 0.6);
        ctx.fillStyle =
          r() > 0.55 ? `rgba(210,204,192,${0.02 + r() * 0.045})` : `rgba(24,23,22,${0.025 + r() * 0.06})`;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 5200; i++) {
        const x = r() * w;
        const y = r() * h;
        ctx.fillStyle =
          r() > 0.45 ? `rgba(22,21,20,${0.08 + r() * 0.3})` : `rgba(205,198,185,${0.05 + r() * 0.15})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.5 + r() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 26; i++) {
        const x = r() * w;
        const y = r() * h * 0.6;
        const len = 80 + r() * 420;
        const wd = 1.5 + r() * 7;
        const g = ctx.createLinearGradient(0, y, 0, y + len);
        g.addColorStop(0, `rgba(16,15,14,${0.05 + r() * 0.09})`);
        g.addColorStop(1, 'rgba(16,15,14,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, wd, len);
      }

      ctx.strokeStyle = 'rgba(20,19,18,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 512);
      ctx.lineTo(w, 512);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(18,17,16,0.24)';
      ctx.lineWidth = 1.2;
      for (let c = 0; c < 4; c++) {
        let x = r() * w;
        let y = r() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 10; s++) {
          x += (r() - 0.5) * 70;
          y += (r() - 0.4) * 50;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    { repeat: [1 / 4, 1 / 4] },
  );
}

function makeBrickTexture() {
  const r = mulberry32(77);
  return createCanvasTexture(
    1024,
    768,
    (ctx, w, h) => {
      ctx.fillStyle = '#2b2623';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(255,240,225,0.04)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(r() * w, r() * h, 2, 2);
      }

      const rows = 14;
      const rowH = h / rows;
      const cols = 6;
      const bw = w / cols;
      const gap = 4.2;
      for (let row = 0; row < rows; row++) {
        const off = row % 2 ? -bw / 2 : 0;
        for (let c = -1; c <= cols; c++) {
          const x = c * bw + off + gap / 2;
          const y = row * rowH + gap / 2;
          const tw = bw - gap;
          const th = rowH - gap;
          const hue = 10 + r() * 20;
          const sat = 22 + r() * 18;
          let light = 26 + r() * 13;
          if (r() < 0.08) light -= 9;
          if (r() < 0.06) light += 8;
          const col = `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${light.toFixed(0)}%)`;

          rr(ctx, x, y, tw, th, 2.6);
          ctx.fillStyle = col;
          ctx.fill();

          ctx.save();
          rr(ctx, x, y, tw, th, 2.6);
          ctx.clip();
          ctx.fillStyle = 'rgba(255,235,215,0.09)';
          ctx.fillRect(x, y, tw, 3);
          const bs = ctx.createLinearGradient(0, y + th - 10, 0, y + th);
          bs.addColorStop(0, 'rgba(0,0,0,0)');
          bs.addColorStop(1, 'rgba(0,0,0,0.3)');
          ctx.fillStyle = bs;
          ctx.fillRect(x, y + th - 10, tw, 10);

          const n = 12 + Math.floor(r() * 16);
          for (let i = 0; i < n; i++) {
            ctx.fillStyle = r() > 0.55 ? `rgba(255,225,200,${0.04 + r() * 0.07})` : `rgba(15,8,5,${0.06 + r() * 0.12})`;
            ctx.fillRect(x + r() * tw, y + r() * th, 1 + r() * 3, 1 + r() * 1.5);
          }
          if (r() < 0.14) {
            ctx.fillStyle = 'rgba(150,130,120,0.22)';
            ctx.beginPath();
            ctx.arc(x + (r() > 0.5 ? tw : 0), y + (r() > 0.5 ? th : 0), 4 + r() * 7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      const sg = ctx.createLinearGradient(0, 0, 0, h);
      sg.addColorStop(0, 'rgba(10,8,7,0.2)');
      sg.addColorStop(0.22, 'rgba(10,8,7,0)');
      sg.addColorStop(0.8, 'rgba(10,8,7,0)');
      sg.addColorStop(1, 'rgba(10,8,7,0.32)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    },
    { repeat: [1 / 1.6, 1 / 1.12] },
  );
}

function makeTileTexture() {
  const r = mulberry32(103);
  return createCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#071013';
      ctx.fillRect(0, 0, w, h);
      const n = 8;
      const s = w / n;
      const gap = 3.2;
      for (let ty = 0; ty < n; ty++) {
        for (let tx = 0; tx < n; tx++) {
          const x = tx * s + gap / 2;
          const y = ty * s + gap / 2;
          const tw = s - gap;
          const th = s - gap;
          const hue = 178 + r() * 14;
          const sat = 24 + r() * 16;
          const l = 15 + r() * 10 + (r() < 0.1 ? 9 : 0);

          rr(ctx, x, y, tw, th, 6);
          const g = ctx.createLinearGradient(x, y, x + tw, y + th);
          g.addColorStop(0, `hsl(${hue.toFixed(0)} ${(sat + 4).toFixed(0)}% ${(l + 8).toFixed(0)}%)`);
          g.addColorStop(0.42, `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${l.toFixed(0)}%)`);
          g.addColorStop(1, `hsl(${hue.toFixed(0)} ${(sat + 2).toFixed(0)}% ${(l - 6).toFixed(0)}%)`);
          ctx.fillStyle = g;
          ctx.fill();

          ctx.save();
          rr(ctx, x, y, tw, th, 6);
          ctx.clip();
          const rg = ctx.createLinearGradient(x, y + th * 0.55, x + tw * 0.8, y);
          rg.addColorStop(0, 'rgba(255,255,255,0)');
          rg.addColorStop(0.62, `rgba(205,245,235,${0.02 + r() * 0.05})`);
          rg.addColorStop(0.78, `rgba(225,255,248,${0.05 + r() * 0.08})`);
          rg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(x, y, tw, th);

          for (let i = 0; i < 5; i++) {
            const px = x + r() * tw;
            const py = y + r() * th;
            const rad = 14 + r() * 46;
            const mg = ctx.createRadialGradient(px, py, 0, px, py, rad);
            mg.addColorStop(0, r() > 0.5 ? 'rgba(160,220,210,0.07)' : 'rgba(0,8,10,0.12)');
            mg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = mg;
            ctx.fillRect(x, y, tw, th);
          }
          if (r() < 0.22) {
            ctx.strokeStyle = `rgba(190,238,225,${0.07 + r() * 0.08})`;
            ctx.lineWidth = 1 + r() * 1.2;
            const sx = x + r() * tw;
            const sy = y + r() * th;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + (r() - 0.5) * 50, sy + (r() - 0.5) * 50);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(215,255,245,0.2)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 2);
          ctx.lineTo(x + tw - 6, y + 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 6);
          ctx.lineTo(x + 2, y + th - 6);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,0.5)';
          ctx.beginPath();
          ctx.moveTo(x + 6, y + th - 2);
          ctx.lineTo(x + tw - 6, y + th - 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      const gg = ctx.createLinearGradient(0, 0, 0, h);
      gg.addColorStop(0, 'rgba(0,0,0,0)');
      gg.addColorStop(0.75, 'rgba(0,0,0,0)');
      gg.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, w, h);
    },
    { repeat: [1 / 1.2, 1 / 1.2] },
  );
}

function makeEdgeStoneTexture() {
  const r = mulberry32(131);
  return createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#b3b0a7';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 6000; i++) {
        const x = r() * w;
        const y = r() * h;
        const s = 0.6 + r() * 2.2;
        const p = r();
        ctx.fillStyle =
          p < 0.4
            ? `rgba(242,238,228,${0.18 + r() * 0.32})`
            : p < 0.75
              ? `rgba(44,43,41,${0.16 + r() * 0.3})`
              : `rgba(130,126,118,${0.18 + r() * 0.25})`;
        ctx.beginPath();
        ctx.arc(x, y, s, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 10; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 40 + r() * 80;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, r() > 0.5 ? 'rgba(255,250,235,0.06)' : 'rgba(30,29,27,0.07)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 28; i++) {
        ctx.strokeStyle = `rgba(65,63,58,${0.05 + r() * 0.08})`;
        ctx.lineWidth = 1;
        const x = r() * w;
        const y = r() * h;
        const a = r() * Math.PI;
        const l = 20 + r() * 90;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        ctx.stroke();
      }
    },
    { repeat: [1 / 1.6, 1 / 1.6] },
  );
}

function makeSafetyTexture() {
  const r = mulberry32(151);
  return createCanvasTexture(
    256,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#777b78';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) {
        const p = r();
        ctx.fillStyle =
          p < 0.45
            ? `rgba(235,235,225,${0.04 + r() * 0.09})`
            : p < 0.8
              ? `rgba(25,28,27,${0.06 + r() * 0.12})`
              : `rgba(70,80,75,${0.1 + r() * 0.1})`;
        ctx.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
      }
      for (let i = 0; i < 26; i++) {
        const y = r() * h;
        const len = 40 + r() * 200;
        const x = r() * w;
        ctx.strokeStyle = `rgba(16,18,17,${0.05 + r() * 0.14})`;
        ctx.lineWidth = 2 + r() * 8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y + (r() - 0.5) * 10);
        ctx.stroke();
      }

      const x0 = 26;
      const y0 = 240;
      const rw = w - 52;
      const rh = 544;
      rr(ctx, x0, y0, rw, rh, 14);
      ctx.fillStyle = '#e6e2d6';
      ctx.fill();
      ctx.save();
      rr(ctx, x0, y0, rw, rh, 14);
      ctx.clip();
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = r() < 0.5 ? `rgba(255,255,250,${0.1 + r() * 0.25})` : `rgba(55,55,50,${0.05 + r() * 0.14})`;
        ctx.fillRect(x0 + r() * rw, y0 + r() * rh, 1 + r() * 3, 1 + r() * 3);
      }
      for (let i = 0; i < 16; i++) {
        const x = x0 + r() * rw;
        const y = y0 + r() * rh;
        const rad = 8 + r() * 30;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, `rgba(90,92,87,${0.08 + r() * 0.15})`);
        g.addColorStop(1, 'rgba(90,92,87,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 28; i++) {
        const e = r();
        let x;
        let y;
        if (e < 0.25) {
          x = x0 + r() * rw;
          y = y0;
        } else if (e < 0.5) {
          x = x0 + r() * rw;
          y = y0 + rh;
        } else if (e < 0.75) {
          x = x0;
          y = y0 + r() * rh;
        } else {
          x = x0 + rw;
          y = y0 + r() * rh;
        }
        ctx.fillStyle = 'rgba(110,114,109,0.65)';
        ctx.beginPath();
        ctx.arc(x, y, 2 + r() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,250,0.35)';
      ctx.lineWidth = 3;
      rr(ctx, x0 + 2, y0 + 2, rw - 4, rh - 4, 12);
      ctx.stroke();
    },
    { repeat: [1 / 0.24, 1] },
  );
}

function makeBallastTexture() {
  const r = mulberry32(173);
  return createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#1b1a18';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1100; i++) {
        const x = r() * w;
        const y = r() * h;
        const rx = 4 + r() * 13;
        const ry = 3 + r() * 8;
        const rot = r() * Math.PI;
        const l = 13 + r() * 26 + (r() < 0.12 ? 12 : 0);
        const hue = 22 + r() * 22;
        const sat = 4 + r() * 9;
        ctx.fillStyle = `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${l.toFixed(0)}%)`;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,240,220,${0.05 + r() * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.5, ry * 0.4, rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(x + rx * 0.2, y + ry * 0.4, rx * 0.6, ry * 0.45, rot, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeat: [1 / 1.5, 1 / 1.5] },
  );
}

function tuneMaterial(m, tex) {
  switch (m.name) {
    case 'Floor':
      m.map = tex.floor;
      m.color.set(0xffffff);
      m.roughness = 0.54;
      m.metalness = 0.06;
      m.envMapIntensity = 0.6;
      break;
    case 'EdgeStone':
      m.map = tex.edge;
      m.color.set(0xffffff);
      m.roughness = 0.48;
      m.envMapIntensity = 0.5;
      break;
    case 'SafetyStrip':
      m.map = tex.safety;
      m.color.set(0xffffff);
      m.roughness = 0.7;
      m.metalness = 0.04;
      m.envMapIntensity = 0.25;
      break;
    case 'ConcreteCeiling':
      m.map = tex.concrete;
      m.color.set(0xffffff);
      m.roughness = 0.95;
      m.envMapIntensity = 0.18;
      break;
    case 'ConcreteBeam':
      m.map = tex.concrete;
      m.color.set(0xd8d2c8);
      m.roughness = 0.93;
      m.envMapIntensity = 0.2;
      break;
    case 'ConcreteEnd':
      m.map = tex.concrete;
      m.color.set(0xc7c1b8);
      m.roughness = 0.94;
      m.envMapIntensity = 0.16;
      break;
    case 'Concrete':
      m.map = tex.concrete;
      m.color.set(0xccc7be);
      m.roughness = 0.92;
      m.envMapIntensity = 0.2;
      break;
    case 'ConcreteDark':
      m.map = tex.concrete;
      m.color.set(0x8a8782);
      m.roughness = 0.92;
      m.envMapIntensity = 0.25;
      break;
    case 'TunnelDark':
      m.color.set(0x0c0d0d);
      m.roughness = 1;
      m.metalness = 0;
      m.envMapIntensity = 0.05;
      break;
    case 'Ballast':
      m.map = tex.ballast;
      m.color.set(0xffffff);
      m.roughness = 0.96;
      m.envMapIntensity = 0.1;
      break;
    case 'SleeperConcrete':
      m.map = tex.concrete;
      m.color.set(0xb0aaa0);
      m.roughness = 0.9;
      m.envMapIntensity = 0.15;
      break;
    case 'RailSteel':
      m.color.set(0x9ea3a6);
      m.roughness = 0.22;
      m.metalness = 0.96;
      m.envMapIntensity = 1.45;
      break;
    case 'ThirdRailCover':
      m.color.set(0x8a772c);
      m.roughness = 0.58;
      m.metalness = 0.1;
      m.envMapIntensity = 0.4;
      break;
    case 'Brick':
      m.map = tex.brick;
      m.color.set(0xffffff);
      m.roughness = 0.88;
      m.metalness = 0;
      m.envMapIntensity = 0.3;
      break;
    case 'WallTile':
      m.map = tex.tile;
      m.color.set(0xffffff);
      m.roughness = 0.25;
      m.metalness = 0.38;
      m.envMapIntensity = 1.35;
      break;
    case 'WallTileTrim':
      m.map = tex.tile;
      m.color.set(0xaab8b8);
      m.roughness = 0.22;
      m.metalness = 0.4;
      m.envMapIntensity = 1.4;
      break;
    case 'MetalFrame':
      m.color.set(0x2b2f32);
      m.roughness = 0.34;
      m.metalness = 0.8;
      m.envMapIntensity = 1.1;
      break;
    case 'MetalLight':
      m.color.set(0xa3a9ad);
      m.roughness = 0.24;
      m.metalness = 0.9;
      m.envMapIntensity = 1.3;
      break;
    case 'CounterTop':
      m.color.set(0x7f878a);
      m.roughness = 0.28;
      m.metalness = 0.65;
      m.envMapIntensity = 1;
      break;
    case 'KioskBody':
      m.color.set(0x1c2830);
      m.roughness = 0.42;
      m.metalness = 0.3;
      m.envMapIntensity = 0.8;
      break;
    case 'KioskFascia':
      m.color.set(0x0f181d);
      m.roughness = 0.38;
      m.metalness = 0.3;
      m.envMapIntensity = 0.8;
      break;
    case 'KioskDoor':
      m.color.set(0x24414c);
      m.roughness = 0.46;
      m.metalness = 0.25;
      m.envMapIntensity = 0.8;
      break;
    case 'KioskInterior':
      m.color.set(0x3f4a4a);
      m.roughness = 0.88;
      m.envMapIntensity = 0.15;
      break;
    case 'KioskFloor':
      m.color.set(0x2d3032);
      m.roughness = 0.7;
      m.envMapIntensity = 0.3;
      break;
    case 'ShelfWood':
      m.color.set(0x7a5736);
      m.roughness = 0.66;
      m.envMapIntensity = 0.3;
      break;
    case 'Tray':
      m.color.set(0x9ca2a4);
      m.roughness = 0.3;
      m.metalness = 0.7;
      m.envMapIntensity = 1;
      break;
    case 'FridgeBack':
      m.color.set(0xd8eff5);
      m.emissive.set(0xbfe9ff);
      m.emissiveIntensity = 1.25;
      m.roughness = 0.35;
      break;
    case 'FridgeLight':
      m.color.set(0xe6f6ff);
      m.emissive.set(0xcdeeff);
      m.emissiveIntensity = 3.4;
      break;
    case 'Fluorescent':
      m.color.set(0xfff8ea);
      m.emissive.set(0xfff1d6);
      m.emissiveIntensity = 4.2;
      m.roughness = 0.35;
      break;
    case 'WarmLight':
      m.color.set(0xffd9a0);
      m.emissive.set(0xffb35c);
      m.emissiveIntensity = 2.5;
      break;
    case 'SignNavy':
      m.color.set(0x0f2030);
      m.roughness = 0.42;
      m.metalness = 0.15;
      m.envMapIntensity = 0.5;
      break;
    case 'BoardCase':
      m.color.set(0x0a0b0c);
      m.roughness = 0.42;
      m.metalness = 0.45;
      m.envMapIntensity = 0.9;
      break;
    case 'BenchWood':
      m.color.set(0x5c4938);
      m.roughness = 0.68;
      m.envMapIntensity = 0.3;
      break;
    case 'BenchMetal':
      m.color.set(0x2e3438);
      m.roughness = 0.36;
      m.metalness = 0.8;
      m.envMapIntensity = 1;
      break;
    case 'BinBody':
      m.color.set(0x4a5054);
      m.roughness = 0.5;
      m.metalness = 0.6;
      m.envMapIntensity = 0.9;
      break;
    case 'BinLid':
      m.color.set(0xd06f22);
      m.roughness = 0.52;
      m.metalness = 0.25;
      m.envMapIntensity = 0.6;
      break;
    case 'RedLight':
      m.color.set(0xff2a1a);
      m.emissive.set(0xff2a1a);
      m.emissiveIntensity = 4.5;
      break;
    case 'GreenLight':
      m.color.set(0x2cff64);
      m.emissive.set(0x2cff64);
      m.emissiveIntensity = 3.6;
      break;
    default: {
      const n = m.name || '';
      if (n.startsWith('Cloth_')) {
        m.roughness = Math.max(m.roughness ?? 0.8, 0.8);
        m.envMapIntensity = 0.3;
      } else if (n.startsWith('Person_')) {
        m.roughness = Math.max(m.roughness ?? 0.6, 0.48);
        m.envMapIntensity = 0.4;
      } else if (n.startsWith('Product_')) {
        m.roughness = Math.max(m.roughness ?? 0.45, 0.36);
        m.metalness = Math.min(m.metalness ?? 0, 0.2);
        m.envMapIntensity = 0.75;
      } else if (n === 'Bakery') {
        m.roughness = 0.64;
        m.envMapIntensity = 0.35;
      } else if (n === 'BakeryDark') {
        m.roughness = 0.72;
        m.envMapIntensity = 0.3;
      } else if (n === 'Shoes') {
        m.roughness = 0.6;
        m.envMapIntensity = 0.4;
      } else if (n === 'AdSurface') {
        m.color.set(0xb9b6ae);
        m.roughness = 0.5;
      }
      break;
    }
  }
  m.needsUpdate = true;
}

function flipCanvasRows(t) {
  // GLB "fit" UVs on the track wall sample canvas rows top-down.
  t.flipY = false;
  t.needsUpdate = true;
  return t;
}

export function applyStationMaterials(root) {
  const tex = {
    floor: makeFloorTexture(),
    concrete: makeConcreteTexture(),
    brick: makeBrickTexture(),
    tile: makeTileTexture(),
    edge: makeEdgeStoneTexture(),
    safety: makeSafetyTexture(),
    ballast: makeBallastTexture(),
    // GLB "fit" UVs on the track wall arrive rotated 180 degrees.
    plate: flipCanvasRows(createWallPlateTexture()),
    posters: Array.from({ length: 6 }, (_, i) => flipCanvasRows(createPosterTexture(i))),
  };

  const glass = new THREE.MeshPhysicalMaterial({
    name: 'GlassRuntime',
    color: 0xd8f3ef,
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
    envMapIntensity: 1.25,
    clearcoat: 0.4,
    clearcoatRoughness: 0.08,
  });

  const plateMat = new THREE.MeshStandardMaterial({
    name: 'WallPlateRuntime',
    map: tex.plate,
    emissiveMap: tex.plate,
    emissive: 0xffffff,
    emissiveIntensity: 0.38,
    roughness: 0.42,
    metalness: 0.12,
    envMapIntensity: 0.7,
  });

  const adMats = tex.posters.map(
    (map) =>
      new THREE.MeshStandardMaterial({
        name: 'PosterRuntime',
        map,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: 0.72,
        roughness: 0.26,
        metalness: 0,
        envMapIntensity: 0.5,
      }),
  );

  const seen = new Set();
  const stats = { ads: 0, plates: 0, glass: 0, materials: 0, unrecognized: [] };

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const name = obj.name;
    const m = obj.material;

    if (/^AdPanel_\d+$/.test(name)) {
      const idx = parseInt(name.slice('AdPanel_'.length), 10) % adMats.length;
      obj.material = adMats[idx];
      obj.userData.adIndex = idx;
      stats.ads++;
      return;
    }
    if (/^WallPlate_\d+$/.test(name)) {
      obj.material = plateMat;
      stats.plates++;
      return;
    }
    if (!m || Array.isArray(m)) return;
    if (m.name === 'Glass') {
      obj.material = glass;
      stats.glass++;
      return;
    }
    if (seen.has(m)) return;
    seen.add(m);
    if (!KNOWN.has(m.name)) stats.unrecognized.push(m.name || '(unnamed)');
    tuneMaterial(m, tex);
    stats.materials++;
  });

  const posterMaterial = (i) => adMats[((i % adMats.length) + adMats.length) % adMats.length];

  return { tex, glass, plateMat, posterMaterial, adMats, stats };
}

const KNOWN = new Set([
  'Floor',
  'EdgeStone',
  'SafetyStrip',
  'ConcreteCeiling',
  'ConcreteBeam',
  'ConcreteEnd',
  'Concrete',
  'ConcreteDark',
  'TunnelDark',
  'Ballast',
  'SleeperConcrete',
  'RailSteel',
  'ThirdRailCover',
  'Brick',
  'WallTile',
  'WallTileTrim',
  'MetalFrame',
  'MetalLight',
  'CounterTop',
  'KioskBody',
  'KioskFascia',
  'KioskDoor',
  'KioskInterior',
  'KioskFloor',
  'ShelfWood',
  'Tray',
  'FridgeBack',
  'FridgeLight',
  'Fluorescent',
  'WarmLight',
  'SignNavy',
  'BoardCase',
  'BenchWood',
  'BenchMetal',
  'BinBody',
  'BinLid',
  'RedLight',
  'GreenLight',
  'AdSurface',
]);
