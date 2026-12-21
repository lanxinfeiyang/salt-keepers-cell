export const ROOM_WIDTH = 1280;
export const ROOM_HEIGHT = 720;

export const CELLAR_PALETTE = {
  void: '#050e11',
  wallDeep: '#0b1c20',
  wall: '#19363a',
  wallLit: '#27484b',
  mortar: '#061214',
  wallTint: ['#122a2e', '#163237', '#1b3a3e', '#10262a', '#1f3e42', '#0e2327', '#213f42'],
  floorDeep: '#0a1a1e',
  floor: '#172d31',
  floorLit: '#2a4245',
  salt: '#e8e2d0',
  saltDim: '#b9b7a4',
  saltGlow: '#f8efd8',
  copper: '#b57645',
  copperDark: '#654128',
  copperLight: '#e0aa73',
  patina: '#5b9489',
  iron: '#101d20',
  ironLight: '#2b3f42',
  ironEdge: '#4b6061',
  rust: '#995a35',
  rustDeep: '#5a3020',
  amber: '#ffc97a',
  amberDeep: '#e58b3f',
  flame: '#fff1bd',
  oak: '#493528',
  oakDark: '#281d17',
  oakLight: '#6c5039',
  tealMist: '#92bdb4',
};

export function createRoomCanvas(canvas) {
  canvas.width = ROOM_WIDTH;
  canvas.height = ROOM_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return ctx;
}

