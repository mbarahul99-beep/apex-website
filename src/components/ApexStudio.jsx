import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import PptxGenJS from 'pptxgenjs';
import { dbService } from '../services/dbService';

const BRAND = {
  navy: '#003057',
  navyDark: '#081c34',
  blue: '#0070ba',
  magenta: '#d81b60',
  bgLight: '#f8fafc',
  bgSoft: '#eef4fa',
  white: '#ffffff',
  border: '#e2e8f0',
  pillBg: '#e0f2fe',
  gold: '#f59e0b',
  textMuted: '#475569'
};

// Load any image URL (including relative /images/... or data:image/webp;base64,...) into an HTMLImageElement
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Convert any loaded image into a PNG dataURL so PowerPoint (pptxgenjs) embeds WebP/AVIF reliably
function imageToPngDataUrl(img, maxDim = 1200) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return null;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/png');
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function drawSlantedRibbon(ctx, x, y, w, h, slant, fillStyle, alignRight = false) {
  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  if (alignRight) {
    ctx.moveTo(x + slant, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x + slant, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - slant, y + h);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFooterIcons(ctx, iconType, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size / 2;
  if (iconType === 'pin') {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.18, r * 0.56, Math.PI, 0, false);
    ctx.lineTo(cx, cy + r * 0.85);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.18, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'phone') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.55, cy - r * 0.55);
    ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 0.2, cx + r * 0.55, cy + r * 0.55);
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - r * 0.45, cy - r * 0.45, r * 0.18, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.45, cy + r * 0.45, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.34, r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.72, cy);
    ctx.lineTo(cx + r * 0.72, cy);
    ctx.stroke();
  } else if (iconType === 'college') {
    // Classic institution/college building icon
    const w = size * 0.9;
    const h = size * 0.8;
    const left = cx - w / 2;
    const top = cy - h / 2;
    // Roof triangle
    ctx.beginPath();
    ctx.moveTo(cx, top + h * 0.08);
    ctx.lineTo(left + w * 0.12, top + h * 0.42);
    ctx.lineTo(left + w * 0.88, top + h * 0.42);
    ctx.closePath();
    ctx.stroke();
    // Base & pillars
    ctx.strokeRect(left + w * 0.18, top + h * 0.42, w * 0.64, h * 0.46);
    ctx.beginPath();
    ctx.moveTo(left + w * 0.38, top + h * 0.42);
    ctx.lineTo(left + w * 0.38, top + h * 0.88);
    ctx.moveTo(left + w * 0.62, top + h * 0.42);
    ctx.lineTo(left + w * 0.62, top + h * 0.88);
    ctx.moveTo(left + w * 0.08, top + h * 0.88);
    ctx.lineTo(left + w * 0.92, top + h * 0.88);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBlueWaveCanvas(ctx, W, H) {
  // Soft bright sky-white gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.55, '#f2f8ff');
  bg.addColorStop(1, '#dbeafe');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Top-right soft layered blue wave sweep
  ctx.save();
  ctx.fillStyle = 'rgba(147, 197, 253, 0.32)';
  ctx.beginPath();
  ctx.moveTo(W * 0.48, 0);
  ctx.bezierCurveTo(W * 0.68, H * 0.12, W * 0.84, H * 0.22, W, H * 0.34);
  ctx.lineTo(W, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.beginPath();
  ctx.moveTo(W * 0.62, 0);
  ctx.bezierCurveTo(W * 0.78, H * 0.1, W * 0.9, H * 0.16, W, H * 0.22);
  ctx.lineTo(W, 0);
  ctx.closePath();
  ctx.fill();

  // Bottom-left layered deep-to-sky blue wave ribbons
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.68);
  ctx.bezierCurveTo(W * 0.16, H * 0.78, W * 0.32, H * 0.86, W * 0.56, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.74);
  ctx.bezierCurveTo(W * 0.14, H * 0.83, W * 0.28, H * 0.9, W * 0.48, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#003057';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.81);
  ctx.bezierCurveTo(W * 0.12, H * 0.88, W * 0.22, H * 0.93, W * 0.38, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeaderAndFooter(ctx, W, H, logoImg, rightTag, darkHeader = false) {
  const isVertical = H > W;
  const headerH = isVertical ? 148 : 112;

  // Real Institute APEX Logo top-left directly on clean canvas
  const logoX = isVertical ? 44 : 52;
  const logoMaxW = isVertical ? 440 : 410;
  const logoMaxH = isVertical ? 96 : 78;
  if (darkHeader) {
    ctx.fillStyle = BRAND.white;
    drawRoundedRect(ctx, logoX, (headerH - logoMaxH - 12) / 2, logoMaxW + 24, logoMaxH + 12, 14);
    ctx.fill();
  }
  if (logoImg && logoImg.naturalWidth) {
    const sc = Math.min(logoMaxW / logoImg.naturalWidth, logoMaxH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * sc;
    const dh = logoImg.naturalHeight * sc;
    ctx.drawImage(
      logoImg,
      darkHeader ? logoX + 12 : logoX,
      (headerH - dh) / 2 + 6,
      dw,
      dh
    );
  } else {
    ctx.fillStyle = BRAND.navyDark;
    ctx.font = `800 ${isVertical ? 38 : 32}px Outfit, Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Institute APEX', logoX, headerH / 2 + 6);
  }

  // Top-right Slanted Navy Ribbon (flush to right edge)
  if (rightTag) {
    ctx.font = `800 ${isVertical ? 28 : 26}px "Plus Jakarta Sans", Inter, sans-serif`;
    const ribbonW = Math.min(isVertical ? 420 : 420, Math.max(250, ctx.measureText(rightTag).width + 90));
    const ribbonH = isVertical ? 66 : 58;
    const ribbonY = isVertical ? 40 : 28;
    drawSlantedRibbon(ctx, W - ribbonW, ribbonY, ribbonW, ribbonH, 24, BRAND.navy, true);
    ctx.fillStyle = BRAND.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rightTag, W - ribbonW / 2 + 8, ribbonY + ribbonH / 2 + 1);
  }

  // Bottom Dark Navy Footer Bar with crisp icons + vertical dividers
  const footerH = isVertical ? 116 : 74;
  const footerY = H - footerH;
  ctx.fillStyle = BRAND.navy;
  ctx.fillRect(0, footerY, W, footerH);

  ctx.fillStyle = BRAND.white;
  ctx.textBaseline = 'middle';

  if (isVertical) {
    ctx.font = '600 26px Inter, sans-serif';
    ctx.textAlign = 'center';
    drawFooterIcons(ctx, 'pin', 125, footerY + 38, 24, '#ffffff');
    ctx.fillText('#1257, Urban Estate, Near HUDA Ground, Jind', W / 2 + 16, footerY + 38);

    ctx.font = '700 25px Inter, sans-serif';
    drawFooterIcons(ctx, 'phone', 200, footerY + 80, 22, '#93c5fd');
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('Call: 99920-17067   |', 370, footerY + 80);
    drawFooterIcons(ctx, 'globe', 575, footerY + 80, 22, '#93c5fd');
    ctx.fillText('instituteapex.in', 715, footerY + 80);
  } else {
    const cy = footerY + footerH / 2;
    ctx.font = '600 23px Inter, sans-serif';
    ctx.textAlign = 'left';

    const t1 = '#1257, Urban Estate, Near HUDA Ground, Jind';
    const t2 = 'Call: 99920-17067';
    const t3 = 'instituteapex.in';
    const w1 = ctx.measureText(t1).width;
    const w2 = ctx.measureText(t2).width;
    const w3 = ctx.measureText(t3).width;
    const totalW = (34 + w1) + 76 + (32 + w2) + 76 + (32 + w3);
    let sx = (W - totalW) / 2;

    drawFooterIcons(ctx, 'pin', sx + 12, cy, 24, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t1, sx + 34, cy);
    sx += 34 + w1 + 38;

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(sx, cy - 15, 2, 30);
    sx += 38;

    drawFooterIcons(ctx, 'phone', sx + 12, cy, 22, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t2, sx + 32, cy);
    sx += 32 + w2 + 38;

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(sx, cy - 15, 2, 30);
    sx += 38;

    drawFooterIcons(ctx, 'globe', sx + 12, cy, 22, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.fillText(t3, sx + 32, cy);
  }

  return { headerH: headerH + 6, footerY };
}

function drawSlideToCanvas(ctx, slide, W, H, logoImg, studentImg, zoomFactor = 1) {
  const isVertical = H > W;

  if (slide.type === 'intro' || slide.type === 'outro') {
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#07172b');
    bgGrad.addColorStop(0.55, '#003057');
    bgGrad.addColorStop(1, '#0b223d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = 'rgba(2, 132, 199, 0.20)';
    ctx.beginPath();
    ctx.arc(W * 0.88, H * 0.24, W * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(216, 27, 96, 0.14)';
    ctx.beginPath();
    ctx.arc(W * 0.12, H * 0.78, W * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const { headerH, footerY } = drawHeaderAndFooter(
      ctx, W, H, logoImg,
      slide.type === 'intro' ? '16+ YEARS • JIND' : 'ADMISSIONS OPEN',
      true
    );

    const midY = (headerH + footerY) / 2;
    const sidePad = isVertical ? 84 : 130;
    const maxW = W - sidePad * 2;
    const cx = W / 2;

    if (slide.type === 'intro') {
      const kicker = 'PROVEN SELECTIONS FROM JIND';
      ctx.font = `800 ${isVertical ? 26 : 22}px "Plus Jakarta Sans", Inter, sans-serif`;
      const kw = ctx.measureText(kicker).width + 64;
      const kh = isVertical ? 54 : 46;
      drawSlantedRibbon(ctx, cx - kw / 2, midY - (isVertical ? 380 : 205), kw, kh, 18, '#0284c7', false);
      ctx.fillStyle = BRAND.white;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(kicker, cx, midY - (isVertical ? 380 : 205) + kh / 2 + 1);

      ctx.fillStyle = BRAND.white;
      ctx.font = `800 ${isVertical ? 86 : 68}px Outfit, Inter, sans-serif`;
      const hLines = wrapTextLines(ctx, slide.title, maxW);
      const lineH = isVertical ? 104 : 82;
      const hStartY = midY - (isVertical ? 235 : 115);
      hLines.slice(0, 3).forEach((ln, idx) => ctx.fillText(ln, cx, hStartY + idx * lineH));

      const ruleY = hStartY + Math.min(3, hLines.length) * lineH + (isVertical ? 24 : 16);
      ctx.fillStyle = BRAND.gold;
      drawRoundedRect(ctx, cx - 70, ruleY, 140, 6, 3);
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = `600 ${isVertical ? 38 : 30}px Inter, sans-serif`;
      const sLines = wrapTextLines(ctx, slide.subtitle, maxW - 40);
      sLines.slice(0, 2).forEach((ln, idx) => {
        ctx.fillText(ln, cx, ruleY + (isVertical ? 58 : 42) + idx * (isVertical ? 50 : 40));
      });

      const stats = ['NEET (UG)', 'IIT-JEE', '9th–12th CBSE & ICSE'];
      const pillGap = isVertical ? 18 : 24;
      const pillH = isVertical ? 64 : 52;
      const pillY = footerY - (isVertical ? 170 : 110);
      ctx.font = `700 ${isVertical ? 26 : 22}px "Plus Jakarta Sans", Inter, sans-serif`;
      const pillWidths = stats.map((t) => ctx.measureText(t).width + (isVertical ? 44 : 52));
      const totalPillW = pillWidths.reduce((a, b) => a + b, 0) + pillGap * (stats.length - 1);
      let px = cx - totalPillW / 2;
      stats.forEach((st, i) => {
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        drawRoundedRect(ctx, px, pillY, pillWidths[i], pillH, pillH / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = BRAND.white;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st, px + pillWidths[i] / 2, pillY + pillH / 2 + 1);
        px += pillWidths[i] + pillGap;
      });
    } else {
      ctx.fillStyle = BRAND.white;
      ctx.font = `800 ${isVertical ? 76 : 62}px Outfit, Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const hLines = wrapTextLines(ctx, slide.title, maxW);
      const lineH = isVertical ? 94 : 76;
      const hStartY = midY - (isVertical ? 240 : 135);
      hLines.slice(0, 3).forEach((ln, idx) => ctx.fillText(ln, cx, hStartY + idx * lineH));

      const subY = hStartY + Math.min(3, hLines.length) * lineH + 22;
      ctx.fillStyle = '#93c5fd';
      ctx.font = `600 ${isVertical ? 36 : 28}px Inter, sans-serif`;
      const sLines = wrapTextLines(ctx, slide.subtitle, maxW);
      sLines.slice(0, 2).forEach((ln, idx) => ctx.fillText(ln, cx, subY + idx * 46));

      const boxW = isVertical ? maxW : 920;
      const boxH = isVertical ? 260 : 165;
      const boxX = cx - boxW / 2;
      const boxY = subY + Math.min(2, sLines.length) * 46 + (isVertical ? 54 : 32);
      ctx.fillStyle = BRAND.white;
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
      ctx.fill();

      ctx.fillStyle = BRAND.navyDark;
      ctx.font = `800 ${isVertical ? 40 : 34}px Outfit, Inter, sans-serif`;
      ctx.fillText('Call: 99920-17067', cx, boxY + (isVertical ? 72 : 50));
      ctx.fillStyle = BRAND.blue;
      ctx.font = `700 ${isVertical ? 30 : 25}px Inter, sans-serif`;
      ctx.fillText('#1257, Urban Estate, Near HUDA Ground, Jind', cx, boxY + (isVertical ? 142 : 96));
      ctx.fillStyle = BRAND.magenta;
      ctx.font = `800 ${isVertical ? 28 : 23}px "Plus Jakarta Sans", Inter, sans-serif`;
      ctx.fillText('instituteapex.in', cx, boxY + (isVertical ? 204 : 136));
    }
    return;
  }

  // STUDENT SLIDE — Exact Reference Graphic Design (Wave BG + White Framed Portrait + Slanted Light-Blue Tag + Dark Navy College Pill)
  drawBlueWaveCanvas(ctx, W, H);
  const { headerH, footerY } = drawHeaderAndFooter(
    ctx, W, H, logoImg, slide.examBadge || 'APEX SELECTION', false
  );

  // Determine non-duplicate ribbon text & college pill text
  const ribbonTag = (slide.headline && slide.headline !== slide.subline && !slide.subline)
    ? (slide.examBadge || 'APEX SELECTION')
    : (slide.headline || slide.examBadge || 'APEX SELECTION');
  const collegePillText = slide.subline || slide.headline || 'Institute APEX Jind';

  if (isVertical) {
    // 9:16 Vertical Layout matching exact reference aesthetic
    const pW = 680;
    const pH = 880;
    const pX = (W - pW) / 2;
    const pY = headerH + 34;

    ctx.save();
    ctx.shadowColor = 'rgba(15, 41, 66, 0.18)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, pX, pY, pW, pH, 30);
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, pX, pY, pW, pH, 30);
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pX, pY, pW, pH);
    if (studentImg && studentImg.naturalWidth) {
      const sc = Math.min(pW / studentImg.naturalWidth, pH / studentImg.naturalHeight) * zoomFactor;
      const dw = studentImg.naturalWidth * sc;
      const dh = studentImg.naturalHeight * sc;
      ctx.drawImage(studentImg, pX + (pW - dw) / 2, pY + (pH - dh) / 2, dw, dh);
    }
    ctx.restore();

    // Crisp white outer border around portrait
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    drawRoundedRect(ctx, pX, pY, pW, pH, 30);
    ctx.stroke();

    // Typography block below portrait
    const infoTop = pY + pH + 46;
    const infoMid = (infoTop + footerY - 28) / 2;
    const cx = W / 2;

    ctx.font = '800 76px Outfit, Inter, sans-serif';
    const nLines = wrapTextLines(ctx, slide.name, W - 120).slice(0, 2);
    const totalH = nLines.length * 86 + 24 + 66 + 34 + 86;
    let curY = Math.max(infoTop, infoMid - totalH / 2);

    ctx.fillStyle = '#081c34';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    nLines.forEach((ln, i) => ctx.fillText(ln, cx, curY + i * 86));
    curY += nLines.length * 86 + 20;

    // Slanted light-blue parallelogram tag (auto-wraps cleanly so it never clips)
    ctx.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
    const maxRTextW = W - 220;
    const rLines = wrapTextLines(ctx, ribbonTag, maxRTextW).slice(0, 2);
    const maxRLineW = Math.max(...rLines.map((l) => ctx.measureText(l).width), 220);
    const rW = Math.min(W - 120, maxRLineW + 96);
    const rH = rLines.length === 1 ? 64 : rLines.length * 42 + 24;
    drawSlantedRibbon(ctx, cx - rW / 2, curY, rW, rH, 20, '#bae6fd', false);
    ctx.fillStyle = '#003057';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rLines.forEach((ln, idx) => {
      const ly = curY + rH / 2 + (idx - (rLines.length - 1) / 2) * 40;
      ctx.fillText(ln, cx, ly);
    });
    curY += rH + 30;

    // Dark navy pill with building icon + divider + text (auto-shrinks if long)
    let pillFontPx = 32;
    ctx.font = `700 ${pillFontPx}px Inter, sans-serif`;
    const maxPillTextW = W - 260;
    while (pillFontPx > 22 && ctx.measureText(collegePillText).width > maxPillTextW) {
      pillFontPx -= 2;
      ctx.font = `700 ${pillFontPx}px Inter, sans-serif`;
    }
    const pillTextW = Math.min(maxPillTextW, ctx.measureText(collegePillText).width);
    const pillW = Math.min(W - 96, pillTextW + 148);
    const pillH = 82;
    const pillX = cx - pillW / 2;
    ctx.fillStyle = '#003057';
    drawRoundedRect(ctx, pillX, curY, pillW, pillH, 41);
    ctx.fill();

    drawFooterIcons(ctx, 'college', pillX + 46, curY + pillH / 2, 34, '#ffffff');
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(pillX + 78, curY + 20, 2, pillH - 40);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(collegePillText, pillX + 98, curY + pillH / 2 + 1, maxPillTextW);
  } else {
    // 16:9 Widescreen Layout — Exact Match to Reference Image
    const pX = 185;
    const pY = headerH + 36;
    const pW = 610;
    const pH = footerY - pY - 46;

    ctx.save();
    ctx.shadowColor = 'rgba(15, 41, 66, 0.18)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, pX, pY, pW, pH, 28);
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, pX, pY, pW, pH, 28);
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pX, pY, pW, pH);
    if (studentImg && studentImg.naturalWidth) {
      const sc = Math.min(pW / studentImg.naturalWidth, pH / studentImg.naturalHeight) * zoomFactor;
      const dw = studentImg.naturalWidth * sc;
      const dh = studentImg.naturalHeight * sc;
      ctx.drawImage(studentImg, pX + (pW - dw) / 2, pY + (pH - dh) / 2, dw, dh);
    }
    ctx.restore();

    // Crisp white border around portrait
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    drawRoundedRect(ctx, pX, pY, pW, pH, 28);
    ctx.stroke();

    // Right Typography Block
    const blockX = pX + pW + 90;
    const maxInfoW = W - 76 - blockX;
    const centerY = (pY + pY + pH) / 2 - 10;

    ctx.font = '800 90px Outfit, Inter, sans-serif';
    const nLines = wrapTextLines(ctx, slide.name, maxInfoW).slice(0, 2);

    ctx.font = '800 34px "Plus Jakarta Sans", Inter, sans-serif';
    const rLines = wrapTextLines(ctx, ribbonTag, maxInfoW - 92).slice(0, 2);
    const rH = rLines.length === 1 ? 66 : rLines.length * 44 + 26;

    const totalBlockH = nLines.length * 98 + 22 + rH + 36 + 86;
    let curY = centerY - totalBlockH / 2;

    // Vertical blue accent bar spanning Name + Slanted Ribbon
    const barH = nLines.length * 98 + 22 + rH;
    ctx.fillStyle = '#0284c7';
    drawRoundedRect(ctx, blockX - 36, curY + 8, 5, barH - 12, 2.5);
    ctx.fill();

    // Oversized Student Name
    ctx.fillStyle = '#081c34';
    ctx.font = '800 90px Outfit, Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    nLines.forEach((ln, i) => ctx.fillText(ln, blockX, curY + i * 98));
    curY += nLines.length * 98 + 22;

    // Slanted light-blue parallelogram tag (centered inside rW, wraps cleanly!)
    ctx.font = '800 34px "Plus Jakarta Sans", Inter, sans-serif';
    const maxRLineW = Math.max(...rLines.map((l) => ctx.measureText(l).width), 220);
    const rW = Math.min(maxInfoW, maxRLineW + 96);
    drawSlantedRibbon(ctx, blockX, curY, rW, rH, 22, '#bae6fd', false);
    ctx.fillStyle = '#003057';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rLines.forEach((ln, idx) => {
      const ly = curY + rH / 2 + (idx - (rLines.length - 1) / 2) * 42;
      ctx.fillText(ln, blockX + rW / 2, ly);
    });
    curY += rH + 36;

    // Dark navy pill with college building icon + vertical divider + text (auto-shrinks if long)
    let pillFontPx = 34;
    ctx.font = `700 ${pillFontPx}px Inter, sans-serif`;
    const maxPillTextW = maxInfoW - 150;
    while (pillFontPx > 22 && ctx.measureText(collegePillText).width > maxPillTextW) {
      pillFontPx -= 2;
      ctx.font = `700 ${pillFontPx}px Inter, sans-serif`;
    }
    const pillTextW = Math.min(maxPillTextW, ctx.measureText(collegePillText).width);
    const pillW = Math.min(maxInfoW, pillTextW + 150);
    const pillH = 86;
    ctx.fillStyle = '#003057';
    drawRoundedRect(ctx, blockX, curY, pillW, pillH, 43);
    ctx.fill();

    drawFooterIcons(ctx, 'college', blockX + 48, curY + pillH / 2, 36, '#ffffff');
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(blockX + 82, curY + 22, 2, pillH - 44);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(collegePillText, blockX + 104, curY + pillH / 2 + 1, maxPillTextW);
  }
}

