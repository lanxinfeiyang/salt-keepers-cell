import { ledgerCaseSlideAmount } from "./ledgerCard.js";
import {
  clamp,
  drawLampGlow,
  drawMetalRivet,
  drawRustBloom,
  drawSaltCrust,
  drawVignette,
  drawWetSheen,
  easeInOutCubic,
  easeOutCubic,
  roundRectPath,
  seededRandom
} from "./renderer.js";

export function drawSaltKeeperRoom(ctx, state, backdrop, now) {
  ctx.save();
  ctx.drawImage(backdrop, 0, 0, 1280, 720);
  drawLooseBrick(ctx, state);
  drawFramedLedger(ctx, state, now);
  drawIronCabinet(ctx, state, now);

  const flicker = state.frozen ? 1 : 0.95 + 0.035 * Math.sin(now * 0.007) + 0.02 * Math.sin(now * 0.017 + 1.2);
  drawLampGlow(ctx, 536, 390, 330, 0.92 * flicker);
  drawBarredOakDoor(ctx, state, now);
  drawWorkbench(ctx, state);
  drawBalanceScales(ctx, state, now);
  drawSaltLantern(ctx, state, now);
  drawLampGlow(ctx, 531, 396, 152, 0.42 * flicker);
  drawLanternDust(ctx, state, now);
  drawVignette(ctx, 1280, 720);
  drawTideRuleAndNotches(ctx, state, now);
  ctx.restore();
}

export function drawTideRuleAndNotches(ctx, state, now) {
  drawTideRuleStaff(ctx);
  const notches = [
    { cx: 64, cy: 328, seed: 71 },
    { cx: 438, cy: 498, seed: 72 },
    { cx: 876, cy: 260, seed: 73 },
    { cx: 1252, cy: 430, seed: 74 }
  ];
  for (const notch of notches) {
    drawTideNotchGash(ctx, notch.cx, notch.cy, notch.seed);
    drawSaltCrust(ctx, Math.max(0, notch.cx - 28), notch.cy - 8, 56, 23, notch.seed, 0.48);
  }
}

