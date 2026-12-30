import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import PptxGenJS from 'pptxgenjs';
import { dbService } from '../services/dbService';

const BRAND = {
  navy: '#003057',
  navyDark: '#0f2942',
  blue: '#0070ba',
  sky: '#0284c7',
  bgTint: '#f4f8fb',
  white: '#ffffff',
  border: '#dbe4ee',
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

function drawSlideToCanvas(ctx, slide, W, H, logoImg, studentImg, zoomFactor = 1) {
  const isVertical = H > W;

  // 1. Background
  ctx.fillStyle = BRAND.bgTint;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative top-right & bottom-left circles
  ctx.save();
  ctx.fillStyle = 'rgba(0, 112, 186, 0.06)';
  ctx.beginPath();
  ctx.arc(W * 0.92, H * 0.14, W * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * 0.08, H * 0.86, W * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Top Navy Header Bar
  const headerH = isVertical ? 170 : 120;
  const headerGrad = ctx.createLinearGradient(0, 0, W, 0);
  headerGrad.addColorStop(0, BRAND.navyDark);
  headerGrad.addColorStop(1, BRAND.navy);
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, headerH);

  // Gold accent strip below header
  ctx.fillStyle = BRAND.gold;
  ctx.fillRect(0, headerH, W, 6);

  // White logo pill on left
  const logoPillW = isVertical ? 410 : 340;
  const logoPillH = isVertical ? 96 : 78;
  const logoPillX = isVertical ? 48 : 56;
  const logoPillY = (headerH - logoPillH) / 2;
  ctx.fillStyle = BRAND.white;
  drawRoundedRect(ctx, logoPillX, logoPillY, logoPillW, logoPillH, 16);
  ctx.fill();

  if (logoImg && logoImg.naturalWidth) {
    const pad = 12;
    const availW = logoPillW - pad * 2;
    const availH = logoPillH - pad * 2;
    const sc = Math.min(availW / logoImg.naturalWidth, availH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * sc;
    const dh = logoImg.naturalHeight * sc;
    ctx.drawImage(
      logoImg,
      logoPillX + (logoPillW - dw) / 2,
      logoPillY + (logoPillH - dh) / 2,
      dw,
      dh
    );
  } else {
    ctx.fillStyle = BRAND.navyDark;
    ctx.font = `800 ${isVertical ? 36 : 30}px Outfit, Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INSTITUTE APEX', logoPillX + logoPillW / 2, logoPillY + logoPillH / 2);
  }

  // Top-right tag pill
  const tagText = slide.type === 'intro' ? '16+ YEARS • JIND' : slide.type === 'outro' ? 'ADMISSIONS OPEN' : (slide.examBadge || 'APEX SELECTION');
  ctx.font = `700 ${isVertical ? 26 : 22}px "Plus Jakarta Sans", Inter, sans-serif`;
  const tagW = Math.min(isVertical ? 460 : 420, ctx.measureText(tagText).width + 56);
  const tagH = isVertical ? 60 : 50;
  const tagX = W - (isVertical ? 48 : 56) - tagW;
  const tagY = (headerH - tagH) / 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  drawRoundedRect(ctx, tagX, tagY, tagW, tagH, tagH / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = BRAND.white;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, tagX + tagW / 2, tagY + tagH / 2 + 1);

  // 3. Bottom Footer Bar
  const footerH = isVertical ? 120 : 84;
  const footerY = H - footerH;
  ctx.fillStyle = BRAND.navyDark;
  ctx.fillRect(0, footerY, W, footerH);
  ctx.fillStyle = BRAND.white;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isVertical) {
    ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText('#1257, Urban Estate, Near HUDA Ground, Jind', W / 2, footerY + 40);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText('Call: 99920-17067   •   instituteapex.in', W / 2, footerY + 84);
  } else {
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText('#1257, Urban Estate, Near HUDA Ground, Jind   •   Call: 99920-17067   •   instituteapex.in', W / 2, footerY + footerH / 2);
  }

  // 4. Main Content Area
  const contentTop = headerH + 6 + (isVertical ? 48 : 34);
  const contentBottom = footerY - (isVertical ? 48 : 34);
  const contentH = contentBottom - contentTop;
  const sidePad = isVertical ? 64 : 88;
  const cardW = W - sidePad * 2;

  if (slide.type === 'intro' || slide.type === 'outro') {
    // Bold Brand Cover / CTA Card
    ctx.save();
    ctx.shadowColor = 'rgba(15, 41, 66, 0.14)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = BRAND.white;
    drawRoundedRect(ctx, sidePad, contentTop, cardW, contentH, 32);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = BRAND.border;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, sidePad, contentTop, cardW, contentH, 32);
    ctx.stroke();

    const cx = W / 2;
    const cy = contentTop + contentH / 2;

    // Accent pill above headline
    const pillLabel = slide.type === 'intro' ? 'INSTITUTE APEX • JIND' : 'JOIN THE WINNERS';
    ctx.font = `800 ${isVertical ? 28 : 24}px "Plus Jakarta Sans", Inter, sans-serif`;
    const pw = ctx.measureText(pillLabel).width + 64;
    const ph = isVertical ? 60 : 50;
    ctx.fillStyle = BRAND.pillBg;
    drawRoundedRect(ctx, cx - pw / 2, cy - (isVertical ? 290 : 185), pw, ph, ph / 2);
    ctx.fill();
    ctx.fillStyle = BRAND.navy;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillLabel, cx, cy - (isVertical ? 290 : 185) + ph / 2);

    // Big Headline
    ctx.fillStyle = BRAND.navyDark;
    ctx.font = `800 ${isVertical ? 76 : 64}px Outfit, Inter, sans-serif`;
    const hLines = wrapTextLines(ctx, slide.title, cardW - 120);
    const lineH = isVertical ? 94 : 78;
    const startY = cy - ((hLines.length - 1) * lineH) / 2 - (isVertical ? 30 : 15);
    hLines.forEach((ln, idx) => {
      ctx.fillText(ln, cx, startY + idx * lineH);
    });

    // Subheadline
    ctx.fillStyle = BRAND.blue;
    ctx.font = `600 ${isVertical ? 40 : 32}px Inter, sans-serif`;
    const sLines = wrapTextLines(ctx, slide.subtitle, cardW - 140);
    const subStartY = startY + hLines.length * lineH + (isVertical ? 46 : 30);
    sLines.forEach((ln, idx) => {
      ctx.fillText(ln, cx, subStartY + idx * (isVertical ? 54 : 44));
    });

    return;
  }

  // Student Card (Matches .result-card / .alumni-card design)
  ctx.save();
  ctx.shadowColor = 'rgba(15, 41, 66, 0.14)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = BRAND.white;
  drawRoundedRect(ctx, sidePad, contentTop, cardW, contentH, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = BRAND.border;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, sidePad, contentTop, cardW, contentH, 32);
  ctx.stroke();

  if (isVertical) {
    // 9:16 Vertical Layout: Big uncropped photo on top, crisp text below
    const innerPad = 48;
    const photoX = sidePad + innerPad;
    const photoY = contentTop + innerPad;
    const photoW = cardW - innerPad * 2;
    const photoH = Math.round(contentH * 0.57);

    ctx.fillStyle = BRAND.bgTint;
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (studentImg && studentImg.naturalWidth) {
      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24);
      ctx.clip();
      const padImg = 16;
      const sc = Math.min((photoW - padImg * 2) / studentImg.naturalWidth, (photoH - padImg * 2) / studentImg.naturalHeight) * zoomFactor;
      const dw = studentImg.naturalWidth * sc;
      const dh = studentImg.naturalHeight * sc;
      ctx.drawImage(studentImg, photoX + (photoW - dw) / 2, photoY + (photoH - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Text section below photo
    const textTop = photoY + photoH + 46;
    const cx = W / 2;

    // Student Name
    ctx.fillStyle = BRAND.navyDark;
    ctx.font = '800 62px Outfit, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const nameLines = wrapTextLines(ctx, slide.name, photoW);
    nameLines.slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, cx, textTop + i * 72);
    });

    // Achievement / College
    const achY = textTop + Math.min(2, nameLines.length) * 72 + 22;
    ctx.fillStyle = BRAND.blue;
    ctx.font = '700 38px Inter, sans-serif';
    const achLines = wrapTextLines(ctx, slide.headline, photoW);
    achLines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, cx, achY + i * 50);
    });

    // Marks / Role Pill at bottom of card
    if (slide.subline) {
      const pillY = contentTop + contentH - 118;
      ctx.font = '800 34px "Plus Jakarta Sans", Inter, sans-serif';
      const subW = Math.min(photoW, ctx.measureText(slide.subline).width + 76);
      const subH = 70;
      ctx.fillStyle = BRAND.navy;
      drawRoundedRect(ctx, cx - subW / 2, pillY, subW, subH, subH / 2);
      ctx.fill();
      ctx.fillStyle = BRAND.white;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slide.subline, cx, pillY + subH / 2 + 1);
    }
  } else {
    // 16:9 Widescreen Layout: Photo on left, Student Details on right
    const innerPad = 48;
    const photoX = sidePad + innerPad;
    const photoY = contentTop + innerPad;
    const photoW = Math.round(cardW * 0.42);
    const photoH = contentH - innerPad * 2;

    ctx.fillStyle = BRAND.bgTint;
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (studentImg && studentImg.naturalWidth) {
      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 24);
      ctx.clip();
      const padImg = 16;
      const sc = Math.min((photoW - padImg * 2) / studentImg.naturalWidth, (photoH - padImg * 2) / studentImg.naturalHeight) * zoomFactor;
      const dw = studentImg.naturalWidth * sc;
      const dh = studentImg.naturalHeight * sc;
      ctx.drawImage(studentImg, photoX + (photoW - dw) / 2, photoY + (photoH - dh) / 2, dw, dh);
      ctx.restore();
    }

    const infoX = photoX + photoW + 56;
    const infoW = sidePad + cardW - innerPad - infoX;
    const infoCenterY = contentTop + contentH / 2;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Category pill
    ctx.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
    const badgeLabel = slide.examBadge || 'APEX SELECTION';
    const bw = Math.min(infoW, ctx.measureText(badgeLabel).width + 44);
    ctx.fillStyle = BRAND.pillBg;
    drawRoundedRect(ctx, infoX, infoCenterY - 190, bw, 48, 24);
    ctx.fill();
    ctx.fillStyle = BRAND.navy;
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeLabel, infoX + 22, infoCenterY - 190 + 24);

    // Name
    ctx.textBaseline = 'top';
    ctx.fillStyle = BRAND.navyDark;
    ctx.font = '800 62px Outfit, Inter, sans-serif';
    const nLines = wrapTextLines(ctx, slide.name, infoW);
    nLines.slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, infoX, infoCenterY - 115 + i * 72);
    });

    // Headline
    const hy = infoCenterY - 115 + Math.min(2, nLines.length) * 72 + 20;
    ctx.fillStyle = BRAND.blue;
    ctx.font = '700 36px Inter, sans-serif';
    const aLines = wrapTextLines(ctx, slide.headline, infoW);
    aLines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, infoX, hy + i * 48);
    });

    // Subline pill
    if (slide.subline) {
      const py = hy + Math.min(3, aLines.length) * 48 + 30;
      ctx.font = '800 30px "Plus Jakarta Sans", Inter, sans-serif';
      const sw = Math.min(infoW, ctx.measureText(slide.subline).width + 56);
      ctx.fillStyle = BRAND.navy;
      drawRoundedRect(ctx, infoX, py, sw, 60, 30);
      ctx.fill();
      ctx.fillStyle = BRAND.white;
      ctx.textBaseline = 'middle';
      ctx.fillText(slide.subline, infoX + 28, py + 31);
    }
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

  const previewCanvasRef = useRef(null);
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

  // Render active slide preview
  useEffect(() => {
    let cancelled = false;
    const renderPreview = async () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const slide = slides[activeSlideIdx];
      const W = aspectRatio === '9:16' ? 1080 : 1920;
      const H = aspectRatio === '9:16' ? 1920 : 1080;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      if (!slide) {
        ctx.fillStyle = BRAND.bgTint;
        ctx.fillRect(0, 0, W, H);
        return;
      }

      const [logoImg, studentImg] = await Promise.all([
        logoImgRef.current ? Promise.resolve(logoImgRef.current) : loadImage('/logo_full.webp'),
        slide.photo ? getCachedImage(slide.photo) : Promise.resolve(null)
      ]);
      if (cancelled) return;
      if (logoImg) logoImgRef.current = logoImg;
      drawSlideToCanvas(ctx, slide, W, H, logoImg, studentImg, 1);
    };
    renderPreview();
    return () => { cancelled = true; };
  }, [slides, activeSlideIdx, aspectRatio]);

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
        slide.background = { color: 'F4F8FB' };

        const headerH = isVertical ? 0.88 : 0.65;
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: SW, h: headerH, fill: { color: '003057' }, line: { color: '003057' } });
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: headerH, w: SW, h: 0.04, fill: { color: 'F59E0B' }, line: { color: 'F59E0B' } });

        // White logo pill
        const lpW = isVertical ? 2.15 : 1.85;
        const lpH = isVertical ? 0.52 : 0.42;
        const lpX = isVertical ? 0.25 : 0.3;
        const lpY = (headerH - lpH) / 2;
        slide.addShape(pptx.ShapeType.roundRect, { x: lpX, y: lpY, w: lpW, h: lpH, fill: { color: 'FFFFFF' }, rectRadius: 0.08, line: { color: 'FFFFFF' } });
        if (logoPng) {
          slide.addImage({ data: logoPng, x: lpX + 0.08, y: lpY + 0.05, w: lpW - 0.16, h: lpH - 0.1, sizing: { type: 'contain', w: lpW - 0.16, h: lpH - 0.1 } });
        }

        // Top-right badge
        const badgeText = s.type === 'intro' ? '16+ YEARS • JIND' : s.type === 'outro' ? 'ADMISSIONS OPEN' : (s.examBadge || 'APEX SELECTION');
        slide.addText(badgeText, {
          x: SW - (isVertical ? 2.6 : 2.9),
          y: (headerH - 0.34) / 2,
          w: isVertical ? 2.35 : 2.6,
          h: 0.34,
          fontSize: isVertical ? 10 : 10,
          bold: true,
          color: 'FFFFFF',
          align: 'right',
          valign: 'middle'
        });

        // Bottom Footer
        const footerH = isVertical ? 0.62 : 0.45;
        const footerY = SH - footerH;
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: footerY, w: SW, h: footerH, fill: { color: '0F2942' }, line: { color: '0F2942' } });
        slide.addText(
          isVertical
            ? '#1257, Urban Estate, Near HUDA Ground, Jind\nCall: 99920-17067  •  instituteapex.in'
            : '#1257, Urban Estate, Near HUDA Ground, Jind  •  Call: 99920-17067  •  instituteapex.in',
          {
            x: 0.2,
            y: footerY,
            w: SW - 0.4,
            h: footerH,
            fontSize: isVertical ? 10 : 10,
            bold: true,
            color: 'FFFFFF',
            align: 'center',
            valign: 'middle'
          }
        );

        const padX = isVertical ? 0.34 : 0.45;
        const cardY = headerH + (isVertical ? 0.3 : 0.24);
        const cardW = SW - padX * 2;
        const cardH = footerY - cardY - (isVertical ? 0.26 : 0.2);

        slide.addShape(pptx.ShapeType.roundRect, {
          x: padX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'DBE4EE', width: 1.5 },
          rectRadius: 0.14
        });

        if (s.type === 'intro' || s.type === 'outro') {
          slide.addText(s.title, {
            x: padX + 0.3,
            y: cardY + cardH * 0.26,
            w: cardW - 0.6,
            h: cardH * 0.28,
            fontSize: isVertical ? 28 : 30,
            bold: true,
            color: '0F2942',
            align: 'center',
            valign: 'middle'
          });
          slide.addText(s.subtitle, {
            x: padX + 0.35,
            y: cardY + cardH * 0.56,
            w: cardW - 0.7,
            h: cardH * 0.2,
            fontSize: isVertical ? 16 : 18,
            bold: true,
            color: '0070BA',
            align: 'center',
            valign: 'top'
          });
        } else {
          const stImg = s.photo ? await getCachedImage(s.photo) : null;
          const stPng = imageToPngDataUrl(stImg, 1000);

          if (isVertical) {
            const pX = padX + 0.26;
            const pY = cardY + 0.26;
            const pW = cardW - 0.52;
            const pH = cardH * 0.56;
            slide.addShape(pptx.ShapeType.roundRect, { x: pX, y: pY, w: pW, h: pH, fill: { color: 'F4F8FB' }, line: { color: 'E2E8F0', width: 1 }, rectRadius: 0.1 });
            if (stPng) {
              slide.addImage({ data: stPng, x: pX + 0.1, y: pY + 0.1, w: pW - 0.2, h: pH - 0.2, sizing: { type: 'contain', w: pW - 0.2, h: pH - 0.2 } });
            }
            slide.addText(s.name, {
              x: pX,
              y: pY + pH + 0.18,
              w: pW,
              h: 0.65,
              fontSize: 24,
              bold: true,
              color: '0F2942',
              align: 'center',
              valign: 'middle'
            });
            slide.addText(s.headline, {
              x: pX,
              y: pY + pH + 0.84,
              w: pW,
              h: 0.85,
              fontSize: 15,
              bold: true,
              color: '0070BA',
              align: 'center',
              valign: 'top'
            });
            if (s.subline) {
              slide.addShape(pptx.ShapeType.roundRect, {
                x: padX + 0.6,
                y: cardY + cardH - 0.65,
                w: cardW - 1.2,
                h: 0.42,
                fill: { color: '003057' },
                line: { color: '003057' },
                rectRadius: 0.2
              });
              slide.addText(s.subline, {
                x: padX + 0.6,
                y: cardY + cardH - 0.65,
                w: cardW - 1.2,
                h: 0.42,
                fontSize: 13,
                bold: true,
                color: 'FFFFFF',
                align: 'center',
                valign: 'middle'
              });
            }
          } else {
            const pX = padX + 0.28;
            const pY = cardY + 0.28;
            const pW = cardW * 0.4;
            const pH = cardH - 0.56;
            slide.addShape(pptx.ShapeType.roundRect, { x: pX, y: pY, w: pW, h: pH, fill: { color: 'F4F8FB' }, line: { color: 'E2E8F0', width: 1 }, rectRadius: 0.1 });
            if (stPng) {
              slide.addImage({ data: stPng, x: pX + 0.1, y: pY + 0.1, w: pW - 0.2, h: pH - 0.2, sizing: { type: 'contain', w: pW - 0.2, h: pH - 0.2 } });
            }
            const tX = pX + pW + 0.35;
            const tW = padX + cardW - 0.28 - tX;
            slide.addText(s.examBadge || 'APEX SELECTION', { x: tX, y: cardY + 0.55, w: tW, h: 0.35, fontSize: 12, bold: true, color: '003057' });
            slide.addText(s.name, { x: tX, y: cardY + 0.95, w: tW, h: 0.75, fontSize: 28, bold: true, color: '0F2942' });
            slide.addText(s.headline, { x: tX, y: cardY + 1.75, w: tW, h: 1.0, fontSize: 16, bold: true, color: '0070BA' });
            if (s.subline) {
              slide.addShape(pptx.ShapeType.roundRect, {
                x: tX,
                y: cardY + 2.9,
                w: Math.min(tW, 3.6),
                h: 0.45,
                fill: { color: '003057' },
                line: { color: '003057' },
                rectRadius: 0.2
              });
              slide.addText(s.subline, {
                x: tX,
                y: cardY + 2.9,
                w: Math.min(tW, 3.6),
                h: 0.45,
                fontSize: 13,
                bold: true,
                color: 'FFFFFF',
                align: 'center',
                valign: 'middle'
              });
            }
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
    </div>
  );
}
