import * as THREE from 'three';

const TAU = Math.PI * 2;
const TEXT = 'Arial, "Helvetica Neue", sans-serif';
const SANS = '"Arial Black", "Arial Bold", Arial, sans-serif';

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

function makeSignMaterial(w, h, draw, brightness = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  draw(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;

  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: true });
  if (Array.isArray(brightness)) mat.color.setRGB(brightness[0], brightness[1], brightness[2]);
  else mat.color.setScalar(brightness);
  return mat;
}

function drawUSign(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f7cb32');
  g.addColorStop(1, '#e6ae12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(0, (i * h) / 28, w, 2);
  }
  ctx.strokeStyle = 'rgba(35,28,8,0.3)';
  ctx.lineWidth = 8;
  rr(ctx, 12, 12, w - 24, h - 24, 24);
  ctx.stroke();

  const bg = ctx.createLinearGradient(0, 42, 0, 368);
  bg.addColorStop(0, '#1764c8');
  bg.addColorStop(1, '#0a3e8d');
  rr(ctx, 40, 42, 326, 326, 42);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `900 250px ${SANS}`;
  ctx.fillText('U', 203, 322);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#121009';
  fitFont(ctx, 'Kurt-Schumacher-Platz', 800, TEXT, 132, w - 412 - 46, 58);
  ctx.fillText('Kurt-Schumacher-Platz', 412, 224);

  ctx.fillStyle = 'rgba(18,16,9,0.82)';
  track(ctx, 3);
  ctx.font = `700 46px ${TEXT}`;
  ctx.fillText('U6 · RICHTUNG ALT-TEGEL', 414, 322);
  track(ctx, 0);
}