export function createCellarRng(seed = 1) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundedRectPath(ctx, x, y, w, h, radius = 4) {
  const r = Math.max(0, Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawStoneWall(ctx, x, y, w, h, options = {}) {
  const rng = createCellarRng(options.seed ?? 417);
  const palette = CELLAR_PALETTE.wallTint;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const base = ctx.createLinearGradient(x, y, x, y + h);
  base.addColorStop(0, '#09191d');
  base.addColorStop(0.32, '#132c30');
  base.addColorStop(0.7, '#183437');
  base.addColorStop(1, '#0c2024');
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);

  const courseMin = options.courseMin ?? 44;
  const courseMax = options.courseMax ?? 60;
  let rowY = y;
  while (rowY < y + h - 2) {
    const remaining = y + h - rowY;
    const rowH = remaining < courseMin * 1.25 ? remaining : courseMin + rng() * (courseMax - courseMin);
    let colX = x - rng() * 92;
    while (colX < x + w) {
      const blockW = 66 + rng() * 86;
      const gap = 2 + rng() * 1.6;
      const bx = Math.max(x, colX + gap);
      const bw = Math.min(x + w, colX + blockW - gap) - bx;
      if (bw > 10) drawStoneBlock(ctx, bx, rowY + gap, bw, Math.max(4, rowH - gap * 1.4), rng, palette);
      colX += blockW;
    }
    rowY += rowH;
  }

  const shade = ctx.createLinearGradient(x, y, x, y + h);
  shade.addColorStop(0, 'rgba(2, 8, 10, 0.55)');
  shade.addColorStop(0.16, 'rgba(2, 8, 10, 0.08)');
  shade.addColorStop(0.72, 'rgba(2, 8, 10, 0.03)');
  shade.addColorStop(1, 'rgba(2, 8, 10, 0.48)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

export function drawStoneFloor(ctx, area = {}, seed = 909) {
  const ax = area.x ?? 0;
  const ay = area.y ?? 588;
  const aw = area.w ?? ROOM_WIDTH;
  const ah = area.h ?? ROOM_HEIGHT - ay;
  const rng = createCellarRng(seed);
  const horizonY = 304;
  const bottomY = ay + ah;

  ctx.save();
  ctx.beginPath();
  ctx.rect(ax, ay, aw, ah);
  ctx.clip();

  const base = ctx.createLinearGradient(0, ay, 0, bottomY);
  base.addColorStop(0, '#0b1d21');
  base.addColorStop(0.42, '#162c30');
  base.addColorStop(0.78, '#11262a');
  base.addColorStop(1, '#08171a');
  ctx.fillStyle = base;
  ctx.fillRect(ax, ay, aw, ah);

  const jointXs = [-140, -10, 120, 258, 402, 548, 692, 832, 982, 1120, 1270, 1410];
  const rowEdges = [ay, ay + 15, ay + 34, ay + 58, ay + 89, ay + 127, bottomY];
  const projectX = (bottomX, atY) => 640 + (bottomX - 640) * ((atY - horizonY) / (bottomY - horizonY));

  for (let row = 0; row < rowEdges.length - 1; row++) {
    const yTop = rowEdges[row];
    const yBot = rowEdges[row + 1];
    for (let col = 0; col < jointXs.length - 1; col++) {
      const topL = projectX(jointXs[col], yTop);
      const topR = projectX(jointXs[col + 1], yTop);
      const botL = projectX(jointXs[col], yBot);
      const botR = projectX(jointXs[col + 1], yBot);
      if (Math.max(topR, botR) < ax || Math.min(topL, botL) > ax + aw) continue;
      const tone = 0.78 + rng() * 0.44;
      const g = ctx.createLinearGradient(0, yTop, 0, yBot);
      g.addColorStop(0, shadeHex('#1a3236', tone));
      g.addColorStop(0.55, shadeHex('#152b2f', tone * 0.94));
      g.addColorStop(1, shadeHex('#102428', tone * 0.9));
      ctx.beginPath();
      ctx.moveTo(topL + 1.5, yTop + 1.5);
      ctx.lineTo(topR - 1.5, yTop + 1.5);
      ctx.lineTo(botR - 1.8, yBot - 1.5);
      ctx.lineTo(botL + 1.8, yBot - 1.5);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(3, 11, 13, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(174, 205, 197, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(topL + 4, yTop + 3.5);
      ctx.lineTo(botL + 5, yBot - 3.5);
      ctx.stroke();
      if (rng() < 0.3) {
        ctx.strokeStyle = 'rgba(4, 13, 15, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const px = topL + (topR - topL) * (0.25 + rng() * 0.5);
        const py = yTop + (yBot - yTop) * 0.25;
        ctx.moveTo(px, py);
        ctx.lineTo(px + (rng() - 0.5) * 22, yBot - 2);
        ctx.stroke();
      }
    }
  }

  const sheen = ctx.createLinearGradient(0, ay, 0, bottomY);
  sheen.addColorStop(0, 'rgba(165, 207, 198, 0.08)');
  sheen.addColorStop(0.28, 'rgba(165, 207, 198, 0.015)');
  sheen.addColorStop(0.62, 'rgba(165, 207, 198, 0.075)');
  sheen.addColorStop(1, 'rgba(3, 11, 13, 0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(ax, ay, aw, ah);

  for (let p = 0; p < 16; p++) {
    const px = 80 + rng() * (aw - 160);
    const py = ay + 20 + rng() * (ah - 36);
    const rx = 18 + rng() * 66;
    const ry = 1.5 + rng() * 5;
    const puddle = ctx.createRadialGradient(px, py, 0, px, py, rx);
    puddle.addColorStop(0, `rgba(126, 173, 167, ${0.08 + rng() * 0.07})`);
    puddle.addColorStop(1, 'rgba(126, 173, 167, 0)');
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = puddle;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const wallShadow = ctx.createLinearGradient(0, ay, 0, ay + 28);
  wallShadow.addColorStop(0, 'rgba(2, 8, 10, 0.6)');
  wallShadow.addColorStop(1, 'rgba(2, 8, 10, 0)');
  ctx.fillStyle = wallShadow;
  ctx.fillRect(ax, ay, aw, 28);
  ctx.restore();
}

export function drawTideStains(ctx, region = {}, seed = 73) {
  const rx = region.x ?? 0;
  const ry = region.y ?? 250;
  const rw = region.w ?? 1200;
  const rh = region.h ?? 235;
  const rng = createCellarRng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  const bandCount = 7;
  for (let band = 0; band < bandCount; band++) {
    const y = ry + rh * (0.14 + band * 0.115 + (rng() - 0.5) * 0.02);
    const thickness = 4 + rng() * 15;
    ctx.beginPath();
    for (let x = rx - 20; x <= rx + rw + 20; x += 12) {
      const yy = y + Math.sin(x * 0.018 + band * 1.3) * 4.2 + Math.sin(x * 0.047 + band * 2.1) * 1.9;
      if (x === rx - 20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = `rgba(3, 15, 18, ${0.12 + rng() * 0.09})`;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = `rgba(222, 222, 200, ${0.045 + rng() * 0.05})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  for (let i = 0; i < 22; i++) {
    const dx = rx + rng() * rw;
    const top = ry - 90 + rng() * 90;
    const bottom = ry + 30 + rng() * (rh * 0.75);
    const width = 1 + rng() * 3.4;
    const streak = ctx.createLinearGradient(0, top, 0, bottom);
    streak.addColorStop(0, 'rgba(3, 14, 17, 0)');
    streak.addColorStop(0.35, `rgba(3, 14, 17, ${0.12 + rng() * 0.1})`);
    streak.addColorStop(1, 'rgba(3, 14, 17, 0.02)');
    ctx.fillStyle = streak;
    ctx.fillRect(dx, top, width, bottom - top);
    ctx.strokeStyle = `rgba(230, 224, 203, ${0.035 + rng() * 0.05})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(dx + width * 0.7 + 0.5, top + (bottom - top) * 0.25);
    ctx.lineTo(dx + width * 0.7 + 0.5, bottom);
    ctx.stroke();
  }

  for (let p = 0; p < 9; p++) {
    const px = rx + rng() * rw;
    const py = ry + rh * (0.35 + rng() * 0.6);
    const radius = 40 + rng() * 110;
    const damp = ctx.createRadialGradient(px, py, 0, px, py, radius);
    damp.addColorStop(0, `rgba(3, 15, 18, ${0.08 + rng() * 0.06})`);
    damp.addColorStop(1, 'rgba(3, 15, 18, 0)');
    ctx.fillStyle = damp;
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
  }
  ctx.restore();
}

export function drawSaltCrust(ctx, x, y, w, h, seed = 1, strength = 1) {
  const rng = createCellarRng(seed);
  const count = Math.max(18, Math.floor((w * h) / 540));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const bias = Math.pow(rng(), 1.45);
    const px = x + rng() * w;
    const py = rng() < 0.62 ? y + h - bias * h : y + rng() * h;
    const radius = 1.2 + Math.pow(rng(), 2.2) * 8;
    const alpha = (0.035 + rng() * 0.11) * strength;
    const bloom = ctx.createRadialGradient(px, py, 0, px, py, radius * 2.2);
    bloom.addColorStop(0, `rgba(239, 234, 215, ${alpha})`);
    bloom.addColorStop(0.55, `rgba(239, 234, 215, ${alpha * 0.48})`);
    bloom.addColorStop(1, 'rgba(239, 234, 215, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(px, py, radius * 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (rng() < 0.42) {
      ctx.fillStyle = `rgba(248, 242, 223, ${(0.22 + rng() * 0.34) * strength})`;
      ctx.beginPath();
      ctx.arc(px + (rng() - 0.5) * 6, py + (rng() - 0.5) * 4, 0.5 + rng() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawRustPatch(ctx, x, y, w, h, seed = 1, strength = 1) {
  const rng = createCellarRng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const blobs = Math.max(5, Math.floor((w * h) / 1100));
  for (let i = 0; i < blobs; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const radius = 5 + rng() * Math.min(24, Math.max(6, w * 0.3));
    const rust = ctx.createRadialGradient(px, py, 0, px, py, radius);
    rust.addColorStop(0, `rgba(150, 82, 45, ${(0.12 + rng() * 0.2) * strength})`);
    rust.addColorStop(0.5, `rgba(106, 54, 32, ${0.08 * strength})`);
    rust.addColorStop(1, 'rgba(86, 43, 27, 0)');
    ctx.fillStyle = rust;
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
    if (rng() < 0.5) {
      const len = 6 + rng() * 24;
      const drip = ctx.createLinearGradient(0, py, 0, py + len);
      drip.addColorStop(0, `rgba(134, 70, 39, ${0.28 * strength})`);
      drip.addColorStop(1, 'rgba(134, 70, 39, 0)');
      ctx.fillStyle = drip;
      ctx.fillRect(px - 1.1, py, 2.2, len);
    }
  }
  ctx.restore();
}

export function drawCopperPlate(ctx, x, y, w, h, options = {}) {
  const rng = createCellarRng(options.seed ?? 23);
  const radius = options.radius ?? 2;
  const strength = options.strength ?? 1;
  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
  grad.addColorStop(0, '#c18a55');
  grad.addColorStop(0.36, '#a16d42');
  grad.addColorStop(0.72, '#7c5132');
  grad.addColorStop(1, '#5d3c28');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  const patches = Math.max(3, Math.floor((w * h) / 480));
  for (let i = 0; i < patches; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const pr = 4 + rng() * Math.min(26, Math.max(8, Math.min(w, h) * 0.45));
    const patina = ctx.createRadialGradient(px, py, 0, px, py, pr);
    patina.addColorStop(0, `rgba(88, 148, 134, ${(0.12 + rng() * 0.16) * strength})`);
    patina.addColorStop(1, 'rgba(88, 148, 134, 0)');
    ctx.fillStyle = patina;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  for (let i = 0; i < 8; i++) {
    const sx = x + 4 + rng() * Math.max(1, w - 8);
    ctx.strokeStyle = `rgba(40, 26, 17, ${0.12 + rng() * 0.16})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx + (rng() - 0.5) * 4, y + h - 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 226, 185, 0.32)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 1.2, y + 1.2, Math.max(0, w - 2.4), Math.max(0, h - 2.4));
  ctx.strokeStyle = 'rgba(34, 21, 14, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 0.7, y + 0.7, Math.max(0, w - 1.4), Math.max(0, h - 1.4));
  ctx.restore();

  if (options.rivets !== false) {
    const inset = options.rivetInset ?? Math.min(6, Math.min(w, h) * 0.22);
    drawRivet(ctx, x + inset, y + inset, 2.1, 'copper');
    drawRivet(ctx, x + w - inset, y + inset, 2.1, 'copper');
    drawRivet(ctx, x + inset, y + h - inset, 2.1, 'copper');
    drawRivet(ctx, x + w - inset, y + h - inset, 2.1, 'copper');
  }
}

export function drawOakGrain(ctx, x, y, w, h, options = {}) {
  const rng = createCellarRng(options.seed ?? 17);
  const horizontal = options.horizontal !== false;
  const tone = options.tone ?? 'mid';
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const grad = horizontal
    ? ctx.createLinearGradient(x, y, x, y + h)
    : ctx.createLinearGradient(x, y, x + w, y);
  if (tone === 'dark') {
    grad.addColorStop(0, '#32241c');
    grad.addColorStop(0.5, '#281c16');
    grad.addColorStop(1, '#1d1410');
  } else if (tone === 'warm') {
    grad.addColorStop(0, '#664a34');
    grad.addColorStop(0.45, '#503a29');
    grad.addColorStop(1, '#34261d');
  } else {
    grad.addColorStop(0, '#4c382a');
    grad.addColorStop(0.52, '#3d2c21');
    grad.addColorStop(1, '#2b2019');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  const span = horizontal ? h : w;
  const length = horizontal ? w : h;
  const lines = Math.max(4, Math.floor(span / 4));
  for (let i = 0; i < lines; i++) {
    const offset = (horizontal ? y : x) + ((i + 0.35 + rng() * 0.5) / lines) * span;
    const sway = 1.2 + rng() * 3.6;
    ctx.beginPath();
    for (let d = -3; d <= length + 3; d += 12) {
      const bend = Math.sin(d * 0.035 + i * 1.9) * sway + Math.sin(d * 0.11 + i) * 0.8;
      if (horizontal) {
        const px = x + d;
        const py = offset + bend;
        if (d <= -3) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      } else {
        const px = offset + bend;
        const py = y + d;
        if (d <= -3) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    }
    ctx.strokeStyle = rng() < 0.3 ? `rgba(18, 12, 9, ${0.32 + rng() * 0.18})` : `rgba(24, 16, 12, ${0.18 + rng() * 0.14})`;
    ctx.lineWidth = 0.6 + rng() * 0.9;
    ctx.stroke();
  }
  const knots = horizontal ? Math.max(0, Math.floor(w / 140)) : Math.max(0, Math.floor(h / 140));
  for (let k = 0; k < knots; k++) {
    const kx = x + rng() * w;
    const ky = y + rng() * h;
    const rx = 3 + rng() * 5;
    const ry = rx * (0.4 + rng() * 0.3);
    ctx.strokeStyle = 'rgba(18, 12, 9, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(kx, ky, rx, ry, rng() * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx, ky, rx * 0.5, ry * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLampGlow(ctx, x, y, radius, strength = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const outer = ctx.createRadialGradient(x, y, 4, x, y, radius);
  outer.addColorStop(0, `rgba(255, 225, 162, ${Math.min(1, 0.6 * strength)})`);
  outer.addColorStop(0.22, `rgba(250, 188, 107, ${0.34 * strength})`);
  outer.addColorStop(0.52, `rgba(216, 125, 56, ${0.14 * strength})`);
  outer.addColorStop(1, 'rgba(188, 96, 38, 0)');
  ctx.fillStyle = outer;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  ctx.globalCompositeOperation = 'lighter';
  const core = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.24);
  core.addColorStop(0, `rgba(255, 243, 205, ${0.54 * strength})`);
  core.addColorStop(0.45, `rgba(255, 196, 110, ${0.18 * strength})`);
  core.addColorStop(1, 'rgba(255, 174, 82, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWetSheen(ctx, x, y, w, h, strength = 1) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, `rgba(160, 208, 199, ${0.14 * strength})`);
  grad.addColorStop(0.42, `rgba(130, 186, 180, ${0.06 * strength})`);
  grad.addColorStop(1, 'rgba(70, 120, 120, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const rng = createCellarRng(Math.floor(x * 3 + y * 7 + w));
  for (let i = 0; i < 7; i++) {
    const gy = y + 3 + rng() * Math.max(1, h - 6);
    const gx = x + 8 + rng() * Math.max(1, w * 0.6);
    const gw = 18 + rng() * w * 0.35;
    ctx.strokeStyle = `rgba(199, 232, 221, ${(0.08 + rng() * 0.12) * strength})`;
    ctx.lineWidth = 0.9 + rng() * 1.2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + gw * 0.3, gy - 2, gx + gw * 0.66, gy + 2, gx + gw, gy);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVignette(ctx) {
  ctx.save();
  const rad = ctx.createRadialGradient(632, 356, 170, 632, 356, 840);
  rad.addColorStop(0, 'rgba(1, 6, 8, 0)');
  rad.addColorStop(0.56, 'rgba(1, 6, 8, 0.16)');
  rad.addColorStop(0.82, 'rgba(1, 5, 7, 0.46)');
  rad.addColorStop(1, 'rgba(1, 4, 6, 0.7)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);
  const top = ctx.createLinearGradient(0, 0, 0, 96);
  top.addColorStop(0, 'rgba(1, 5, 7, 0.46)');
  top.addColorStop(1, 'rgba(1, 5, 7, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, ROOM_WIDTH, 96);
  const bottom = ctx.createLinearGradient(0, 606, 0, ROOM_HEIGHT);
  bottom.addColorStop(0, 'rgba(1, 4, 6, 0)');
  bottom.addColorStop(1, 'rgba(1, 4, 6, 0.5)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 606, ROOM_WIDTH, 114);
  ctx.restore();
}

export function drawRivet(ctx, x, y, r = 2.4, tone = 'iron') {
  const light = tone === 'copper' ? '#e4b684' : '#8ba3a2';
  const mid = tone === 'copper' ? '#a36e43' : '#3e5558';
  const dark = tone === 'copper' ? '#4d301f' : '#0a1517';
  const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15);
  grad.addColorStop(0, light);
  grad.addColorStop(0.42, mid);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = Math.max(0.6, r * 0.26);
  ctx.stroke();
}

function drawStoneBlock(ctx, x, y, w, h, rng, palette) {
  const color = palette[Math.floor(rng() * palette.length)];
  ctx.beginPath();
  const j1 = () => (rng() - 0.5) * 2.4;
  ctx.moveTo(x + j1(), y + j1());
  ctx.lineTo(x + w + j1(), y + j1());
  ctx.lineTo(x + w + j1(), y + h + j1());
  ctx.lineTo(x + j1(), y + h + j1());
  ctx.closePath();
  const grad = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  grad.addColorStop(0, color);
  grad.addColorStop(1, shadeHex(color, 0.78));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(216, 230, 213, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 1.4);
  ctx.lineTo(x + w - 2, y + 1.4);
  ctx.moveTo(x + 1.4, y + 2);
  ctx.lineTo(x + 1.4, y + h - 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(2, 9, 11, 0.46)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h - 1.4);
  ctx.lineTo(x + w - 1, y + h - 1.4);
  ctx.moveTo(x + w - 1.4, y + 2);
  ctx.lineTo(x + w - 1.4, y + h - 1);
  ctx.stroke();

  const pits = Math.floor(rng() * 5);
  for (let i = 0; i < pits; i++) {
    ctx.fillStyle = rng() < 0.5 ? 'rgba(3, 12, 14, 0.28)' : 'rgba(202, 223, 211, 0.07)';
    ctx.beginPath();
    ctx.arc(x + 4 + rng() * Math.max(1, w - 8), y + 4 + rng() * Math.max(1, h - 8), 0.5 + rng() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (rng() < 0.26 && w > 40) {
    const cx = x + 12 + rng() * (w - 24);
    const cy = y + 8 + rng() * (h - 20);
    ctx.strokeStyle = 'rgba(2, 8, 10, 0.36)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (rng() - 0.5) * 16, cy + 5 + rng() * 10);
    ctx.lineTo(cx + (rng() - 0.5) * 18, cy + 14 + rng() * 8);
    ctx.stroke();
  }
}

function shadeHex(hex, factor) {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, Math.round(((value >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((value >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((value & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function roundRectPath(ctx, x, y, w, h, radius = 4) {
  roundedRectPath(ctx, x, y, w, h, radius);
}

export function easeOutCubic(value) {
  const t = clamp(value, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(value) {
  const t = clamp(value, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function seededRandom(seed = 1) {
  return createCellarRng(seed);
}

export function drawMetalRivet(ctx, x, y, r = 2.4, tone = 'iron') {
  drawRivet(ctx, x, y, r, tone === 'brass' ? 'copper' : tone);
}

export function drawRustBloom(ctx, x, y, w, h, strength = 1) {
  drawRustPatch(ctx, x, y, w, h, Math.floor(x * 3 + y * 5 + w * 7 + h * 11), strength);
}

export function setupSceneCanvas(canvas) {
  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  canvas.width = Math.round(ROOM_WIDTH * dpr);
  canvas.height = Math.round(ROOM_HEIGHT * dpr);
  canvas.style.width = ROOM_WIDTH + 'px';
  canvas.style.height = ROOM_HEIGHT + 'px';
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, ctx, dpr };
}

export function createStoneCellarBackdrop(dpr = 1) {
  const scale = Math.min(2, Math.max(1, Number(dpr) || 1));
  const backdrop = document.createElement('canvas');
  backdrop.width = Math.round(ROOM_WIDTH * scale);
  backdrop.height = Math.round(ROOM_HEIGHT * scale);
  const ctx = backdrop.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  drawStoneWall(ctx, 0, 0, ROOM_WIDTH, 572, { seed: 417, courseMin: 44, courseMax: 62 });
  drawStoneFloor(ctx, { x: 0, y: 548, w: ROOM_WIDTH, h: 172 }, 909);
  drawTideStains(ctx, { x: 0, y: 252, w: ROOM_WIDTH, h: 232 }, 73);

  const ceiling = ctx.createLinearGradient(0, 0, 0, 150);
  ceiling.addColorStop(0, 'rgba(1, 6, 8, 0.78)');
  ceiling.addColorStop(0.46, 'rgba(2, 10, 12, 0.34)');
  ceiling.addColorStop(1, 'rgba(2, 10, 12, 0)');
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, ROOM_WIDTH, 150);

  const seam = ctx.createLinearGradient(0, 520, 0, 602);
  seam.addColorStop(0, 'rgba(2, 10, 12, 0)');
  seam.addColorStop(0.48, 'rgba(2, 9, 11, 0.5)');
  seam.addColorStop(0.64, 'rgba(2, 9, 11, 0.24)');
  seam.addColorStop(1, 'rgba(2, 9, 11, 0)');
  ctx.fillStyle = seam;
  ctx.fillRect(0, 520, ROOM_WIDTH, 82);

  const leftShade = ctx.createLinearGradient(0, 0, 108, 0);
  leftShade.addColorStop(0, 'rgba(2, 9, 11, 0.68)');
  leftShade.addColorStop(1, 'rgba(2, 9, 11, 0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 0, 108, ROOM_HEIGHT);
  const rightShade = ctx.createLinearGradient(ROOM_WIDTH - 108, 0, ROOM_WIDTH, 0);
  rightShade.addColorStop(0, 'rgba(2, 9, 11, 0)');
  rightShade.addColorStop(1, 'rgba(2, 9, 11, 0.68)');
  ctx.fillStyle = rightShade;
  ctx.fillRect(ROOM_WIDTH - 108, 0, 108, ROOM_HEIGHT);

  return backdrop;
}