function drawTideRuleStaff(ctx) {
  const x = 6;
  const y = 216;
  const width = 40;
  const height = 334;
  const cx = x + width / 2;
  ctx.save();

  const halo = ctx.createRadialGradient(cx, y + height * 0.5, 10, cx, y + height * 0.5, 132);
  halo.addColorStop(0, "rgba(113, 161, 146, 0.16)");
  halo.addColorStop(0.55, "rgba(96, 143, 132, 0.06)");
  halo.addColorStop(1, "rgba(90, 135, 126, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, y - 70, 172, height + 140);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = "#122b2a";
  roundRectPath(ctx, x, y, width, height, 3.5);
  ctx.fill();
  ctx.restore();

  const plate = ctx.createLinearGradient(x, y, x + width, y);
  plate.addColorStop(0, "#33605a");
  plate.addColorStop(0.2, "#4c7e73");
  plate.addColorStop(0.58, "#35655d");
  plate.addColorStop(1, "#1b413e");
  ctx.fillStyle = plate;
  roundRectPath(ctx, x, y, width, height, 3.5);
  ctx.fill();
  ctx.strokeStyle = "#061213";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(227, 236, 207, 0.3)";
  ctx.lineWidth = 1;
  roundRectPath(ctx, x + 1.8, y + 1.8, width - 3.6, height - 3.6, 2.4);
  ctx.stroke();

  drawSaltCrust(ctx, x + 1, y + 2, width - 2, 44, 311, 0.5);
  drawSaltCrust(ctx, x + 1, y + height - 58, width - 2, 56, 312, 0.56);
  drawRustBloom(ctx, x + width - 9, y + 86, 7, 58, 0.42);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(246, 246, 227, 0.96)";
  ctx.font = "700 7.8px Consolas, 'Courier New', monospace";
  ctx.fillText("TIDE", cx, y + 14);
  ctx.fillText("RULE", cx, y + 24);
  ctx.strokeStyle = "rgba(239, 236, 212, 0.42)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 32);
  ctx.lineTo(x + width - 5, y + 32);
  ctx.stroke();
  drawMetalRivet(ctx, x + 5, y + 6.5, 1.5, "brass");
  drawMetalRivet(ctx, x + width - 5, y + 6.5, 1.5, "brass");
  drawMetalRivet(ctx, x + 5, y + height - 6.5, 1.6, "brass");
  drawMetalRivet(ctx, x + width - 5, y + height - 6.5, 1.6, "brass");

  for (let digit = 1; digit <= 9; digit++) {
    const ty = 566 - digit * 34;
    const major = digit % 2 === 0;
    ctx.fillStyle = major ? "rgba(249, 247, 232, 0.98)" : "rgba(239, 241, 222, 0.9)";
    ctx.font = "700 " + (major ? "10.8px" : "10.4px") + " Consolas, 'Courier New', monospace";
    ctx.fillText(String(digit), x + 12.2, ty + 0.3);
    ctx.strokeStyle = major ? "rgba(249, 246, 229, 0.92)" : "rgba(237, 239, 220, 0.78)";
    ctx.lineWidth = major ? 1.7 : 1.25;
    ctx.beginPath();
    ctx.moveTo(x + 22, ty);
    ctx.lineTo(major ? x + 35 : x + 31.5, ty);
    ctx.stroke();
    if (major) {
      ctx.fillStyle = "rgba(249, 246, 229, 0.88)";
      ctx.beginPath();
      ctx.moveTo(x + 34.7, ty - 2.4);
      ctx.lineTo(x + 38.4, ty);
      ctx.lineTo(x + 34.7, ty + 2.4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTideNotchGash(ctx, cx, cy, seed) {
  const rng = seededRandom(seed);
  const half = 19;
  const topY = cy - 4.6;
  const bottomY = cy + 4.2;
  ctx.save();

  const halo = ctx.createRadialGradient(cx, cy, 3, cx, cy, 34);
  halo.addColorStop(0, "rgba(185, 212, 195, 0.15)");
  halo.addColorStop(0.52, "rgba(139, 173, 159, 0.065)");
  halo.addColorStop(1, "rgba(120, 160, 150, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 36, cy - 27, 72, 64);

  const runnelHeight = 18 + rng() * 10;
  const runnel = ctx.createLinearGradient(0, cy + 4, 0, cy + 4 + runnelHeight);
  runnel.addColorStop(0, "rgba(3, 13, 15, 0.36)");
  runnel.addColorStop(1, "rgba(3, 13, 15, 0)");
  ctx.fillStyle = runnel;
  ctx.beginPath();
  ctx.moveTo(cx - 3.4, cy + 4);
  ctx.quadraticCurveTo(cx - 2 + (rng() - 0.5) * 4, cy + 9 + runnelHeight * 0.5, cx - 1.2, cy + 4 + runnelHeight);
  ctx.lineTo(cx + 1.4, cy + 4 + runnelHeight);
  ctx.quadraticCurveTo(cx + 3.1 + (rng() - 0.5) * 4, cy + 8 + runnelHeight * 0.5, cx + 4, cy + 4);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = "rgba(0, 0, 0, 0.74)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = "#030c0d";
  ctx.beginPath();
  ctx.moveTo(cx - half - 1.4, cy - 1.8);
  ctx.quadraticCurveTo(cx - half * 0.55, topY - 1.1, cx - 2, topY);
  ctx.quadraticCurveTo(cx + half * 0.5, topY - 0.7, cx + half + 1.1, cy - 2.4);
  ctx.lineTo(cx + half - 0.6, bottomY - 0.2);
  ctx.quadraticCurveTo(cx + half * 0.35, bottomY + 0.9, cx - 1, bottomY + 0.5);
  ctx.quadraticCurveTo(cx - half * 0.6, bottomY + 1.1, cx - half + 0.4, bottomY - 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.strokeStyle = "rgba(71, 108, 103, 0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - half + 3, bottomY - 1.35);
  ctx.quadraticCurveTo(cx, bottomY - 0.25, cx + half - 3, bottomY - 1.45);
  ctx.stroke();

  const lip = ctx.createLinearGradient(cx - half - 2, 0, cx + half + 2, 0);
  lip.addColorStop(0, "rgba(232, 232, 211, 0.2)");
  lip.addColorStop(0.18, "rgba(244, 241, 221, 0.76)");
  lip.addColorStop(0.52, "rgba(251, 248, 231, 0.88)");
  lip.addColorStop(0.82, "rgba(233, 232, 212, 0.62)");
  lip.addColorStop(1, "rgba(212, 218, 200, 0.16)");
  ctx.strokeStyle = lip;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - half - 1.4, bottomY + 0.1);
  ctx.quadraticCurveTo(cx - half * 0.25, bottomY + 2.1, cx + half * 0.55, bottomY + 1.15);
  ctx.quadraticCurveTo(cx + half * 0.9, bottomY + 0.65, cx + half + 0.8, bottomY - 0.5);
  ctx.stroke();

  for (let grain = 0; grain < 5; grain++) {
    const gx = cx - half + 4 + (grain / 4) * (half * 2 - 8) + (rng() - 0.5) * 3;
    const gy = bottomY + 1.25 + (rng() - 0.5) * 1.8;
    const radius = 0.9 + rng() * 1.5;
    ctx.fillStyle = "rgba(248, 246, 230, " + (0.32 + rng() * 0.34).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(gx, gy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(216, 226, 206, 0.34)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - half * 0.72, topY - 1.8);
  ctx.quadraticCurveTo(cx, topY - 2.7, cx + half * 0.7, topY - 2.2);
  ctx.stroke();
  ctx.restore();
}

export function drawLooseBrick(ctx, state) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;
  if (state.brickPried) {
    ctx.fillStyle = "#030b0c";
    roundRectPath(ctx, 30, 551, 49, 28, 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(220, 223, 203, 0.32)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(31, 579);
    ctx.lineTo(79, 579);
    ctx.stroke();
    ctx.save();
    ctx.translate(46, 564);
    ctx.rotate(-0.12);
    drawStoneBrick(ctx, -27, -15, 50, 28, 0.84);
    ctx.restore();
  } else {
    drawStoneBrick(ctx, 24, 548, 55, 32, 1.04);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(230, 231, 214, 0.34)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(27, 551.5);
    ctx.lineTo(74, 550.5);
    ctx.stroke();
  }
  ctx.restore();
  drawSaltCrust(ctx, 22, 542, 62, 44, 88, 0.45);
}

export function drawFramedLedger(ctx, state, now) {
  const frame = { x: 486, y: 76, width: 310, height: 246 };
  const opening = { x: 502, y: 92, width: 278, height: 202 };
  const slide = ledgerCaseSlideAmount(state);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.62)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 7;
  ctx.shadowOffsetY = 11;
  ctx.fillStyle = "#19110c";
  roundRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 5);
  ctx.fill();
  ctx.restore();

  ctx.save();
  const wood = ctx.createLinearGradient(frame.x, frame.y, frame.x + 80, frame.y + frame.height);
  wood.addColorStop(0, "#553a24");
  wood.addColorStop(0.36, "#392619");
  wood.addColorStop(0.76, "#261911");
  wood.addColorStop(1, "#160f0b");
  ctx.fillStyle = wood;
  roundRectPath(ctx, frame.x, frame.y, frame.width, frame.height, 5);
  ctx.fill();
  ctx.strokeStyle = "#090d0d";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(233, 190, 119, 0.16)";
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, frame.x + 2.2, frame.y + 2.2, frame.width - 4.4, frame.height - 4.4, 3.5);
  ctx.stroke();

  const grainRand = seededRandom(0x1ed6e2);
  ctx.save();
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 10; i++) {
    const gy = frame.y + 7 + grainRand() * (frame.height - 14);
    ctx.strokeStyle = grainRand() > 0.5 ? "rgba(12, 7, 5, 0.72)" : "rgba(135, 91, 53, 0.42)";
    ctx.lineWidth = 0.8 + grainRand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(frame.x + 5, gy);
    ctx.bezierCurveTo(frame.x + 90, gy + (grainRand() - 0.5) * 4, frame.x + 210, gy + (grainRand() - 0.5) * 4, frame.x + frame.width - 5, gy);
    ctx.stroke();
  }
  ctx.restore();

  drawBrassCornerBracket(ctx, frame.x + 1, frame.y + 1, 1, 1);
  drawBrassCornerBracket(ctx, frame.x + frame.width - 1, frame.y + 1, -1, 1);
  drawBrassCornerBracket(ctx, frame.x + 1, frame.y + frame.height - 1, 1, -1);
  drawBrassCornerBracket(ctx, frame.x + frame.width - 1, frame.y + frame.height - 1, -1, -1);

  ctx.fillStyle = "#050d0e";
  roundRectPath(ctx, opening.x - 2, opening.y - 2, opening.width + 4, opening.height + 4, 3);
  ctx.fill();
  ctx.strokeStyle = "#8e6c37";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(250, 221, 158, 0.22)";
  ctx.lineWidth = 0.8;
  roundRectPath(ctx, opening.x - 0.5, opening.y - 0.5, opening.width + 1, opening.height + 1, 2);
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, opening.x, opening.y, opening.width, opening.height, 2);
  ctx.clip();
  const velvet = ctx.createLinearGradient(opening.x, opening.y, opening.x + opening.width, opening.y + opening.height);
  velvet.addColorStop(0, "#0a2221");
  velvet.addColorStop(0.55, "#071616");
  velvet.addColorStop(1, "#030b0c");
  ctx.fillStyle = velvet;
  ctx.fillRect(opening.x, opening.y, opening.width, opening.height);
  ctx.strokeStyle = "rgba(95, 145, 132, 0.12)";
  ctx.lineWidth = 1;
  for (let line = -opening.height; line < opening.width + opening.height; line += 17) {
    ctx.beginPath();
    ctx.moveTo(opening.x + line, opening.y);
    ctx.lineTo(opening.x + line + opening.height, opening.y + opening.height);
    ctx.stroke();
  }
  drawLedgerVelvetBed(ctx, opening, slide);
  drawLedgerRecessClips(ctx, opening);

  const coverX = opening.x + slide * 292;
  if (coverX < opening.x + opening.width + 8) {
    const coverGradient = ctx.createLinearGradient(coverX, opening.y, coverX + opening.width * 0.75, opening.y + opening.height);
    coverGradient.addColorStop(0, "#173b37");
    coverGradient.addColorStop(0.4, "#0d2928");
    coverGradient.addColorStop(0.8, "#081b1c");
    coverGradient.addColorStop(1, "#061314");
    ctx.fillStyle = coverGradient;
    roundRectPath(ctx, coverX, opening.y, opening.width, opening.height, 2);
    ctx.fill();
    ctx.strokeStyle = "#8d6d3b";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = "rgba(226, 190, 118, 0.48)";
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, coverX + 9, opening.y + 9, opening.width - 18, opening.height - 18, 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(213, 175, 99, 0.24)";
    ctx.lineWidth = 0.9;
    roundRectPath(ctx, coverX + 15, opening.y + 15, opening.width - 30, opening.height - 30, 1);
    ctx.stroke();

    const centerX = coverX + opening.width / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(235, 207, 145, 0.94)";
    ctx.font = "700 11.5px Georgia, 'Times New Roman', serif";
    ctx.fillText("S H I P P I N G   L E D G E R", centerX, opening.y + 68);
    ctx.fillStyle = "rgba(203, 171, 109, 0.76)";
    ctx.font = "italic 9.4px Georgia, 'Times New Roman', serif";
    ctx.fillText("Tides & Tolls of the Salt House", centerX, opening.y + 85);
    drawLedgerCoverCrest(ctx, centerX, opening.y + 120);

    const glare = ctx.createLinearGradient(coverX + 28, opening.y, coverX + 150, opening.y + opening.height);
    glare.addColorStop(0, "rgba(194, 229, 218, 0)");
    glare.addColorStop(0.42, "rgba(194, 229, 218, 0.12)");
    glare.addColorStop(0.52, "rgba(225, 244, 232, 0.04)");
    glare.addColorStop(1, "rgba(194, 229, 218, 0)");
    ctx.fillStyle = glare;
    ctx.fillRect(coverX, opening.y, opening.width, opening.height);
    drawSaltCrust(ctx, coverX + 4, opening.y + opening.height - 26, 102, 24, 401, 0.46);
    drawSaltCrust(ctx, coverX + 206, opening.y + 3, 66, 24, 402, 0.4);
  }
  ctx.restore();

  drawSaltCrust(ctx, frame.x + 2, frame.y + 2, 116, 20, 411, 0.52);
  drawSaltCrust(ctx, frame.x + 236, frame.y + frame.height - 22, 70, 19, 412, 0.46);
  drawSaltCrust(ctx, frame.x + 4, frame.y + 150, 18, 72, 413, 0.36);
  drawRustBloom(ctx, frame.x + 34, frame.y + 39, 24, 31, 0.65);

  drawLedgerCoinSlot(ctx, state, now);
}
export function drawIronCabinet(ctx, state, now) {
  const body = { x: 94, y: 242, width: 292, height: 310 };
  const slide = clamp(state.cabinetSlide, 0, 1);
  const eased = easeOutCubic(slide);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 13;
  ctx.fillStyle = "#131d1d";
  roundRectPath(ctx, body.x, body.y, body.width, body.height + 34, 3);
  ctx.fill();
  ctx.restore();

  const plinth = ctx.createLinearGradient(0, 544, 0, 584);
  plinth.addColorStop(0, "#35423c");
  plinth.addColorStop(0.24, "#222e2d");
  plinth.addColorStop(1, "#0d1516");
  ctx.fillStyle = plinth;
  roundRectPath(ctx, 84, 542, 312, 39, 2);
  ctx.fill();
  ctx.strokeStyle = "#060b0c";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(206, 196, 160, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(88, 545);
  ctx.lineTo(392, 545);
  ctx.stroke();

  const bodyGradient = ctx.createLinearGradient(94, 242, 386, 556);
  bodyGradient.addColorStop(0, "#35433e");
  bodyGradient.addColorStop(0.28, "#263331");
  bodyGradient.addColorStop(0.66, "#192524");
  bodyGradient.addColorStop(1, "#0e1617");
  ctx.fillStyle = bodyGradient;
  roundRectPath(ctx, body.x, body.y, body.width, body.height, 3);
  ctx.fill();
  ctx.strokeStyle = "#070d0e";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(206, 211, 188, 0.13)";
  ctx.lineWidth = 1;
  roundRectPath(ctx, body.x + 2.4, body.y + 2.4, body.width - 4.8, body.height - 4.8, 2);
  ctx.stroke();

  if (slide > 0.001) {
    ctx.save();
    roundRectPath(ctx, 104, 254, 270, 286, 1.5);
    ctx.clip();
    const interior = ctx.createLinearGradient(104, 254, 104, 540);
    interior.addColorStop(0, "#010707");
    interior.addColorStop(0.42, "#061314");
    interior.addColorStop(1, "#0b2020");
    ctx.fillStyle = interior;
    ctx.fillRect(104, 254, 270, 286);
    ctx.fillStyle = "rgba(103, 143, 128, 0.16)";
    ctx.fillRect(106, 337, 268, 5);
    ctx.fillRect(106, 438, 268, 5);
    ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
    ctx.fillRect(106, 342, 268, 6);
    ctx.fillRect(106, 443, 268, 6);
    for (let hook = 0; hook < 5; hook++) {
      const hx = 126 + hook * 54;
      ctx.strokeStyle = "rgba(151, 163, 145, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx, 318);
      ctx.lineTo(hx, 330);
      ctx.arc(hx + 4, 330, 4, Math.PI, 0, true);
      ctx.stroke();
    }
    if (!state.keyFound) {
      drawHangingIronKey(ctx, 131, 372, now, state.frozen);
    }
    const leafWidth = Math.max(0, 270 * (1 - eased));
    if (leafWidth > 2) {
      const leafX = 374 - leafWidth;
      const leaf = ctx.createLinearGradient(leafX, 254, leafX + leafWidth, 540);
      leaf.addColorStop(0, "#3c4a43");
      leaf.addColorStop(0.25, "#263431");
      leaf.addColorStop(0.68, "#182222");
      leaf.addColorStop(1, "#0d1516");
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.moveTo(leafX, 254);
      ctx.lineTo(374, 254);
      ctx.lineTo(374, 540);
      ctx.lineTo(leafX + 5 * eased, 540);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(7, 13, 14, 0.9)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(210, 205, 173, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leafX + 5, 259);
      ctx.lineTo(leafX + 5, 535);
      ctx.stroke();
    }
    const gapShade = ctx.createLinearGradient(104, 0, 178, 0);
    gapShade.addColorStop(0, "rgba(0, 0, 0, 0.42)");
    gapShade.addColorStop(0.55, "rgba(0, 0, 0, 0.08)");
    gapShade.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gapShade;
    ctx.fillRect(104, 254, 78, 286);
    ctx.restore();
  } else {
    const leaf = ctx.createLinearGradient(104, 254, 374, 540);
    leaf.addColorStop(0, "#3a4740");
    leaf.addColorStop(0.32, "#263431");
    leaf.addColorStop(0.74, "#192424");
    leaf.addColorStop(1, "#0d1516");
    ctx.fillStyle = leaf;
    roundRectPath(ctx, 104, 254, 270, 286, 1.5);
    ctx.fill();
    ctx.strokeStyle = "rgba(6, 12, 13, 0.92)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.strokeStyle = "rgba(206, 211, 188, 0.11)";
    ctx.lineWidth = 1;
    roundRectPath(ctx, 108, 258, 262, 278, 1.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(4, 9, 10, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(239, 256);
    ctx.lineTo(239, 538);
    ctx.stroke();
    ctx.strokeStyle = "rgba(178, 151, 102, 0.18)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(106, 316);
    ctx.lineTo(372, 316);
    ctx.moveTo(106, 480);
    ctx.lineTo(372, 480);
    ctx.stroke();
    ctx.strokeStyle = "#080e0f";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(106, 310);
    ctx.lineTo(372, 310);
    ctx.moveTo(106, 485);
    ctx.lineTo(372, 485);
    ctx.stroke();
    for (let rx = 116; rx <= 362; rx += 30) {
      drawMetalRivet(ctx, rx, 313, 2.2, "iron");
      drawMetalRivet(ctx, rx, 482, 2.2, "iron");
    }
  }

  const cornice = ctx.createLinearGradient(0, 220, 0, 246);
  cornice.addColorStop(0, "#4c5c52");
  cornice.addColorStop(0.35, "#2c3c38");
  cornice.addColorStop(1, "#131f1f");
  ctx.fillStyle = cornice;
  roundRectPath(ctx, 82, 220, 316, 26, 2.5);
  ctx.fill();
  ctx.strokeStyle = "#070c0d";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(226, 219, 186, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(87, 223.4);
  ctx.lineTo(393, 223.4);
  ctx.stroke();
  for (let rx = 96; rx <= 382; rx += 34) drawMetalRivet(ctx, rx, 233, 2.8, "iron");

  for (const y of [304, 392, 480]) {
    drawCabinetHinge(ctx, 101, y);
  }
  if (slide < 0.4) {
    drawCabinetRingHandle(ctx, 148, 429, 1 - slide / 0.4);
  }

  for (let ry = 268; ry <= 520; ry += 38) drawMetalRivet(ctx, 101.5, ry, 2.4, "iron");

  drawRustBloom(ctx, 142, 533, 42, 17, 1);
  drawRustBloom(ctx, 351, 263, 35, 22, 0.9);
  drawRustBloom(ctx, 109, 330, 30, 27, 0.72);
  drawRustBloom(ctx, 310, 531, 33, 41, 0.8);
  drawSaltCrust(ctx, 88, 548, 302, 30, 501, 0.72);
  drawSaltCrust(ctx, 98, 500, 68, 52, 502, 0.46);
  drawSaltCrust(ctx, 86, 223, 132, 22, 503, 0.38);
}

export function drawWorkbench(ctx, state) {
  ctx.save();
  ctx.fillStyle = "rgba(0, 4, 5, 0.54)";
  ctx.beginPath();
  ctx.ellipse(668, 607, 206, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const legGradient = ctx.createLinearGradient(488, 480, 520, 614);
  legGradient.addColorStop(0, "#493221");
  legGradient.addColorStop(0.4, "#302117");
  legGradient.addColorStop(1, "#160f0c");
  ctx.fillStyle = legGradient;
  roundRectPath(ctx, 490, 466, 28, 148, 2);
  ctx.fill();
  ctx.strokeStyle = "#0d0907";
  ctx.lineWidth = 2;
  ctx.stroke();
  const rightLeg = ctx.createLinearGradient(816, 480, 846, 614);
  rightLeg.addColorStop(0, "#39271b");
  rightLeg.addColorStop(0.6, "#21160f");
  rightLeg.addColorStop(1, "#120c09");
  ctx.fillStyle = rightLeg;
  roundRectPath(ctx, 816, 466, 28, 148, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#231810";
  roundRectPath(ctx, 516, 560, 302, 13, 2);
  ctx.fill();
  ctx.strokeStyle = "#0c0806";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(173, 125, 76, 0.17)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(521, 563);
  ctx.lineTo(813, 563);
  ctx.stroke();

  const apron = ctx.createLinearGradient(0, 462, 0, 482);
  apron.addColorStop(0, "#3c2a1c");
  apron.addColorStop(0.45, "#261a12");
  apron.addColorStop(1, "#140e0a");
  ctx.fillStyle = apron;
  roundRectPath(ctx, 478, 462, 374, 20, 2);
  ctx.fill();
  ctx.strokeStyle = "#0b0806";
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const nx of [500, 536, 794, 830]) drawMetalRivet(ctx, nx, 472, 2.4, "iron");

  ctx.fillStyle = "rgba(0, 4, 5, 0.5)";
  ctx.beginPath();
  ctx.ellipse(667, 486, 188, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const topGradient = ctx.createLinearGradient(468, 442, 866, 464);
  topGradient.addColorStop(0, "#694c32");
  topGradient.addColorStop(0.26, "#523925");
  topGradient.addColorStop(0.68, "#37261a");
  topGradient.addColorStop(1, "#241810");
  ctx.fillStyle = topGradient;
  roundRectPath(ctx, 466, 440, 402, 24, 3);
  ctx.fill();
  ctx.strokeStyle = "#0f0a07";
  ctx.lineWidth = 2.3;
  ctx.stroke();
  const topHighlight = ctx.createLinearGradient(0, 441, 0, 451);
  topHighlight.addColorStop(0, "rgba(255, 221, 159, 0.24)");
  topHighlight.addColorStop(1, "rgba(255, 211, 139, 0)");
  ctx.fillStyle = topHighlight;
  roundRectPath(ctx, 471, 442, 392, 8, 2);
  ctx.fill();

  const grainRand = seededRandom(0xb3c4);
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 8; i++) {
    const gy = 446 + grainRand() * 14;
    ctx.strokeStyle = grainRand() > 0.45 ? "rgba(18, 10, 7, 0.68)" : "rgba(196, 147, 91, 0.42)";
    ctx.lineWidth = 0.8 + grainRand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(470, gy);
    ctx.bezierCurveTo(560, gy + (grainRand() - 0.5) * 3, 760, gy + (grainRand() - 0.5) * 3, 864, gy + (grainRand() - 0.5) * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawMetalCornerBracket(ctx, 467, 441, 1, 1);
  drawMetalCornerBracket(ctx, 867, 441, -1, 1);
  drawSaltCrust(ctx, 472, 446, 88, 15, 605, 0.45);
  drawSaltCrust(ctx, 696, 445, 166, 14, 606, 0.65);
  drawSaltCrust(ctx, 494, 594, 24, 20, 607, 0.62);
  drawSaltCrust(ctx, 815, 590, 31, 24, 608, 0.66);
  ctx.restore();
}

export function drawSaltLantern(ctx, state, now) {
  const cx = 530;
  const lean = state.frozen ? 0 : Math.sin(now * 0.0052) * 1.7;
  const flicker = state.frozen ? 1 : 0.96 + 0.04 * Math.sin(now * 0.012);
  ctx.save();

  ctx.strokeStyle = "#172220";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 18, 360);
  ctx.bezierCurveTo(cx - 24, 328, cx + 24, 328, cx + 18, 360);
  ctx.stroke();
  ctx.strokeStyle = "rgba(197, 182, 138, 0.38)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 18, 357);
  ctx.bezierCurveTo(cx - 19, 335, cx + 19, 335, cx + 18, 357);
  ctx.stroke();

  const base = ctx.createLinearGradient(0, 432, 0, 446);
  base.addColorStop(0, "#4a5549");
  base.addColorStop(0.4, "#28332f");
  base.addColorStop(1, "#101818");
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(cx - 26, 433);
  ctx.lineTo(cx + 26, 433);
  ctx.lineTo(cx + 20, 445);
  ctx.lineTo(cx - 20, 445);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#060b0b";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#8e6633";
  ctx.fillRect(cx - 23, 431, 46, 3.2);

  const glass = ctx.createLinearGradient(0, 362, 0, 432);
  glass.addColorStop(0, "#fff0bc");
  glass.addColorStop(0.24, "#ffd37f");
  glass.addColorStop(0.58, "#f1a444");
  glass.addColorStop(1, "#9f521e");
  ctx.fillStyle = glass;
  roundRectPath(ctx, cx - 18, 364, 36, 68, 6);
  ctx.fill();
  ctx.strokeStyle = "#141c19";
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const flameOuter = ctx.createRadialGradient(cx + lean * 0.4, 400, 1, cx + lean * 0.4, 400, 22);
  flameOuter.addColorStop(0, "rgba(255, 252, 213, " + (0.98 * flicker).toFixed(3) + ")");
  flameOuter.addColorStop(0.32, "rgba(255, 224, 132, 0.88)");
  flameOuter.addColorStop(0.7, "rgba(239, 131, 47, 0.52)");
  flameOuter.addColorStop(1, "rgba(211, 83, 26, 0)");
  ctx.fillStyle = flameOuter;
  ctx.beginPath();
  ctx.moveTo(cx, 377);
  ctx.bezierCurveTo(cx + 10, 390, cx + 9 + lean, 405, cx + lean, 412);
  ctx.bezierCurveTo(cx - 9 + lean, 406, cx - 10, 390, cx, 377);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 251, 224, 0.9)";
  ctx.beginPath();
  ctx.moveTo(cx + lean * 0.25, 389);
  ctx.bezierCurveTo(cx + 5, 397, cx + 3 + lean, 405, cx + lean * 0.3, 408);
  ctx.bezierCurveTo(cx - 4 + lean * 0.3, 403, cx - 4, 396, cx + lean * 0.25, 389);
  ctx.fill();

  ctx.strokeStyle = "rgba(22, 27, 23, 0.62)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 17, 378);
  ctx.quadraticCurveTo(cx, 383, cx + 17, 378);
  ctx.moveTo(cx - 17, 403);
  ctx.quadraticCurveTo(cx, 407, cx + 17, 403);
  ctx.moveTo(cx - 9, 364);
  ctx.lineTo(cx - 11, 432);
  ctx.moveTo(cx + 9, 364);
  ctx.lineTo(cx + 11, 432);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 247, 198, 0.55)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx - 12, 372);
  ctx.quadraticCurveTo(cx - 13, 387, cx - 11, 400);
  ctx.stroke();

  ctx.fillStyle = "#26312d";
  ctx.beginPath();
  ctx.moveTo(cx - 22, 364);
  ctx.lineTo(cx - 15, 351);
  ctx.lineTo(cx + 15, 351);
  ctx.lineTo(cx + 22, 364);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#070c0c";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#3f4b42";
  ctx.fillRect(cx - 7, 343, 14, 9);
  ctx.strokeStyle = "#070c0c";
  ctx.strokeRect(cx - 7, 343, 14, 9);
  drawMetalRivet(ctx, cx, 357, 2.4, "brass");
  drawSaltCrust(ctx, cx - 22, 434, 44, 12, 701, 0.44);
  ctx.restore();
}

export function drawBalanceScales(ctx, state, now) {
  const pivotX = 792;
  const pivotY = 360;
  const angle = state.frozen ? 0.025 : 0.025 + Math.sin(now * 0.00115) * 0.015;
  const halfBeam = 59;
  const leftX = pivotX - halfBeam;
  const leftY = pivotY - Math.sin(angle) * halfBeam;
  const rightX = pivotX + halfBeam;
  const rightY = pivotY + Math.sin(angle) * halfBeam;
  ctx.save();

  ctx.fillStyle = "#1b1510";
  roundRectPath(ctx, 768, 438, 48, 8, 3);
  ctx.fill();
  ctx.strokeStyle = "#090705";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const post = ctx.createLinearGradient(pivotX - 3, 0, pivotX + 4, 0);
  post.addColorStop(0, "#6c5029");
  post.addColorStop(0.45, "#c49955");
  post.addColorStop(1, "#493318");
  ctx.fillStyle = post;
  roundRectPath(ctx, pivotX - 3, 344, 6, 96, 2);
  ctx.fill();
  ctx.strokeStyle = "#21160a";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawMetalRivet(ctx, pivotX, 345, 4.8, "brass");
  drawMetalRivet(ctx, pivotX, 360, 4.4, "brass");

  ctx.strokeStyle = "#1a120a";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(leftX, leftY);
  ctx.lineTo(rightX, rightY);
  ctx.stroke();
  const beam = ctx.createLinearGradient(leftX, leftY, rightX, rightY);
  beam.addColorStop(0, "#8e6935");
  beam.addColorStop(0.35, "#dfb66d");
  beam.addColorStop(0.66, "#ae7f3e");
  beam.addColorStop(1, "#69481f");
  ctx.strokeStyle = beam;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(leftX, leftY);
  ctx.lineTo(rightX, rightY);
  ctx.stroke();
  drawMetalRivet(ctx, leftX, leftY, 2.5, "brass");
  drawMetalRivet(ctx, rightX, rightY, 2.5, "brass");

  ctx.strokeStyle = "rgba(211, 168, 92, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(pivotX + Math.sin(angle) * 3, pivotY + 6);
  ctx.lineTo(pivotX + Math.sin(angle) * 10, pivotY + 29);
  ctx.stroke();

  drawScalePan(ctx, leftX, leftY + 47, 27, true);
  drawScalePan(ctx, rightX, rightY + 44, 27, false);
  drawScaleChains(ctx, leftX, leftY, leftX, leftY + 47, 27);
  drawScaleChains(ctx, rightX, rightY, rightX, rightY + 44, 27);

  ctx.fillStyle = "rgba(236, 236, 220, 0.42)";
  for (let i = 0; i < 16; i++) {
    const sx = 720 + ((i * 23) % 55);
    const sy = 442 + ((i * 7) % 4);
    ctx.fillRect(sx, sy, 1 + (i % 2), 1);
  }
  ctx.restore();
}
export function drawBarredOakDoor(ctx, state, now) {
  const outer = { x: 956, y: 72, width: 272, height: 536, radius: 58 };
  const inner = { x: 982, y: 94, width: 220, height: 502, radius: 38 };
  const open = easeInOutCubic(clamp(state.doorSlide, 0, 1));
  ctx.save();

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#152627";
  archRectPath(ctx, outer.x, outer.y, outer.width, outer.height, outer.radius);
  ctx.fill();
  ctx.restore();

  const frame = ctx.createLinearGradient(outer.x, outer.y, outer.x + outer.width, outer.y + outer.height);
  frame.addColorStop(0, "#405b58");
  frame.addColorStop(0.36, "#2a4444");
  frame.addColorStop(0.74, "#1a3032");
  frame.addColorStop(1, "#0f2022");
  ctx.fillStyle = frame;
  archRectPath(ctx, outer.x, outer.y, outer.width, outer.height, outer.radius);
  ctx.fill();
  ctx.strokeStyle = "#071011";
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(207, 218, 196, 0.14)";
  ctx.lineWidth = 1.2;
  archRectPath(ctx, outer.x + 3, outer.y + 3, outer.width - 6, outer.height - 6, outer.radius - 3);
  ctx.stroke();

  ctx.strokeStyle = "rgba(5, 14, 15, 0.5)";
  ctx.lineWidth = 1.8;
  for (const jy of [204, 308, 412, 502]) {
    ctx.beginPath();
    ctx.moveTo(956, jy);
    ctx.lineTo(982, jy);
    ctx.moveTo(1210, jy);
    ctx.lineTo(1228, jy);
    ctx.stroke();
  }

  ctx.fillStyle = "#0a1314";
  archRectPath(ctx, inner.x - 3, inner.y - 3, inner.width + 6, inner.height + 6, inner.radius + 2);
  ctx.fill();

  ctx.save();
  archRectPath(ctx, inner.x, inner.y, inner.width, inner.height, inner.radius);
  ctx.clip();

  if (open <= 0.002) {
    drawClosedOakLeaf(ctx, inner);
  } else {
    drawOpenDoorwayLight(ctx, inner, open, now, state.frozen);
    const leafWidth = Math.max(68 * open, inner.width * (1 - open));
    const leafX = inner.x + inner.width - leafWidth;
    const leaf = ctx.createLinearGradient(leafX, inner.y, inner.x + inner.width, inner.y + inner.height);
    leaf.addColorStop(0, "#4a3322");
    leaf.addColorStop(0.42, "#2f2016");
    leaf.addColorStop(1, "#130d0a");
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.moveTo(leafX + 14 * open, inner.y);
    ctx.lineTo(inner.x + inner.width, inner.y);
    ctx.lineTo(inner.x + inner.width, inner.y + inner.height);
    ctx.lineTo(leafX, inner.y + inner.height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(8, 6, 5, 0.9)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = "rgba(15, 21, 19, 0.78)";
    ctx.fillRect(leafX + 8, 154, Math.max(1, leafWidth - 12), 18);
    ctx.fillRect(leafX + 8, 548, Math.max(1, leafWidth - 12), 20);
    ctx.strokeStyle = "rgba(236, 190, 117, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(leafX + 10 * open, inner.y + 14);
    ctx.lineTo(leafX + 8, inner.y + inner.height - 14);
    ctx.stroke();
  }

  if (open > 0.002) {
    const spill = ctx.createLinearGradient(980, 420, 1215, 600);
    spill.addColorStop(0, "rgba(255, 245, 207, 0)");
    spill.addColorStop(0.48, "rgba(255, 233, 176, " + (0.2 * open).toFixed(3) + ")");
    spill.addColorStop(1, "rgba(255, 203, 118, " + (0.1 * open).toFixed(3) + ")");
    ctx.fillStyle = spill;
    ctx.fillRect(inner.x, inner.y, inner.width, inner.height);
  }
  ctx.restore();

  ctx.fillStyle = "#314a49";
  ctx.beginPath();
  ctx.moveTo(1066, 98);
  ctx.lineTo(1074, 62);
  ctx.lineTo(1110, 62);
  ctx.lineTo(1118, 98);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#071011";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(220, 225, 203, 0.18)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1077, 67);
  ctx.lineTo(1107, 67);
  ctx.stroke();
  ctx.strokeStyle = "rgba(18, 31, 32, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1080, 81);
  ctx.quadraticCurveTo(1089, 72, 1097, 81);
  ctx.quadraticCurveTo(1104, 88, 1112, 80);
  ctx.stroke();

  if (open < 0.04) {
    drawWetSheen(ctx, 958, 588, 266, 82, 0.62, "cool");
    ctx.strokeStyle = "rgba(171, 208, 194, 0.26)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(988, 596);
    ctx.lineTo(1202, 596);
    ctx.stroke();
  } else {
    drawWetSheen(ctx, 830, 560, 450, 166, 0.76 * open, "warm");
    drawWetSheen(ctx, 930, 574, 326, 94, 0.52 * open, "cool");
  }

  drawSaltCrust(ctx, 957, 536, 34, 68, 771, 0.78);
  drawSaltCrust(ctx, 1210, 504, 20, 98, 772, 0.68);
  drawSaltCrust(ctx, 970, 74, 158, 24, 773, 0.46);
  drawSaltCrust(ctx, 1128, 74, 102, 21, 774, 0.36);
  drawRustBloom(ctx, 1215, 272, 22, 77, 0.55);
  drawDoorKeyhole(ctx, state, now);
  ctx.restore();
}

export function drawDoorKeyhole(ctx, state, now) {
  const open = easeInOutCubic(clamp(state.doorSlide, 0, 1));
  const cx = 1096 + open * 64;
  const cy = 516;
  ctx.save();

  ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = "#111b1b";
  roundRectPath(ctx, cx - 26, cy - 30, 52, 60, 8);
  ctx.fill();
  ctx.shadowColor = "transparent";
  const plate = ctx.createLinearGradient(cx - 24, cy - 28, cx + 24, cy + 28);
  plate.addColorStop(0, "#5a6154");
  plate.addColorStop(0.36, "#353e39");
  plate.addColorStop(0.74, "#1d2725");
  plate.addColorStop(1, "#0c1414");
  ctx.fillStyle = plate;
  roundRectPath(ctx, cx - 23, cy - 27, 46, 54, 7);
  ctx.fill();
  ctx.strokeStyle = "#080e0f";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(215, 179, 107, 0.5)";
  ctx.lineWidth = 1.3;
  roundRectPath(ctx, cx - 18.5, cy - 22.5, 37, 45, 5);
  ctx.stroke();
  drawMetalRivet(ctx, cx - 17, cy - 20, 2, "brass");
  drawMetalRivet(ctx, cx + 17, cy - 20, 2, "brass");
  drawMetalRivet(ctx, cx - 17, cy + 20, 2, "brass");
  drawMetalRivet(ctx, cx + 17, cy + 20, 2, "brass");

  ctx.fillStyle = "#020606";
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 3.4, cy - 2);
  ctx.lineTo(cx + 3.4, cy - 2);
  ctx.lineTo(cx + 5.2, cy + 13);
  ctx.lineTo(cx - 5.2, cy + 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(223, 186, 112, 0.36)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 8.2, Math.PI * 0.18, Math.PI * 1.18);
  ctx.stroke();

  if (state.keyUsed) {
    const turn = state.frozen || state.openedAt == null
      ? 1
      : easeOutCubic(clamp((now - state.openedAt) / 420, 0, 1));
    ctx.save();
    ctx.translate(cx + 2, cy + 2);
    ctx.rotate(-0.8 + turn * 0.95);
    const steel = ctx.createLinearGradient(-2, 0, 6, 0);
    steel.addColorStop(0, "#67706b");
    steel.addColorStop(0.48, "#e1dfcb");
    steel.addColorStop(1, "#5c6762");
    ctx.strokeStyle = "#0a0d0d";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(27, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-9, 0);
    ctx.stroke();
    ctx.strokeStyle = steel;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(27, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, 0);
    ctx.moveTo(-4, 0);
    ctx.lineTo(-4, 6);
    ctx.moveTo(-9, 0);
    ctx.lineTo(-9, 5);
    ctx.stroke();
    ctx.restore();
  } else if (state.selectedItem === "iron-key" || state.dialsSolved) {
    const pulse = state.frozen ? 0.48 : 0.38 + 0.16 * Math.sin(now * 0.004);
    ctx.save();
    ctx.shadowColor = "rgba(255, 210, 121, " + pulse.toFixed(3) + ")";
    ctx.shadowBlur = 17;
    ctx.strokeStyle = "rgba(255, 215, 132, " + pulse.toFixed(3) + ")";
    ctx.lineWidth = 2;
    roundRectPath(ctx, cx - 26, cy - 30, 52, 60, 8);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawLanternDust(ctx, state, now) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const rand = seededRandom(0x1a2b3c);
  for (let i = 0; i < 30; i++) {
    const baseX = 432 + rand() * 300;
    const baseY = 286 + rand() * 190;
    const phase = rand() * Math.PI * 2;
    const speed = 0.00028 + rand() * 0.00035;
    const driftX = state.frozen ? 0 : Math.cos(now * speed + phase) * 15;
    const driftY = state.frozen ? 0 : Math.sin(now * speed * 0.8 + phase) * 12;
    const alpha = state.frozen ? 0.18 + rand() * 0.3 : 0.2 + 0.2 * Math.sin(now * 0.0011 + phase);
    const radius = 0.65 + rand() * 1.5;
    ctx.fillStyle = "rgba(255, 211, 138, " + Math.max(0.05, alpha).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(baseX + driftX, baseY + driftY, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  const open = easeInOutCubic(clamp(state.doorSlide, 0, 1));
  if (open > 0.04) {
    for (let i = 0; i < 18; i++) {
      const px = 982 + rand() * 222;
      const py = 150 + rand() * 420;
      const wobble = state.frozen ? 0 : Math.sin(now * 0.0013 + i) * 5;
      ctx.fillStyle = "rgba(255, 237, 183, " + (0.12 + rand() * 0.24 * open).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(px + wobble, py, 0.8 + rand() * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLedgerCoinSlot(ctx, state, now) {
  const plate = { x: 686, y: 294, width: 84, height: 26 };
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.62)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  const brass = ctx.createLinearGradient(plate.x, plate.y, plate.x, plate.y + plate.height);
  brass.addColorStop(0, "#e0b66b");
  brass.addColorStop(0.34, "#b98b43");
  brass.addColorStop(0.72, "#86602c");
  brass.addColorStop(1, "#4d3416");
  ctx.fillStyle = brass;
  roundRectPath(ctx, plate.x, plate.y, plate.width, plate.height, 3.5);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#261809";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 233, 176, 0.5)";
  ctx.lineWidth = 0.9;
  roundRectPath(ctx, plate.x + 1.8, plate.y + 1.8, plate.width - 3.6, plate.height - 3.6, 2.4);
  ctx.stroke();
  drawMetalRivet(ctx, plate.x + 8, plate.y + plate.height / 2, 2.1, "brass");
  drawMetalRivet(ctx, plate.x + plate.width - 8, plate.y + plate.height / 2, 2.1, "brass");
  ctx.fillStyle = "rgba(56, 35, 14, 0.76)";
  ctx.font = "700 5.2px Consolas, 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("T O K E N", plate.x + plate.width / 2, plate.y + 7.8);
  ctx.fillStyle = "#050807";
  roundRectPath(ctx, plate.x + 21, plate.y + 13.2, 42, 5, 2.2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 225, 157, 0.3)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(plate.x + 23, plate.y + 18.7);
  ctx.lineTo(plate.x + 61, plate.y + 18.7);
  ctx.stroke();

  if (state.selectedItem === "tide-token" && !state.ledgerCaseOpen) {
    const pulse = state.frozen ? 0.66 : 0.5 + 0.24 * Math.sin(now * 0.0045);
    ctx.save();
    ctx.shadowColor = "rgba(255, 212, 125, " + pulse.toFixed(3) + ")";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "rgba(255, 220, 144, " + pulse.toFixed(3) + ")";
    ctx.lineWidth = 2;
    roundRectPath(ctx, plate.x - 4, plate.y - 4, plate.width + 8, plate.height + 8, 5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawLedgerVelvetBed(ctx, opening, slide) {
  const reveal = clamp((slide - 0.28) / 0.56, 0, 1);
  if (reveal <= 0.002) return;
  const centerX = opening.x + opening.width / 2;
  const top = opening.y;
  ctx.save();
  ctx.globalAlpha = reveal;

  const lift = ctx.createLinearGradient(0, top, 0, top + 34);
  lift.addColorStop(0, "rgba(0, 5, 6, 0.62)");
  lift.addColorStop(1, "rgba(0, 5, 6, 0)");
  ctx.fillStyle = lift;
  ctx.fillRect(opening.x, top, opening.width, 34);

  const warm = ctx.createRadialGradient(opening.x + 36, opening.y + opening.height, 6, opening.x + 36, opening.y + opening.height, 210);
  warm.addColorStop(0, "rgba(255, 205, 118, 0.1)");
  warm.addColorStop(1, "rgba(255, 205, 118, 0)");
  ctx.fillStyle = warm;
  ctx.fillRect(opening.x, opening.y, opening.width, opening.height);

  const bed = { x: opening.x + 28, y: opening.y + 21, width: opening.width - 56, height: opening.height - 40 };
  const bedShade = ctx.createLinearGradient(0, bed.y, 0, bed.y + bed.height);
  bedShade.addColorStop(0, "rgba(3, 15, 16, 0.62)");
  bedShade.addColorStop(0.24, "rgba(8, 29, 29, 0.3)");
  bedShade.addColorStop(1, "rgba(2, 11, 12, 0.5)");
  ctx.fillStyle = bedShade;
  roundRectPath(ctx, bed.x, bed.y, bed.width, bed.height, 4);
  ctx.fill();
  ctx.strokeStyle = "rgba(216, 190, 128, 0.34)";
  ctx.lineWidth = 1.1;
  roundRectPath(ctx, bed.x + 0.7, bed.y + 0.7, bed.width - 1.4, bed.height - 1.4, 3.4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(216, 190, 128, 0.16)";
  ctx.lineWidth = 0.8;
  roundRectPath(ctx, bed.x + 5.5, bed.y + 5.5, bed.width - 11, bed.height - 11, 2.4);
  ctx.stroke();

  const title = "THE LAST MANIFEST";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 11px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "rgba(0, 6, 7, 0.72)";
  ctx.fillText(title, centerX + 0.7, bed.y + 18.4);
  ctx.fillStyle = "rgba(228, 203, 143, 0.68)";
  ctx.fillText(title, centerX, bed.y + 17.6);
  const sub = "of the drowned salt house";
  ctx.font = "italic 8.4px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "rgba(0, 6, 7, 0.66)";
  ctx.fillText(sub, centerX + 0.6, bed.y + 31.4);
  ctx.fillStyle = "rgba(214, 192, 140, 0.52)";
  ctx.fillText(sub, centerX, bed.y + 30.7);

  ctx.strokeStyle = "rgba(216, 190, 128, 0.28)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(centerX - 82, bed.y + 38.5);
  ctx.lineTo(centerX - 10, bed.y + 38.5);
  ctx.moveTo(centerX + 10, bed.y + 38.5);
  ctx.lineTo(centerX + 82, bed.y + 38.5);
  ctx.stroke();
  ctx.fillStyle = "rgba(222, 196, 134, 0.5)";
  ctx.beginPath();
  ctx.moveTo(centerX, bed.y + 35.6);
  ctx.lineTo(centerX + 3.1, bed.y + 38.5);
  ctx.lineTo(centerX, bed.y + 41.4);
  ctx.lineTo(centerX - 3.1, bed.y + 38.5);
  ctx.closePath();
  ctx.fill();

  const pressed = { x: centerX - 79, y: bed.y + 48, width: 158, height: 67 };
  ctx.fillStyle = "rgba(25, 60, 55, 0.24)";
  roundRectPath(ctx, pressed.x, pressed.y, pressed.width, pressed.height, 3);
  ctx.fill();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = "rgba(225, 203, 151, 0.28)";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.globalAlpha = reveal * 0.56;
  ctx.translate(centerX, pressed.y + pressed.height / 2 + 1);
  ctx.scale(1.32, 1.32);
  drawLedgerCoverCrest(ctx, 0, 0);
  ctx.restore();

  const ribbonTop = pressed.y + pressed.height - 2;
  const ribbon = ctx.createLinearGradient(0, ribbonTop, 0, ribbonTop + 26);
  ribbon.addColorStop(0, "#27524a");
  ribbon.addColorStop(1, "#112c2b");
  ctx.fillStyle = ribbon;
  ctx.beginPath();
  ctx.moveTo(centerX - 5.5, ribbonTop);
  ctx.lineTo(centerX + 5.5, ribbonTop);
  ctx.lineTo(centerX + 5.5, ribbonTop + 26);
  ctx.lineTo(centerX, ribbonTop + 21);
  ctx.lineTo(centerX - 5.5, ribbonTop + 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(218, 191, 131, 0.32)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = "rgba(220, 196, 143, 0.56)";
  ctx.font = "700 6px Consolas, 'Courier New', monospace";
  ctx.fillText("L E D G E R   C A R D   I", centerX, opening.y + opening.height - 10);

  const sliver = ctx.createLinearGradient(opening.x + 22, top + 12, opening.x + 37, top + 64);
  sliver.addColorStop(0, "rgba(232, 220, 188, 0.86)");
  sliver.addColorStop(1, "rgba(172, 158, 124, 0.72)");
  ctx.fillStyle = sliver;
  ctx.beginPath();
  ctx.moveTo(opening.x + 20, top + 15);
  ctx.lineTo(opening.x + 32, top + 14);
  ctx.lineTo(opening.x + 30, top + 23);
  ctx.lineTo(opening.x + 22, top + 21);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLedgerRecessClips(ctx, opening) {
  const clips = [
    [opening.x + 16, opening.y + 16, 1, 1],
    [opening.x + opening.width - 16, opening.y + 16, -1, 1],
    [opening.x + 16, opening.y + opening.height - 16, 1, -1],
    [opening.x + opening.width - 16, opening.y + opening.height - 16, -1, -1]
  ];
  ctx.save();
  for (const [x, y, sx, sy] of clips) {
    ctx.strokeStyle = "rgba(207, 168, 94, 0.54)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8 * sx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + 8 * sy);
    ctx.stroke();
    drawMetalRivet(ctx, x, y, 2, "brass");
  }
  ctx.restore();
}

function drawLedgerCoverCrest(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = "rgba(223, 188, 116, 0.72)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 27, cy + 2);
  ctx.lineTo(cx, cy - 11);
  ctx.lineTo(cx + 27, cy + 2);
  ctx.moveTo(cx, cy - 11);
  ctx.lineTo(cx, cy + 19);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 27, cy + 4, 9, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 27, cy + 4, 9, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 14, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(223, 188, 116, 0.72)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + 20, 3.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBrassCornerBracket(ctx, x, y, sx, sy) {
  ctx.save();
  const size = 29;
  const width = 14;
  const gradient = ctx.createLinearGradient(x, y, x + size * sx, y + size * sy);
  gradient.addColorStop(0, "#e1bb70");
  gradient.addColorStop(0.5, "#a67b38");
  gradient.addColorStop(1, "#5d401c");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size * sx, y);
  ctx.lineTo(x + size * sx, y + width * sy);
  ctx.lineTo(x + width * sx, y + width * sy);
  ctx.lineTo(x + width * sx, y + size * sy);
  ctx.lineTo(x, y + size * sy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2b1c0c";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  drawMetalRivet(ctx, x + 7 * sx, y + 7 * sy, 2.3, "brass");
}

function drawMetalCornerBracket(ctx, x, y, sx, sy) {
  ctx.save();
  const gradient = ctx.createLinearGradient(x, y, x + 24 * sx, y + 22 * sy);
  gradient.addColorStop(0, "#7c8278");
  gradient.addColorStop(0.4, "#3d4742");
  gradient.addColorStop(1, "#141c1b");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 24 * sx, y);
  ctx.lineTo(x + 24 * sx, y + 7 * sy);
  ctx.lineTo(x + 7 * sx, y + 7 * sy);
  ctx.lineTo(x + 7 * sx, y + 22 * sy);
  ctx.lineTo(x, y + 22 * sy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0a0f0f";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
  drawMetalRivet(ctx, x + 3.5 * sx, y + 3.5 * sy, 1.8, "iron");
}

function drawStoneBrick(ctx, x, y, width, height, brightness) {
  const gradient = ctx.createLinearGradient(x, y, x + width * 0.6, y + height);
  gradient.addColorStop(0, "rgb(" + Math.floor(60 * brightness) + ", " + Math.floor(95 * brightness) + ", " + Math.floor(92 * brightness) + ")");
  gradient.addColorStop(0.5, "rgb(" + Math.floor(42 * brightness) + ", " + Math.floor(74 * brightness) + ", " + Math.floor(73 * brightness) + ")");
  gradient.addColorStop(1, "rgb(" + Math.floor(25 * brightness) + ", " + Math.floor(49 * brightness) + ", " + Math.floor(51 * brightness) + ")");
  ctx.fillStyle = gradient;
  roundRectPath(ctx, x, y, width, height, 2.2);
  ctx.fill();
  ctx.strokeStyle = "rgba(3, 12, 13, 0.88)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = "rgba(193, 213, 195, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 2.5);
  ctx.lineTo(x + width - 4, y + 2.2);
  ctx.stroke();
  const rand = seededRandom(Math.round(x * 17 + y * 31 + width));
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(3, 13, 15, 0.26)" : "rgba(220, 223, 203, 0.12)";
    ctx.beginPath();
    ctx.arc(x + 5 + rand() * (width - 10), y + 5 + rand() * (height - 10), 0.7 + rand() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCabinetHinge(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = "#0c1516";
  roundRectPath(ctx, x - 5, y - 20, 18, 40, 3);
  ctx.fill();
  const metallic = ctx.createLinearGradient(x - 4, y - 18, x + 10, y + 18);
  metallic.addColorStop(0, "#69736a");
  metallic.addColorStop(0.42, "#38433f");
  metallic.addColorStop(1, "#172020");
  ctx.fillStyle = metallic;
  roundRectPath(ctx, x - 3, y - 18, 14, 36, 2.5);
  ctx.fill();
  ctx.strokeStyle = "#070c0d";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  drawMetalRivet(ctx, x + 4, y - 11, 2, "iron");
  drawMetalRivet(ctx, x + 4, y + 11, 2, "iron");
  ctx.restore();
}

function drawCabinetRingHandle(ctx, cx, cy, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#101919";
  ctx.beginPath();
  ctx.arc(cx, cy - 13, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5a6359";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawMetalRivet(ctx, cx, cy - 13, 2.7, "iron");
  ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = "#69736a";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.strokeStyle = "rgba(221, 211, 170, 0.38)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 13.2, 0.55, 2.1);
  ctx.stroke();
  ctx.restore();
}

function drawHangingIronKey(ctx, x, y, now, frozen) {
  ctx.save();
  ctx.translate(x, y);
  const glint = frozen ? 0.7 : 0.58 + 0.28 * Math.sin(now * 0.0046);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -2, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, 52);
  ctx.stroke();
  const iron = ctx.createLinearGradient(-5, -8, 6, 48);
  iron.addColorStop(0, "#d4d5c5");
  iron.addColorStop(0.42, "#848f88");
  iron.addColorStop(1, "#3b4743");
  ctx.strokeStyle = iron;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, -2, 9.2, 0, Math.PI * 2);
  ctx.moveTo(0, 7.2);
  ctx.lineTo(0, 50);
  ctx.moveTo(0, 37);
  ctx.lineTo(8, 37);
  ctx.moveTo(0, 45);
  ctx.lineTo(7, 45);
  ctx.stroke();
  ctx.strokeStyle = "rgba(171, 97, 53, 0.72)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -2, 9.2, Math.PI * 0.15, Math.PI * 0.68);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 231, 171, " + (glint * 0.7).toFixed(3) + ")";
  ctx.beginPath();
  ctx.arc(7.2, 36, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawClosedOakLeaf(ctx, inner) {
  const cx = inner.x;
  const cy = inner.y;
  const width = inner.width;
  const height = inner.height;
  const oak = ctx.createLinearGradient(cx, cy, cx + width, cy + height);
  oak.addColorStop(0, "#4b3523");
  oak.addColorStop(0.24, "#38271a");
  oak.addColorStop(0.58, "#281b13");
  oak.addColorStop(0.84, "#1a120e");
  oak.addColorStop(1, "#100b09");
  ctx.fillStyle = oak;
  ctx.fillRect(cx, cy, width, height);

  const rand = seededRandom(0xd00a51);
  const planks = 5;
  const plankWidth = width / planks;
  for (let p = 0; p < planks; p++) {
    const px = cx + p * plankWidth;
    const shade = 0.04 + rand() * 0.08;
    ctx.fillStyle = "rgba(" + (68 + Math.floor(rand() * 25)) + ", " + (45 + Math.floor(rand() * 18)) + ", " + (28 + Math.floor(rand() * 14)) + ", " + shade.toFixed(3) + ")";
    ctx.fillRect(px + 1, cy, plankWidth - 2, height);
    ctx.strokeStyle = "rgba(5, 4, 4, 0.88)";
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, cy + height);
    ctx.stroke();
    ctx.strokeStyle = "rgba(216, 174, 112, 0.1)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(px + 2, cy + 4);
    ctx.lineTo(px + 2, cy + height - 4);
    ctx.stroke();
    for (let g = 0; g < 5; g++) {
      const gx = px + 5 + rand() * (plankWidth - 10);
      ctx.strokeStyle = rand() > 0.48 ? "rgba(12, 8, 6, 0.42)" : "rgba(160, 113, 68, 0.18)";
      ctx.lineWidth = 0.7 + rand() * 0.9;
      ctx.beginPath();
      ctx.moveTo(gx, cy + 6);
      ctx.bezierCurveTo(gx + (rand() - 0.5) * 8, cy + height * 0.34, gx + (rand() - 0.5) * 8, cy + height * 0.7, gx + (rand() - 0.5) * 5, cy + height - 6);
      ctx.stroke();
    }
  }
  for (let k = 0; k < 4; k++) {
    const kx = cx + 36 + rand() * (width - 72);
    const ky = cy + 120 + rand() * (height - 160);
    ctx.strokeStyle = "rgba(12, 8, 6, 0.5)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 4 + rand() * 3, 9 + rand() * 6, 0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(91, 127, 121, 0.08)";
  for (let w = 0; w < 8; w++) {
    const wx = cx + 12 + rand() * (width - 24);
    const wy = cy + rand() * height * 0.7;
    ctx.beginPath();
    ctx.ellipse(wx, wy, 2 + rand() * 4, 24 + rand() * 46, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const bandYs = [150, 270, 390, 532];
  for (const by of bandYs) {
    const band = ctx.createLinearGradient(0, by, 0, by + 20);
    band.addColorStop(0, "rgba(76, 86, 80, 0.92)");
    band.addColorStop(0.4, "rgba(40, 51, 48, 0.96)");
    band.addColorStop(1, "rgba(15, 23, 23, 0.96)");
    ctx.fillStyle = band;
    ctx.fillRect(cx, by, width, 20);
    ctx.strokeStyle = "rgba(5, 9, 10, 0.9)";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(cx, by);
    ctx.lineTo(cx + width, by);
    ctx.moveTo(cx, by + 20);
    ctx.lineTo(cx + width, by + 20);
    ctx.stroke();
    ctx.strokeStyle = "rgba(212, 197, 157, 0.13)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + 2, by + 2.3);
    ctx.lineTo(cx + width - 2, by + 2.3);
    ctx.stroke();
    for (let rx = cx + 16; rx < cx + width - 6; rx += 27) drawMetalRivet(ctx, rx, by + 10, 2.8, "iron");
  }

  for (const hy of [220, 450]) {
    const hinge = ctx.createLinearGradient(cx + width - 34, hy - 24, cx + width, hy + 24);
    hinge.addColorStop(0, "#5b645b");
    hinge.addColorStop(0.45, "#303b38");
    hinge.addColorStop(1, "#111919");
    ctx.fillStyle = hinge;
    ctx.beginPath();
    ctx.moveTo(cx + width - 44, hy - 11);
    ctx.lineTo(cx + width - 2, hy - 18);
    ctx.lineTo(cx + width - 2, hy + 18);
    ctx.lineTo(cx + width - 44, hy + 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#060b0c";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawMetalRivet(ctx, cx + width - 17, hy - 7, 2.5, "iron");
    drawMetalRivet(ctx, cx + width - 17, hy + 7, 2.5, "iron");
    drawMetalRivet(ctx, cx + width - 35, hy, 2.2, "iron");
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const wet = ctx.createLinearGradient(cx, cy + height * 0.36, cx + width, cy + height * 0.72);
  wet.addColorStop(0, "rgba(92, 148, 143, 0)");
  wet.addColorStop(0.48, "rgba(105, 158, 151, 0.11)");
  wet.addColorStop(0.58, "rgba(188, 219, 202, 0.08)");
  wet.addColorStop(1, "rgba(92, 148, 143, 0)");
  ctx.fillStyle = wet;
  ctx.fillRect(cx + 6, cy + height * 0.34, width - 12, height * 0.42);
  ctx.restore();

  const edgeShadow = ctx.createLinearGradient(cx, 0, cx + 26, 0);
  edgeShadow.addColorStop(0, "rgba(0, 4, 5, 0.62)");
  edgeShadow.addColorStop(1, "rgba(0, 4, 5, 0)");
  ctx.fillStyle = edgeShadow;
  ctx.fillRect(cx, cy, 26, height);
  const edgeShadowRight = ctx.createLinearGradient(cx + width - 18, 0, cx + width, 0);
  edgeShadowRight.addColorStop(0, "rgba(0, 4, 5, 0)");
  edgeShadowRight.addColorStop(1, "rgba(0, 4, 5, 0.5)");
  ctx.fillStyle = edgeShadowRight;
  ctx.fillRect(cx + width - 18, cy, 18, height);

  drawSaltCrust(ctx, cx + 2, cy + height - 40, width - 4, 38, 781, 0.72);
  drawSaltCrust(ctx, cx + width - 28, cy + 20, 24, height * 0.68, 782, 0.38);
}
function drawOpenDoorwayLight(ctx, inner, open, now, frozen) {
  const cx = inner.x + inner.width * 0.5;
  const base = ctx.createRadialGradient(cx, inner.y + 248, 14, cx, inner.y + 260, 360);
  base.addColorStop(0, "#fff9df");
  base.addColorStop(0.16, "#ffedb9");
  base.addColorStop(0.38, "#f4d28c");
  base.addColorStop(0.58, "#c2b784");
  base.addColorStop(0.76, "#729b8e");
  base.addColorStop(0.92, "#315b59");
  base.addColorStop(1, "#102a2d");
  ctx.fillStyle = base;
  ctx.fillRect(inner.x, inner.y, inner.width, inner.height);

  const sideLeft = ctx.createLinearGradient(inner.x, 0, inner.x + 58, 0);
  sideLeft.addColorStop(0, "rgba(5, 18, 20, 0.78)");
  sideLeft.addColorStop(1, "rgba(5, 18, 20, 0)");
  ctx.fillStyle = sideLeft;
  ctx.fillRect(inner.x, inner.y, 58, inner.height);
  const sideRight = ctx.createLinearGradient(inner.x + inner.width - 72, 0, inner.x + inner.width, 0);
  sideRight.addColorStop(0, "rgba(5, 16, 18, 0)");
  sideRight.addColorStop(1, "rgba(5, 16, 18, 0.7)");
  ctx.fillStyle = sideRight;
  ctx.fillRect(inner.x + inner.width - 72, inner.y, 72, inner.height);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const mist = ctx.createLinearGradient(0, inner.y + 170, 0, inner.y + 360);
  mist.addColorStop(0, "rgba(255, 250, 222, 0)");
  mist.addColorStop(0.42, "rgba(255, 246, 211, 0.32)");
  mist.addColorStop(1, "rgba(255, 224, 155, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(inner.x, inner.y + 170, inner.width, 190);
  ctx.restore();

  ctx.fillStyle = "rgba(255, 246, 214, 0.74)";
  ctx.fillRect(inner.x + 22, inner.y + 374, inner.width - 44, 2.2);
  const shimmerTime = frozen ? 2200 : now * 0.001;
  for (let i = 0; i < 9; i++) {
    const sy = inner.y + 384 + i * 10;
    const shift = Math.sin(shimmerTime + i * 0.9) * 11;
    const lineWidth = (inner.width - 72) * (0.42 + (i % 3) * 0.15);
    const lx = inner.x + 36 + ((i * 23) % 30) + shift;
    ctx.strokeStyle = "rgba(255, 242, 199, " + (0.32 - i * 0.024).toFixed(3) + ")";
    ctx.lineWidth = 1.4 + (i % 2) * 0.8;
    ctx.beginPath();
    ctx.moveTo(lx, sy);
    ctx.quadraticCurveTo(lx + lineWidth * 0.5, sy - 1.8, lx + lineWidth, sy);
    ctx.stroke();
  }

  const stepColors = [
    ["#a79973", "#675e4d"],
    ["#c3ac7e", "#7e6f55"],
    ["#dec08a", "#9a805b"],
    ["#f1d398", "#af8f61"]
  ];
  for (let step = 0; step < 4; step++) {
    const yBottom = inner.y + inner.height - step * 26;
    const inset = step * 12;
    const top = yBottom - 27;
    const g = ctx.createLinearGradient(0, top, 0, yBottom);
    g.addColorStop(0, stepColors[3 - step][0]);
    g.addColorStop(1, stepColors[3 - step][1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(inner.x + inset, top);
    ctx.lineTo(inner.x + inner.width - inset, top);
    ctx.lineTo(inner.x + inner.width - inset + 5, yBottom);
    ctx.lineTo(inner.x + inset - 5, yBottom);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(65, 53, 36, 0.5)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 244, 207, 0.32)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(inner.x + inset + 2, top + 2);
    ctx.lineTo(inner.x + inner.width - inset - 2, top + 2);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(cx, inner.y + 292, 8, cx, inner.y + 292, 240);
  glow.addColorStop(0, "rgba(255, 253, 233, " + (0.36 * open).toFixed(3) + ")");
  glow.addColorStop(0.42, "rgba(255, 234, 176, " + (0.2 * open).toFixed(3) + ")");
  glow.addColorStop(1, "rgba(255, 212, 130, 0)");
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = glow;
  ctx.fillRect(inner.x, inner.y, inner.width, inner.height);
  ctx.restore();
}

function drawScaleChains(ctx, topX, topY, panX, panY, radius) {
  ctx.save();
  ctx.strokeStyle = "rgba(204, 164, 91, 0.58)";
  ctx.lineWidth = 1.05;
  for (const offset of [-radius + 3, 0, radius - 3]) {
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(panX + offset, panY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawScalePan(ctx, cx, cy, radius, salted) {
  ctx.save();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, radius + 1.5, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  const bowl = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy + 17);
  bowl.addColorStop(0, "#e7be73");
  bowl.addColorStop(0.36, "#b18541");
  bowl.addColorStop(0.78, "#705022");
  bowl.addColorStop(1, "#3e2a12");
  ctx.fillStyle = bowl;
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.quadraticCurveTo(cx - radius * 0.68, cy + 17, cx, cy + 17);
  ctx.quadraticCurveTo(cx + radius * 0.68, cy + 17, cx + radius, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2b1d0d";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "rgba(48, 32, 14, 0.88)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius, 5.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(249, 218, 149, 0.68)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 0.5, radius, 4.4, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();

  if (salted) {
    const saltGradient = ctx.createLinearGradient(cx - 17, cy - 4, cx + 17, cy + 3);
    saltGradient.addColorStop(0, "#f0edd9");
    saltGradient.addColorStop(0.52, "#d6d4be");
    saltGradient.addColorStop(1, "#9ca391");
    ctx.fillStyle = saltGradient;
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy + 0.5);
    ctx.quadraticCurveTo(cx - 9, cy - 8, cx - 2, cy - 5);
    ctx.quadraticCurveTo(cx + 5, cy - 12, cx + 12, cy - 5);
    ctx.quadraticCurveTo(cx + 16, cy - 4, cx + 17, cy + 0.5);
    ctx.quadraticCurveTo(cx, cy + 4.2, cx - 17, cy + 0.5);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 252, 234, 0.7)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx - 11 + i * 4.2, cy - 3.2 + (i % 2) * 0.8, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#2b241a";
    roundRectPath(ctx, cx - 7.5, cy - 12, 15, 12, 1.5);
    ctx.fill();
    ctx.strokeStyle = "#7f6333";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#c49a52";
    ctx.fillRect(cx - 4.3, cy - 9.3, 8.6, 2);
    ctx.fillStyle = "rgba(255, 230, 162, 0.7)";
    ctx.fillRect(cx - 5.2, cy - 10.5, 10.4, 1.1);
  }
  ctx.restore();
}

function archRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x, y + r);
  ctx.bezierCurveTo(x, y + r * 0.44, x + r * 0.44, y, x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.bezierCurveTo(x + width - r * 0.44, y, x + width, y + r * 0.44, x + width, y + r);
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
}