export default function ApexStudio() {
  const [results, setResults] = useState(() => dbService.getResults() || []);
  const [alumni, setAlumni] = useState(() => dbService.getAlumni() || []);
  const [filter, setFilter] = useState('all'); // all | results | alumni | neet | iit
  const [aspectRatio, setAspectRatio] = useState('9:16'); // 9:16 | 16:9
  const [selectedIds, setSelectedIds] = useState([]);
  const [includeIntro, setIncludeIntro] = useState(true);
  const [introTitle, setIntroTitle] = useState('Jind ke Asli Doctors & IITians');
  const [introSubtitle, setIntroSubtitle] = useState('16+ Years of Proven Ranks at Institute APEX, Jind');
  const [includeOutro, setIncludeOutro] = useState(true);
  const [outroTitle, setOutroTitle] = useState('Admissions Open • New Batches');
  const [outroSubtitle, setOutroSubtitle] = useState('NEET • IIT-JEE • Class 9th–12th (CBSE & ICSE)');
  const [secondsPerSlide, setSecondsPerSlide] = useState(2.0);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [audioFile, setAudioFile] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoop, setIsLoop] = useState(true);
  const [showControls, setShowControls] = useState(true);

  const previewCanvasRef = useRef(null);
  const fullscreenContainerRef = useRef(null);
  const fullscreenCanvasRef = useRef(null);
  const touchStartXRef = useRef(null);
  const hideTimerRef = useRef(null);
  const logoImgRef = useRef(null);
  const imgCacheRef = useRef(new Map());

  useEffect(() => {
    const refresh = () => {
      setResults(dbService.getResults() || []);
      setAlumni(dbService.getAlumni() || []);
    };
    const unsub = dbService.subscribe(refresh);
    dbService.init().then(refresh);
    loadImage('/logo_full.webp').then((img) => {
      logoImgRef.current = img;
    });
    return () => unsub();
  }, []);

  // Build unified normalized student list
  const allStudents = useMemo(() => {
    const resItems = (results || []).map((r) => ({
      uid: `res_${r.id}`,
      source: 'result',
      name: (r.studentName || '').trim(),
      examBadge: `${r.examType || 'NEET'} ${r.year || ''}`.trim().toUpperCase(),
      headline: (r.achievement || '').trim(),
      subline: (r.location || '').trim(),
      photo: r.photo || '',
      isNeet: /neet|mbbs|aiims|medical|pgims/i.test(`${r.examType} ${r.achievement}`),
      isIit: /iit|jee|nit|iiser|b\.tech/i.test(`${r.examType} ${r.achievement}`)
    }));

    const almItems = (alumni || []).map((a) => ({
      uid: `alm_${a.id}`,
      source: 'alumni',
      name: (a.name || '').trim(),
      examBadge: 'APEX ALUMNI • JIND',
      headline: [a.currentRole, a.college].filter(Boolean).join(' • '),
      subline: a.batch ? `Batch ${a.batch}` : 'Institute APEX Jind',
      photo: a.photo || '',
      isNeet: /dr\.|mbbs|m\.d\.|m\.s\.|medical|aiims|pgims|mamc|vmc/i.test(`${a.name} ${a.currentRole} ${a.college}`),
      isIit: /iit|nit|iiser|b\.tech|jee/i.test(`${a.currentRole} ${a.college}`)
    }));

    return [...resItems, ...almItems].filter((item) => item.name);
  }, [results, alumni]);

  // Select first 8 students on initial load
  useEffect(() => {
    if (selectedIds.length === 0 && allStudents.length > 0) {
      setSelectedIds(allStudents.slice(0, 8).map((s) => s.uid));
    }
  }, [allStudents, selectedIds.length]);

  const filteredStudents = useMemo(() => {
    return allStudents.filter((s) => {
      if (filter === 'results') return s.source === 'result';
      if (filter === 'alumni') return s.source === 'alumni';
      if (filter === 'neet') return s.isNeet;
      if (filter === 'iit') return s.isIit;
      return true;
    });
  }, [allStudents, filter]);

  const slides = useMemo(() => {
    const list = [];
    if (includeIntro) {
      list.push({ type: 'intro', uid: '__intro__', title: introTitle, subtitle: introSubtitle });
    }
    selectedIds.forEach((uid) => {
      const found = allStudents.find((s) => s.uid === uid);
      if (found) list.push({ type: 'student', ...found });
    });
    if (includeOutro) {
      list.push({ type: 'outro', uid: '__outro__', title: outroTitle, subtitle: outroSubtitle });
    }
    return list;
  }, [includeIntro, introTitle, introSubtitle, includeOutro, outroTitle, outroSubtitle, selectedIds, allStudents]);

  useEffect(() => {
    if (activeSlideIdx >= slides.length) {
      setActiveSlideIdx(Math.max(0, slides.length - 1));
    }
  }, [slides.length, activeSlideIdx]);

  const getCachedImage = async (src) => {
    if (!src) return null;
    if (imgCacheRef.current.has(src)) return imgCacheRef.current.get(src);
    const img = await loadImage(src);
    if (img) imgCacheRef.current.set(src, img);
    return img;
  };

  // Render active slide preview (and fullscreen canvas when active)
  useEffect(() => {
    let cancelled = false;
    const renderPreview = async () => {
      const targets = [previewCanvasRef.current, isFullscreen ? fullscreenCanvasRef.current : null].filter(Boolean);
      if (targets.length === 0) return;
      const slide = slides[activeSlideIdx];
      const W = aspectRatio === '9:16' ? 1080 : 1920;
      const H = aspectRatio === '9:16' ? 1920 : 1080;

      const [logoImg, studentImg] = slide
        ? await Promise.all([
            logoImgRef.current ? Promise.resolve(logoImgRef.current) : loadImage('/logo_full.webp'),
            slide.photo ? getCachedImage(slide.photo) : Promise.resolve(null)
          ])
        : [null, null];

      if (cancelled) return;
      if (logoImg) logoImgRef.current = logoImg;

      targets.forEach((canvas) => {
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!slide) {
          ctx.fillStyle = BRAND.bgSoft;
          ctx.fillRect(0, 0, W, H);
          return;
        }
        drawSlideToCanvas(ctx, slide, W, H, logoImg, studentImg, 1);
      });
    };
    renderPreview();
    return () => { cancelled = true; };
  }, [slides, activeSlideIdx, aspectRatio, isFullscreen]);

  // Fullscreen auto-play timer
  useEffect(() => {
    if (!isFullscreen || !isPlaying || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => {
        if (prev >= slides.length - 1) {
          return isLoop ? 0 : prev;
        }
        return prev + 1;
      });
    }, Math.max(800, Math.round(secondsPerSlide * 1000)));
    return () => clearInterval(timer);
  }, [isFullscreen, isPlaying, isLoop, secondsPerSlide, slides.length]);

  // Sync native browser fullscreen + keyboard shortcuts
  useEffect(() => {
    if (!isFullscreen) return undefined;

    const el = fullscreenContainerRef.current;
    if (el) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (req) {
        Promise.resolve(req.call(el)).catch(() => {});
      }
    }

    const wakeControls = () => {
      setShowControls(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => setShowControls(false), 2600);
    };
    wakeControls();

    const onKeyDown = (e) => {
      wakeControls();
      if (e.key === 'ArrowRight') {
        setActiveSlideIdx((i) => (i >= slides.length - 1 ? (isLoop ? 0 : i) : i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlideIdx((i) => (i <= 0 ? (isLoop ? slides.length - 1 : 0) : i - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };

    const onFsChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fsEl) {
        // Keep overlay open only if browser didn't support native fullscreen; if it exited native fullscreen, close overlay
        // Wait: on initial mount before requestFullscreen resolves, fsEl is null, so only close if we saw it enter first
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isFullscreen, slides.length, isLoop]);

  const openFullscreen = (autoPlay = true) => {
    if (slides.length === 0) return;
    setIsPlaying(autoPlay);
    setShowControls(true);
    setIsFullscreen(true);
  };

  const closeFullscreen = () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) Promise.resolve(exit.call(document)).catch(() => {});
    }
    setIsFullscreen(false);
  };

  const toggleStudent = (uid) => {
    setSelectedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const moveSelected = (uid, dir) => {
    setSelectedIds((prev) => {
      const idx = prev.indexOf(uid);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const handleDownloadCurrentPng = async () => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !slides[activeSlideIdx]) return;
    const link = document.createElement('a');
    const name = (slides[activeSlideIdx].name || slides[activeSlideIdx].type).replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    link.download = `apex_slide_${activeSlideIdx + 1}_${name}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleExportPptx = async () => {
    if (slides.length === 0) return;
    setIsExporting(true);
    setStatusMsg('Generating editable PowerPoint (.pptx)...');
    try {
      const pptx = new PptxGenJS();
      const isVertical = aspectRatio === '9:16';
      if (isVertical) {
        pptx.defineLayout({ name: 'APEX_9_16', width: 5.625, height: 10 });
        pptx.layout = 'APEX_9_16';
      } else {
        pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625
      }
      const SW = isVertical ? 5.625 : 10;
      const SH = isVertical ? 10 : 5.625;

      const logoImg = logoImgRef.current || await loadImage('/logo_full.webp');
      const logoPng = imageToPngDataUrl(logoImg, 800);

      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        const slide = pptx.addSlide();
        const isCover = s.type === 'intro' || s.type === 'outro';
        slide.background = { color: isCover ? '003057' : 'F2F8FF' };

        const headerH = isVertical ? 0.78 : 0.62;
        const lpW = isVertical ? 2.15 : 2.1;
        const lpH = isVertical ? 0.48 : 0.44;
        const lpX = isVertical ? 0.25 : 0.28;
        const lpY = isVertical ? 0.16 : 0.14;
        if (isCover) {
          slide.addShape(pptx.ShapeType.roundRect, { x: lpX, y: lpY, w: lpW + 0.14, h: lpH + 0.08, fill: { color: 'FFFFFF' }, rectRadius: 0.08, line: { color: 'FFFFFF' } });
        }
        if (logoPng) {
          slide.addImage({
            data: logoPng,
            x: isCover ? lpX + 0.07 : lpX,
            y: isCover ? lpY + 0.04 : lpY,
            w: lpW,
            h: lpH,
            sizing: { type: 'contain', w: lpW, h: lpH }
          });
        }

        // Top-right slanted navy ribbon
        const badgeText = s.type === 'intro' ? '16+ YEARS • JIND' : s.type === 'outro' ? 'ADMISSIONS OPEN' : (s.examBadge || 'APEX SELECTION');
        const ribW = isVertical ? 2.15 : 2.15;
        const ribH = isVertical ? 0.36 : 0.34;
        slide.addShape(pptx.ShapeType.parallelogram, {
          x: SW - ribW + 0.06,
          y: isVertical ? 0.22 : 0.16,
          w: ribW,
          h: ribH,
          fill: { color: '003057' },
          line: { color: '003057' }
        });
        slide.addText(badgeText, {
          x: SW - ribW + 0.1,
          y: isVertical ? 0.22 : 0.16,
          w: ribW - 0.16,
          h: ribH,
          fontSize: 11,
          bold: true,
          color: 'FFFFFF',
          align: 'center',
          valign: 'middle'
        });

        // Bottom Footer
        const footerH = isVertical ? 0.58 : 0.42;
        const footerY = SH - footerH;
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: footerY, w: SW, h: footerH, fill: { color: '003057' }, line: { color: '003057' } });
        slide.addText(
          isVertical
            ? '#1257, Urban Estate, Near HUDA Ground, Jind\nCall: 99920-17067  |  instituteapex.in'
            : '#1257, Urban Estate, Near HUDA Ground, Jind   |   Call: 99920-17067   |   instituteapex.in',
          {
            x: 0.2, y: footerY, w: SW - 0.4, h: footerH,
            fontSize: 10, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
          }
        );

        if (isCover) {
          slide.addText(s.title, {
            x: 0.45,
            y: headerH + (isVertical ? 2.1 : 1.05),
            w: SW - 0.9,
            h: isVertical ? 1.8 : 1.25,
            fontSize: isVertical ? 32 : 34,
            bold: true,
            color: 'FFFFFF',
            align: 'center',
            valign: 'middle'
          });
          slide.addShape(pptx.ShapeType.roundRect, {
            x: SW / 2 - 0.5,
            y: headerH + (isVertical ? 4.05 : 2.4),
            w: 1.0,
            h: 0.05,
            fill: { color: 'F59E0B' },
            line: { color: 'F59E0B' }
          });
          slide.addText(s.subtitle, {
            x: 0.5,
            y: headerH + (isVertical ? 4.3 : 2.65),
            w: SW - 1.0,
            h: isVertical ? 1.1 : 0.9,
            fontSize: isVertical ? 16 : 18,
            bold: true,
            color: '93C5FD',
            align: 'center',
            valign: 'top'
          });
          if (s.type === 'outro') {
            slide.addShape(pptx.ShapeType.roundRect, {
              x: 0.55,
              y: footerY - (isVertical ? 1.9 : 1.25),
              w: SW - 1.1,
              h: isVertical ? 1.35 : 0.9,
              fill: { color: 'FFFFFF' },
              line: { color: 'FFFFFF' },
              rectRadius: 0.12
            });
            slide.addText('Call: 99920-17067  •  instituteapex.in', {
              x: 0.65,
              y: footerY - (isVertical ? 1.8 : 1.2),
              w: SW - 1.3,
              h: isVertical ? 1.15 : 0.8,
              fontSize: 16,
              bold: true,
              color: '081C34',
              align: 'center',
              valign: 'middle'
            });
          }
        } else {
          const stImg = s.photo ? await getCachedImage(s.photo) : null;
          const stPng = imageToPngDataUrl(stImg, 1000);
          const ribbonTag = (s.headline && s.headline !== s.subline && !s.subline)
            ? (s.examBadge || 'APEX SELECTION')
            : (s.headline || s.examBadge || 'APEX SELECTION');
          const collegePillText = s.subline || s.headline || 'Institute APEX Jind';

          if (isVertical) {
            const pW = 3.55;
            const pH = 4.6;
            const pX = (SW - pW) / 2;
            const pY = headerH + 0.22;
            slide.addShape(pptx.ShapeType.roundRect, {
              x: pX, y: pY, w: pW, h: pH,
              fill: { color: 'F8FAFC' }, line: { color: 'FFFFFF', width: 4 }, rectRadius: 0.15
            });
            if (stPng) {
              slide.addImage({ data: stPng, x: pX + 0.06, y: pY + 0.06, w: pW - 0.12, h: pH - 0.12, sizing: { type: 'contain', w: pW - 0.12, h: pH - 0.12 } });
            }
            slide.addText(s.name, {
              x: 0.4, y: pY + pH + 0.28, w: SW - 0.8, h: 0.62,
              fontSize: 28, bold: true, color: '081C34', align: 'center', valign: 'middle'
            });
            slide.addShape(pptx.ShapeType.parallelogram, {
              x: SW / 2 - 1.3, y: pY + pH + 1.0, w: 2.6, h: 0.4,
              fill: { color: 'BAE6FD' }, line: { color: 'BAE6FD' }
            });
            slide.addText(ribbonTag, {
              x: SW / 2 - 1.3, y: pY + pH + 1.0, w: 2.6, h: 0.4,
              fontSize: 14, bold: true, color: '003057', align: 'center', valign: 'middle'
            });
            slide.addShape(pptx.ShapeType.roundRect, {
              x: 0.7, y: pY + pH + 1.62, w: SW - 1.4, h: 0.5,
              fill: { color: '003057' }, line: { color: '003057' }, rectRadius: 0.25
            });
            slide.addText(collegePillText, {
              x: 0.7, y: pY + pH + 1.62, w: SW - 1.4, h: 0.5,
              fontSize: 14, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
            });
          } else {
            const pX = 0.96;
            const pY = headerH + 0.24;
            const pW = 3.18;
            const pH = footerY - pY - 0.28;
            slide.addShape(pptx.ShapeType.roundRect, {
              x: pX, y: pY, w: pW, h: pH,
              fill: { color: 'F8FAFC' }, line: { color: 'FFFFFF', width: 4 }, rectRadius: 0.14
            });
            if (stPng) {
              slide.addImage({ data: stPng, x: pX + 0.06, y: pY + 0.06, w: pW - 0.12, h: pH - 0.12, sizing: { type: 'contain', w: pW - 0.12, h: pH - 0.12 } });
            }
            const tX = pX + pW + 0.55;
            const tW = SW - 0.55 - tX;
            slide.addShape(pptx.ShapeType.rect, {
              x: tX - 0.2, y: 1.75, w: 0.04, h: 1.35,
              fill: { color: '0284C7' }, line: { color: '0284C7' }
            });
            slide.addText(s.name, {
              x: tX, y: 1.68, w: tW, h: 0.85,
              fontSize: 36, bold: true, color: '081C34', valign: 'middle'
            });
            slide.addShape(pptx.ShapeType.parallelogram, {
              x: tX, y: 2.62, w: Math.min(tW, 2.7), h: 0.4,
              fill: { color: 'BAE6FD' }, line: { color: 'BAE6FD' }
            });
            slide.addText(ribbonTag, {
              x: tX, y: 2.62, w: Math.min(tW, 2.7), h: 0.4,
              fontSize: 15, bold: true, color: '003057', align: 'center', valign: 'middle'
            });
            slide.addShape(pptx.ShapeType.roundRect, {
              x: tX, y: 3.25, w: Math.min(tW, 4.1), h: 0.52,
              fill: { color: '003057' }, line: { color: '003057' }, rectRadius: 0.26
            });
            slide.addText(collegePillText, {
              x: tX + 0.18, y: 3.25, w: Math.min(tW, 4.1) - 0.36, h: 0.52,
              fontSize: 15, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
            });
          }
        }
      }

      const fileName = `Institute_APEX_${aspectRatio.replace(':', 'x')}_Presentation.pptx`;
      await pptx.writeFile({ fileName });
      setStatusMsg(`Downloaded ${fileName} (${slides.length} slides)`);
    } catch (err) {
      console.error(err);
      setStatusMsg(`PPTX export error: ${err?.message || 'Failed'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportVideo = async () => {
    if (slides.length === 0) return;
    if (typeof MediaRecorder === 'undefined') {
      setStatusMsg('Video recording is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    setIsExporting(true);
    setStatusMsg('Preparing slides & rendering video...');

    let audioCtx = null;
    let audioEl = null;

    try {
      const W = aspectRatio === '9:16' ? 1080 : 1920;
      const H = aspectRatio === '9:16' ? 1920 : 1080;
      const offCanvas = document.createElement('canvas');
      offCanvas.width = W;
      offCanvas.height = H;
      const ctx = offCanvas.getContext('2d');

      const logoImg = logoImgRef.current || await loadImage('/logo_full.webp');
      const slideImgs = await Promise.all(
        slides.map((s) => (s.photo ? getCachedImage(s.photo) : Promise.resolve(null)))
      );

      const stream = offCanvas.captureStream(30);

      // Optional audio track
      if (audioFile) {
        try {
          audioEl = new Audio(URL.createObjectURL(audioFile));
          audioEl.crossOrigin = 'anonymous';
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const srcNode = audioCtx.createMediaElementSource(audioEl);
          const destNode = audioCtx.createMediaStreamDestination();
          srcNode.connect(destNode);
          srcNode.connect(audioCtx.destination);
          destNode.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
          await audioEl.play();
        } catch (audioErr) {
          console.warn('Audio mix skipped:', audioErr);
        }
      }

      const mimeOptions = [
        'video/mp4;codecs=avc1',
        'video/mp4',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const mimeType = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 6000000 } : { videoBitsPerSecond: 6000000 });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const donePromise = new Promise((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start(100);
      const slideDurationMs = Math.max(800, Math.round(secondsPerSlide * 1000));
      const totalMs = slides.length * slideDurationMs;
      const startTime = performance.now();

      await new Promise((resolve) => {
        const tick = () => {
          const elapsed = performance.now() - startTime;
          if (elapsed >= totalMs) {
            resolve();
            return;
          }
          const idx = Math.min(slides.length - 1, Math.floor(elapsed / slideDurationMs));
          const progressInSlide = (elapsed % slideDurationMs) / slideDurationMs;
          const zoom = 1 + 0.04 * progressInSlide;

          drawSlideToCanvas(ctx, slides[idx], W, H, logoImg, slideImgs[idx], zoom);

          // Subtle cross-fade in first 180ms of each slide
          if (progressInSlide < 0.12 && idx > 0) {
            ctx.save();
            ctx.globalAlpha = 1 - progressInSlide / 0.12;
            drawSlideToCanvas(ctx, slides[idx - 1], W, H, logoImg, slideImgs[idx - 1], 1.04);
            ctx.restore();
          }

          setStatusMsg(`Recording slide ${idx + 1} of ${slides.length}...`);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      recorder.stop();
      await donePromise;

      const ext = (mimeType || '').includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Institute_APEX_${aspectRatio.replace(':', 'x')}_Reel.${ext}`;
      a.click();
      setStatusMsg(`Video exported: Institute_APEX_${aspectRatio.replace(':', 'x')}_Reel.${ext}`);
    } catch (err) {
      console.error(err);
      setStatusMsg(`Video export error: ${err?.message || 'Failed'}`);
    } finally {
      if (audioEl) {
        audioEl.pause();
        URL.revokeObjectURL(audioEl.src);
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      setIsExporting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Inter, system-ui, sans-serif', color: '#0f2942' }}>
      <Helmet>
        <title>APEX Slide & Reel Studio</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
        <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      {/* Top Studio Bar */}
      <header style={{ background: '#003057', color: '#fff', padding: '14px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img src="/logo_full.webp" alt="Institute APEX" style={{ height: '38px', background: '#fff', padding: '4px 10px', borderRadius: '8px' }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '0.2px' }}>APEX Private PPT & Reel Studio</div>
            <div style={{ fontSize: '0.78rem', color: '#93c5fd' }}>Private URL • Noindex • 1 Student = 1 Slide</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => openFullscreen(true)}
            disabled={isExporting || slides.length === 0}
            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', opacity: isExporting ? 0.6 : 1 }}
          >
            ▶ Auto-Play Fullscreen
          </button>
          <button
            onClick={() => openFullscreen(false)}
            disabled={isExporting || slides.length === 0}
            style={{ background: '#0f2942', color: '#fff', border: '1px solid rgba(255,255,255,0.35)', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', opacity: isExporting ? 0.6 : 1 }}
          >
            👆 Swipe Mode
          </button>
          <button
            onClick={handleExportPptx}
            disabled={isExporting || slides.length === 0}
            style={{ background: '#f59e0b', color: '#0f2942', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', opacity: isExporting ? 0.6 : 1 }}
          >
            Download PPTX ({slides.length} Slides)
          </button>
          <button
            onClick={handleExportVideo}
            disabled={isExporting || slides.length === 0}
            style={{ background: '#25d366', color: '#0f2942', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', opacity: isExporting ? 0.6 : 1 }}
          >
            Export Video Reel
          </button>
          <button
            onClick={handleDownloadCurrentPng}
            disabled={isExporting || slides.length === 0}
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '10px 14px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
          >
            Save Slide PNG
          </button>
        </div>
      </header>

      {statusMsg && (
        <div style={{ background: '#e0f2fe', color: '#003057', padding: '10px 24px', fontSize: '0.88rem', fontWeight: 600, borderBottom: '1px solid #bae6fd' }}>
          {statusMsg}
        </div>
      )}

      {/* Main Workspace */}
      <div style={{ maxWidth: '1380px', margin: '0 auto', padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* Left: Student Picker & Slide Options */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '18px', boxShadow: '0 4px 14px rgba(15,41,66,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 800 }}>1. Format & Video Timing</h2>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
            {['9:16', '16:9'].map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: aspectRatio === ratio ? '2px solid #003057' : '1px solid #cbd5e1',
                  background: aspectRatio === ratio ? '#e0f2fe' : '#fff',
                  color: '#0f2942',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {ratio === '9:16' ? '9:16 Vertical (Reels / Shorts)' : '16:9 Widescreen (PPT / TV)'}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Seconds per Slide
              <select
                value={secondsPerSlide}
                onChange={(e) => setSecondsPerSlide(Number(e.target.value))}
                style={{ width: '100%', marginTop: '4px', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value={1.5}>1.5s (Fast Reel)</option>
                <option value={2}>2.0s (Recommended)</option>
                <option value={2.5}>2.5s (Readable)</option>
                <option value={3}>3.0s (Detailed)</option>
              </select>
            </label>
            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>
              Optional Audio / Music
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                style={{ width: '100%', marginTop: '4px', fontSize: '0.78rem' }}
              />
            </label>
          </div>

          {/* Intro & Outro */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginBottom: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={includeIntro} onChange={(e) => setIncludeIntro(e.target.checked)} />
              Include Hook Intro Slide
            </label>
            {includeIntro && (
              <div style={{ display: 'grid', gap: '6px', marginTop: '8px' }}>
                <input value={introTitle} onChange={(e) => setIntroTitle(e.target.value)} placeholder="Intro Headline" style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
                <input value={introSubtitle} onChange={(e) => setIntroSubtitle(e.target.value)} placeholder="Intro Subtitle" style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
              </div>
            )}

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.88rem', marginTop: '10px', cursor: 'pointer' }}>
              <input type="checkbox" checked={includeOutro} onChange={(e) => setIncludeOutro(e.target.checked)} />
              Include Closing CTA Slide
            </label>
            {includeOutro && (
              <div style={{ display: 'grid', gap: '6px', marginTop: '8px' }}>
                <input value={outroTitle} onChange={(e) => setOutroTitle(e.target.value)} placeholder="Outro Headline" style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
                <input value={outroSubtitle} onChange={(e) => setOutroSubtitle(e.target.value)} placeholder="Outro Subtitle" style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
              </div>
            )}
          </div>

          {/* Student Filter & Selection */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>2. Select Students ({selectedIds.length})</h2>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => setSelectedIds(filteredStudents.map((s) => s.uid))}
                  style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600 }}
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600 }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {[
                ['all', 'All'],
                ['results', 'Results'],
                ['alumni', 'Alumni'],
                ['neet', 'NEET / Medical'],
                ['iit', 'IIT-JEE / NIT']
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '999px',
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: filter === key ? '#003057' : '#e2e8f0',
                    color: filter === key ? '#fff' : '#334155'
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ maxHeight: '380px', overflowY: 'auto', display: 'grid', gap: '6px', paddingRight: '4px' }}>
              {filteredStudents.map((st) => {
                const checked = selectedIds.includes(st.uid);
                return (
                  <div
                    key={st.uid}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: checked ? '1.5px solid #0070ba' : '1px solid #e2e8f0',
                      background: checked ? '#f0f9ff' : '#fff'
                    }}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleStudent(st.uid)} style={{ cursor: 'pointer' }} />
                    {st.photo && (
                      <img src={st.photo} alt={st.name} style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'contain', background: '#f8fafc' }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => toggleStudent(st.uid)}>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{st.name}</div>
                      <div style={{ fontSize: '0.74rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{st.headline}</div>
                    </div>
                    {checked && (
                      <div style={{ display: 'flex', gap: '3px' }}>
                        <button onClick={() => moveSelected(st.uid, -1)} title="Move Up" style={{ padding: '2px 6px', fontSize: '0.72rem', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>↑</button>
                        <button onClick={() => moveSelected(st.uid, 1)} title="Move Down" style={{ padding: '2px 6px', fontSize: '0.72rem', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>↓</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Slide Preview */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '18px', boxShadow: '0 4px 14px rgba(15,41,66,0.06)', border: '1px solid #e2e8f0', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>
              Live Slide Preview ({slides.length > 0 ? activeSlideIdx + 1 : 0} / {slides.length})
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
                disabled={activeSlideIdx === 0}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}
              >
                Prev
              </button>
              <button
                onClick={() => setActiveSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                disabled={activeSlideIdx >= slides.length - 1}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}
              >
                Next
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', background: '#e2e8f0', borderRadius: '12px', padding: '16px' }}>
            <canvas
              ref={previewCanvasRef}
              style={{
                maxWidth: '100%',
                maxHeight: aspectRatio === '9:16' ? '640px' : '420px',
                width: 'auto',
                height: 'auto',
                borderRadius: '10px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
            />
          </div>

          {/* Slide Filmstrip */}
          {slides.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingTop: '12px', justifyContent: 'flex-start' }}>
              {slides.map((s, idx) => (
                <button
                  key={`${s.uid}_${idx}`}
                  onClick={() => setActiveSlideIdx(idx)}
                  style={{
                    flexShrink: 0,
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: idx === activeSlideIdx ? '2px solid #003057' : '1px solid #cbd5e1',
                    background: idx === activeSlideIdx ? '#e0f2fe' : '#f8fafc',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {idx + 1}. {s.type === 'intro' ? 'Intro' : s.type === 'outro' ? 'CTA' : s.name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Smart Board / Laptop / Phone Player */}
      {isFullscreen && (
        <div
          ref={fullscreenContainerRef}
          onMouseMove={() => {
            setShowControls(true);
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
            hideTimerRef.current = setTimeout(() => setShowControls(false), 2600);
          }}
          onPointerDown={(e) => {
            touchStartXRef.current = e.clientX;
          }}
          onPointerUp={(e) => {
            setShowControls(true);
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
            hideTimerRef.current = setTimeout(() => setShowControls(false), 2600);

            if (touchStartXRef.current !== null) {
              const diff = e.clientX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(diff) > 45) {
                if (diff < 0) {
                  setActiveSlideIdx((i) => (i >= slides.length - 1 ? (isLoop ? 0 : i) : i + 1));
                } else {
                  setActiveSlideIdx((i) => (i <= 0 ? (isLoop ? slides.length - 1 : 0) : i - 1));
                }
                return;
              }
            }
            // Tap left 20% = Prev, right 20% = Next (super handy on Smart Boards)
            const w = window.innerWidth || 1000;
            if (e.clientX > w * 0.8) {
              setActiveSlideIdx((i) => (i >= slides.length - 1 ? (isLoop ? 0 : i) : i + 1));
            } else if (e.clientX < w * 0.2) {
              setActiveSlideIdx((i) => (i <= 0 ? (isLoop ? slides.length - 1 : 0) : i - 1));
            }
          }}
          onDoubleClick={closeFullscreen}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none',
            touchAction: 'pan-y',
            cursor: 'grab'
          }}
        >
          <canvas
            ref={fullscreenCanvasRef}
            style={{
              maxWidth: '100vw',
              maxHeight: '100vh',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain'
            }}
          />

          {/* Auto-hiding Control Bar (hidden in Swipe Mode so screen stays 100% clean) */}
          {isPlaying && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                bottom: '68px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                justifyContent: 'center',
                background: 'rgba(8, 28, 52, 0.90)',
                backdropFilter: 'blur(8px)',
                padding: '10px 16px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.22)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.45)',
                opacity: showControls ? 1 : 0,
                pointerEvents: showControls ? 'auto' : 'none',
                transition: 'opacity 0.25s ease',
                maxWidth: '94vw'
              }}
            >
              <button
                onClick={() => setActiveSlideIdx((i) => (i <= 0 ? (isLoop ? slides.length - 1 : 0) : i - 1))}
                style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}
              >
                ◀ Prev
              </button>
              <button
                onClick={() => setIsPlaying((p) => !p)}
                style={{ background: '#f59e0b', color: '#081c34', border: 'none', padding: '8px 16px', borderRadius: '999px', fontWeight: 800, cursor: 'pointer' }}
              >
                ❚❚ Auto: ON
              </button>
              <button
                onClick={() => setActiveSlideIdx((i) => (i >= slides.length - 1 ? (isLoop ? 0 : i) : i + 1))}
                style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}
              >
                Next ▶
              </button>
              <button
                onClick={() => setIsLoop((l) => !l)}
                style={{ background: isLoop ? '#0284c7' : 'rgba(255,255,255,0.14)', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '999px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Loop: {isLoop ? 'ON' : 'OFF'}
              </button>
              <span style={{ color: '#cbd5e1', fontSize: '0.82rem', fontWeight: 700, padding: '0 6px' }}>
                {activeSlideIdx + 1} / {slides.length}
              </span>
              <button
                onClick={closeFullscreen}
                style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '999px', fontWeight: 700, cursor: 'pointer' }}
              >
                ✕ Exit
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