function drawExitSign(dest) {
  return (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fdfcf6');
    g.addColorStop(1, '#e7e4d8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(20,22,24,0.2)';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    const base = 176;
    ctx.fillStyle = '#0e1113';
    ctx.font = `900 110px ${TEXT}`;
    track(ctx, 6);
    ctx.fillText('AUSGANG', 58, base);
    let x = 58 + ctx.measureText('AUSGANG').width + 52;
    track(ctx, 0);

    ctx.fillStyle = '#dba400';
    ctx.beginPath();
    ctx.arc(x, base - 36, 9, 0, TAU);
    ctx.fill();
    x += 42;

    fitFont(ctx, dest, 700, TEXT, 104, w - x - 150, 46);
    ctx.fillStyle = '#14181a';
    ctx.fillText(dest, x, base);

    const ax = w - 126;
    const ay = h / 2;
    const len = 78;
    const head = 32;
    const shaft = 15;
    ctx.fillStyle = '#0e1113';
    ctx.beginPath();
    ctx.moveTo(ax, ay - shaft);
    ctx.lineTo(ax + len - head, ay - shaft);
    ctx.lineTo(ax + len - head, ay - head * 1.05);
    ctx.lineTo(ax + len, ay);
    ctx.lineTo(ax + len - head, ay + head * 1.05);
    ctx.lineTo(ax + len - head, ay + shaft);
    ctx.lineTo(ax, ay + shaft);
    ctx.closePath();
    ctx.fill();
  };
}

function drawColumnSign(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f8f5ee');
  g.addColorStop(1, '#e2ded3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(12,18,22,0.22)';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  const bg = ctx.createLinearGradient(0, 140, 0, 324);
  bg.addColorStop(0, '#1764c8');
  bg.addColorStop(1, '#0a3e8d');
  rr(ctx, 48, 140, 184, 184, 26);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `900 142px ${SANS}`;
  ctx.fillText('U', 140, 288);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#12161a';
  fitFont(ctx, 'Kurt-Schumacher-Platz', 700, TEXT, 78, w - 280 - 40, 44);
  ctx.fillText('Kurt-Schumacher-Platz', 280, 204);

  ctx.fillStyle = '#102c56';
  track(ctx, 3);
  ctx.font = `800 42px ${TEXT}`;
  ctx.fillText('U6 · GLEIS 2', 282, 270);

  ctx.fillStyle = '#4e555c';
  ctx.font = `600 27px ${TEXT}`;
  ctx.fillText('RICHTUNG ALT-TEGEL', 282, 320);
  track(ctx, 0);
}

function drawKioskMain(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#17343d');
  g.addColorStop(1, '#0a1b21');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = -2; i < 24; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.024)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * 120, h);
    ctx.lineTo(i * 120 + 220, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,192,100,0.5)';
  ctx.lineWidth = 4;
  rr(ctx, 12, 12, w - 24, h - 24, 14);
  ctx.stroke();

  // amber baker's mark
  ctx.fillStyle = '#f0b24d';
  ctx.beginPath();
  ctx.arc(152, 152, 96, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5c3a17';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(152, 152, 80, 0, TAU);
  ctx.stroke();
  ctx.save();
  ctx.translate(152, 152);
  ctx.strokeStyle = '#56330f';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.quadraticCurveTo(-4, 0, 2, -54);
  ctx.stroke();
  ctx.fillStyle = '#56330f';
  for (let i = 0; i < 5; i++) {
    const y = -40 + i * 19;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 4, y);
      ctx.rotate(side * -0.62);
      ctx.beginPath();
      ctx.ellipse(side * 13, 0, 17, 7.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  const tg = ctx.createLinearGradient(0, 60, 0, 222);
  tg.addColorStop(0, '#fff0c8');
  tg.addColorStop(1, '#f3c676');
  ctx.fillStyle = tg;
  ctx.font = 'italic 900 168px Georgia, "Times New Roman", serif';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillText('Backwaren', 282, 208);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(255,205,130,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w - 336, 52);
  ctx.lineTo(w - 336, 252);
  ctx.stroke();

  ctx.fillStyle = '#ffca78';
  track(ctx, 6);
  ctx.font = `800 54px ${TEXT}`;
  ctx.fillText('TÄGLICH', w - 292, 128);
  ctx.fillText('FRISCH', w - 292, 194);
  ctx.fillStyle = 'rgba(255,240,215,0.66)';
  ctx.font = `600 31px ${TEXT}`;
  ctx.fillText('SEIT 1962', w - 292, 248);
  track(ctx, 0);
}

function drawFridgeSign(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1c90de');
  g.addColorStop(0.6, '#0f69b9');
  g.addColorStop(1, '#0a4a8e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) {
    const x = (i * 197 + 83) % w;
    const y = (i * 97 + 41) % h;
    const rad = 6 + ((i * 37) % 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, TAU);
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(0, 0, 0, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,20,60,0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // snowflake
  ctx.save();
  ctx.translate(112, 172);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(-56, 0);
    ctx.lineTo(56, 0);
    ctx.stroke();
    for (const sx of [-28, 28]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 15, -14);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 15, 14);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  fitFont(ctx, 'KALTGETRÄNKE', 900, SANS, 116, w - 214 - 268, 64);
  ctx.fillText('KALTGETRÄNKE', 210, 176);

  ctx.fillStyle = 'rgba(236,250,255,0.84)';
  track(ctx, 1);
  ctx.font = `700 39px ${TEXT}`;
  ctx.fillText('WASSER · SOFTDRINKS · BIER · ENERGY', 212, 264);
  track(ctx, 0);

  rr(ctx, w - 254, 56, 218, 88, 44);
  ctx.fillStyle = '#ffcf33';
  ctx.fill();
  ctx.fillStyle = '#0b2c4a';
  ctx.textAlign = 'center';
  ctx.font = `900 45px ${SANS}`;
  ctx.fillText('EISKALT', w - 145, 116);
  ctx.textAlign = 'left';
}

function nowTime(d) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const ANNOUNCEMENTS = [
  'ACHTUNG LIEBE FAHRGÄSTE · WEGEN EINER TECHNISCHEN STÖRUNUNG IM U6-TUNNEL KOMMT ES ZU UNREGELMÄSSIGKEITEN UND VERSPÄTUNGEN',
  'DIE DURCHSAGE · WEGEN TECHNISCHER STÖRUNUNG FAHREN DIE ZÜGE NUR IN UNGEWÖHNLICHEN ABSTÄNDEN · BITTE RECHNEN SIE MIT VERÄNDERTEN ABFAHRTSZEITEN',
  'ACHTUNG · AUFGRUND EINER BETRIEBLICHEN STÖRUNUNG BEGINNT DIE FAHRT RICHTUNG ALT-TEGEL HEUTE VOM GLEIS 1',
];
const FIXED_ANNOUNCEMENT = 'ACHTUNG LIEBE FAHRGÄSTE · DIE TECHNISCHEN STÖRUNUNGEN SIND BEHOBEN · DER BETRIEB LAUFEN WIEDER REGELMÄSSIG';

function createBoard(spec, service) {
  const W = 1024;
  const H = 388;
  const PITCH = 4;
  const COLS = W / PITCH;
  const ROWS = H / PITCH;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const src = document.createElement('canvas');
  src.width = W;
  src.height = H;
  const s = src.getContext('2d', { willReadFrequently: true });

  const bg = document.createElement('canvas');
  bg.width = W;
  bg.height = H;
  const bctx = bg.getContext('2d');
  bctx.fillStyle = '#040302';
  bctx.fillRect(0, 0, W, H);
  bctx.fillStyle = 'rgba(56,32,10,0.5)';
  for (let gy = 0; gy < ROWS; gy++) {
    for (let gx = 0; gx < COLS; gx++) {
      bctx.beginPath();
      bctx.arc(gx * PITCH + 2, gy * PITCH + 2, 1.12, 0, TAU);
      bctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: true });
  mat.color.setRGB(1.34, 1.3, 1.22);

  const rows = spec.dests.map((dest, i) => ({ dest, due: 110 + i * 200, cancelled: false, delay: 0 }));

  function tick(dt) {
    for (const r of rows) {
      r.due -= dt;
      if (r.due > -18) continue;
      r.due = (service.disrupted ? 300 : 170) + Math.random() * (service.disrupted ? 460 : 230);
      r.cancelled = service.disrupted && Math.random() < 0.3;
      r.delay = !r.cancelled && service.disrupted && Math.random() < 0.6 ? 2 + Math.floor(Math.random() * 8) : 0;
    }
  }

  const statusOf = (r) => {
    if (r.cancelled) return 'FÄLLT AUS';
    if (r.delay) return `+${r.delay}'`;
    return `${Math.max(1, Math.ceil(r.due / 60))}'`;
  };

  function drawRow(y, dest, status, cancelled) {
    s.strokeStyle = cancelled ? '#ff4a38' : '#ffffff';
    s.lineWidth = 2.6;
    rr(s, 24, y, 84, 58, 5);
    s.stroke();
    s.textAlign = 'center';
    s.font = `900 38px ${TEXT}`;
    s.fillText('U6', 66, y + 43);
    s.textAlign = 'left';
    s.font = `800 52px ${TEXT}`;
    track(s, 1);
    s.fillText(dest, 130, y + 45);
    track(s, 0);
    s.textAlign = 'right';
    s.font = status.length > 4 ? `700 40px ${TEXT}` : `800 54px ${TEXT}`;
    s.fillText(status, W - 26, y + 45);
    s.textAlign = 'left';
  }

  function drawBoard(elapsed) {
    const d = new Date();
    const announcing = elapsed < service.announceUntil;
    const ticker = announcing ? service.announceText : service.disrupted ? spec.stallTicker : spec.ticker;

    s.save();
    s.textBaseline = 'alphabetic';
    s.textAlign = 'left';
    s.fillStyle = '#000000';
    s.fillRect(0, 0, W, H);
    s.fillStyle = '#ffffff';

    track(s, 4);
    s.font = `700 30px ${TEXT}`;
    s.fillText(`U6 · ${spec.gleis}${announcing ? ' · ACHTUNG' : ''}`, 26, 50);
    track(s, 3);
    s.textAlign = 'right';
    s.fillText(nowTime(d), W - 26, 50);
    s.textAlign = 'left';
    track(s, 0);
    s.fillRect(24, 68, W - 48, 2);

    drawRow(90, rows[0].dest, statusOf(rows[0]), rows[0].cancelled);
    drawRow(164, rows[1].dest, statusOf(rows[1]), rows[1].cancelled);
    s.fillRect(24, 240, W - 48, 2);

    s.save();
    s.beginPath();
    s.rect(24, 248, W - 214, 96);
    s.clip();
    s.fillStyle = announcing ? '#ff5b46' : '#ffffff';
    s.font = `600 40px ${TEXT}`;
    track(s, 1);
    const tw = s.measureText(ticker).width;
    track(s, 0);
    const span = tw + 160;
    const tx = 24 - ((elapsed * 112) % span);
    track(s, 1);
    s.fillText(ticker, tx, 312);
    s.fillText(ticker, tx + span, 312);
    track(s, 0);
    s.restore();

    s.fillStyle = '#ffffff';
    s.strokeStyle = '#ffffff';
    s.lineWidth = 2.4;
    rr(s, W - 178, 264, 152, 62, 6);
    s.stroke();
    s.textAlign = 'center';
    s.font = `800 36px ${TEXT}`;
    s.fillText(spec.gleis.replace('GLEIS ', 'Gleis '), W - 102, 306);
    s.textAlign = 'left';
    s.restore();

    const img = s.getImageData(0, 0, W, H).data;
    ctx.drawImage(bg, 0, 0);
    for (let gy = 0; gy < ROWS; gy++) {
      const py = gy * PITCH + 2;
      for (let gx = 0; gx < COLS; gx++) {
        const px = gx * PITCH + 2;
        const off = (py * W + px) * 4;
        const r = img[off];
        const g = img[off + 1];
        const v = Math.max(r, g);
        if (v < 26) continue;
        const a = Math.min(1, v / 255);
        const red = r > g * 1.4;
        ctx.fillStyle = red
          ? `rgb(${Math.round(150 + 105 * a)},${Math.round(24 + 46 * a)},${Math.round(18 + 34 * a)})`
          : `rgb(${Math.round(176 + 76 * a)},${Math.round(76 + 98 * a)},${Math.round(6 + 48 * a)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.62, 0, TAU);
        ctx.fill();
        if (a > 0.78) {
          ctx.fillStyle = red ? 'rgba(255,196,182,0.5)' : 'rgba(255,242,205,0.55)';
          ctx.beginPath();
          ctx.arc(px - 0.25, py - 0.25, 0.78, 0, TAU);
          ctx.fill();
        }
      }
    }
    tex.needsUpdate = true;
  }

  drawBoard(0);
  return { tex, mat, drawBoard, tick };
}

function createClock() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: true });
  mat.color.setScalar(0.92);

  function hand(angle, len, tail, width, color) {
    const c = S / 2;
    const dx = Math.sin(angle);
    const dy = -Math.cos(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c - dx * tail, c - dy * tail);
    ctx.lineTo(c + dx * len, c + dy * len);
    ctx.stroke();
  }

  function drawClock(date) {
    const c = S / 2;
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#07090a';
    ctx.fillRect(0, 0, S, S);

    const rim = ctx.createLinearGradient(0, 0, S, S);
    rim.addColorStop(0, '#3a4247');
    rim.addColorStop(0.45, '#121618');
    rim.addColorStop(1, '#333c41');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(c, c, 252, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0c0f11';
    ctx.beginPath();
    ctx.arc(c, c, 238, 0, TAU);
    ctx.fill();

    const face = ctx.createRadialGradient(c - 40, c - 52, 20, c, c, 228);
    face.addColorStop(0, '#fbf9f1');
    face.addColorStop(1, '#d7d3c6');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(c, c, 226, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#15181a';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const major = i % 5 === 0;
      const inner = major ? 188 : 204;
      const outer = 214;
      ctx.lineWidth = major ? 7 : 3;
      ctx.beginPath();
      ctx.moveTo(c + Math.sin(a) * inner, c - Math.cos(a) * inner);
      ctx.lineTo(c + Math.sin(a) * outer, c - Math.cos(a) * outer);
      ctx.stroke();
    }

    ctx.fillStyle = '#13171a';
    ctx.font = `700 44px ${TEXT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('12', c, c - 152);
    ctx.fillText('3', c + 154, c);
    ctx.fillText('6', c, c + 156);
    ctx.fillText('9', c - 154, c);

    ctx.fillStyle = '#6d6f6a';
    ctx.font = `700 20px ${TEXT}`;
    ctx.fillText('BVG', c, c + 70);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    const ms = date.getMilliseconds();
    const sec = date.getSeconds() + ms / 1000;
    const min = date.getMinutes() + sec / 60;
    const hr = (date.getHours() % 12) + min / 60;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    hand((hr / 12) * TAU, 116, 16, 15, '#111315');
    hand((min / 60) * TAU, 170, 22, 10, '#111315');
    ctx.restore();
    hand((sec / 60) * TAU, 186, 44, 5, '#cf2b22');

    ctx.fillStyle = '#16191b';
    ctx.beginPath();
    ctx.arc(c, c, 16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c9312a';
    ctx.beginPath();
    ctx.arc(c, c, 6, 0, TAU);
    ctx.fill();
    tex.needsUpdate = true;
  }

  drawClock(new Date());
  return { tex, mat, drawClock };
}

export function createSigns(scene, opts = {}) {
  const group = new THREE.Group();
  group.name = 'SignageOverlays';
  scene.add(group);

  const addPlane = (name, mat, w, h, x, y, z, rotY = 0) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  };

  // The line is already compromised when you arrive; normal service comes back later.
  const service = { disrupted: true, announceText: '', announceUntil: 0 };
  const TICKER =
    'AM WOCHENENDE FÄHRT DIE U6 DURCHGEHEND BIS 04:00 UHR   +++   NACHTBUSSE AB KURT-SCHUMACHER-PLATZ   +++   BITTE ABSTAND ZUR GLEISKANTE HALTEN';
  const STALL_TICKER =
    'STÖRUNUNG IM U6-BETRIEB · UNGEWÖHNLICHE ABSTÄNDE · VERSPÄTUNGEN MÖGLICH   +++   BITTE ABSTAND ZUR GLEISKANTE HALTEN   +++   FAHRAUSKÜNFTE AM AUSGANG';

  const boards = [
    createBoard(
      { gleis: 'GLEIS 2', dests: ['Alt-Tegel', 'Kurt-Schumacher-Pl.'], ticker: TICKER, stallTicker: STALL_TICKER },
      service,
    ),
    createBoard(
      { gleis: 'GLEIS 1', dests: ['Alt-Mariendorf', 'Kurt-Schumacher-Pl.'], ticker: TICKER, stallTicker: STALL_TICKER },
      service,
    ),
  ];

  // hanging board, one face per direction: Gleis 2 toward +z, Gleis 1 toward -z
  addPlane('DepartureBoard_Display', boards[0].mat, 2.33, 0.88, -1.495, 3.58, 7.06);
  addPlane('DepartureBoard_Display_Back', boards[1].mat, 2.33, 0.88, -1.495, 3.58, 6.82, Math.PI);

  const clock = createClock();
  addPlane('StationClock_Face', clock.mat, 0.8, 0.8, -3.225, 3.58, 7.06);

  // hanging U sign, both faces
  const uMat = makeSignMaterial(1360, 420, drawUSign, [1.2, 1.17, 1.09]);
  addPlane('USign_Overlay_Front', uMat, 1.36, 0.42, -2.05, 2.85, 2.07);
  addPlane('USign_Overlay_Back', uMat, 1.36, 0.42, -2.05, 2.85, 1.95, Math.PI);

  // exit signs, both faces
  const exit1 = makeSignMaterial(2048, 286, drawExitSign('KURT-SCHUMACHER-DAMM'), [1.12, 1.12, 1.08]);
  addPlane('ExitSign_1_Front', exit1, 2.72, 0.38, -0.8, 3.16, -14.424);
  addPlane('ExitSign_1_Back', exit1, 2.72, 0.38, -0.8, 3.16, -14.576, Math.PI);

  const exit2 = makeSignMaterial(2048, 286, drawExitSign('SCHARNWEBERSTRASSE'), [1.12, 1.12, 1.08]);
  addPlane('ExitSign_2_Front', exit2, 2.72, 0.38, -0.8, 3.16, -28.424);
  addPlane('ExitSign_2_Back', exit2, 2.72, 0.38, -0.8, 3.16, -28.576, Math.PI);

  // column station sign
  const colMat = makeSignMaterial(760, 464, drawColumnSign, 0.86);
  addPlane('ColumnSign_Overlay', colMat, 0.95, 0.58, -4.1, 2.06, 8.06);

  // kiosk fascia signs
  const kioskMat = makeSignMaterial(2048, 304, drawKioskMain, [1.12, 1.08, 0.98]);
  addPlane('KioskFascia_Main', kioskMat, 3.25, 0.48, -2.432, 2.79, 3.55, Math.PI / 2);

  const fridgeMat = makeSignMaterial(1536, 356, drawFridgeSign, [1.16, 1.2, 1.26]);
  addPlane('KioskFridge_Menu', fridgeMat, 2.25, 0.52, -2.432, 2.8, -3.35, Math.PI / 2);

  let elapsed = 0;
  let boardTimer = 0;
  let lastClockSecond = -1;
  let modeTimer = 105;
  let announceTimer = 12;
  let announceIdx = 0;
  const BOARD_INTERVAL = 1 / 9;
  const CLOCK_INTERVAL = 0.12;

  function announce() {
    service.announceText = service.disrupted
      ? ANNOUNCEMENTS[announceIdx++ % ANNOUNCEMENTS.length]
      : FIXED_ANNOUNCEMENT;
    service.announceUntil = elapsed + 15;
    if (opts.onAnnounce) opts.onAnnounce();
  }

  function update(dt) {
    elapsed += dt;

    modeTimer -= dt;
    if (modeTimer <= 0) {
      service.disrupted = !service.disrupted;
      modeTimer = service.disrupted ? 125 + Math.random() * 60 : 70 + Math.random() * 50;
      announce();
    }
    announceTimer -= dt;
    if (announceTimer <= 0) {
      announceTimer = 48 + Math.random() * 34;
      announce();
    }

    boards.forEach((b) => b.tick(dt));

    boardTimer += dt;
    if (boardTimer >= BOARD_INTERVAL) {
      boardTimer %= BOARD_INTERVAL;
      boards.forEach((b) => b.drawBoard(elapsed));
    }
    if (elapsedClock(dt)) {
      const now = new Date();
      const sec = Math.floor(now.getTime() / 1000);
      if (sec !== lastClockSecond) {
        lastClockSecond = sec;
        clock.drawClock(now);
      }
    }
  }

  let clockTimer = 0;
  function elapsedClock(dt) {
    clockTimer += dt;
    if (clockTimer < CLOCK_INTERVAL) return false;
    clockTimer %= CLOCK_INTERVAL;
    return true;
  }

  return { group, update, service };
}
