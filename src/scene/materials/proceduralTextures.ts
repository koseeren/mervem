import * as THREE from 'three';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';

const cache: {
  paperBump?: THREE.CanvasTexture;
  paperRoughness?: THREE.CanvasTexture;
  petalVein?: THREE.CanvasTexture;
  sealBadge?: THREE.CanvasTexture;
  cottonCard?: THREE.CanvasTexture;
  waxSeal?: THREE.CanvasTexture;
  bokeh?: THREE.CanvasTexture;
  studioHalo?: THREE.CanvasTexture;
  giftBoxCrest?: THREE.CanvasTexture;
  velvetBackdrop?: THREE.CanvasTexture;
  lightBeam?: THREE.CanvasTexture;
  marbleFloor?: THREE.CanvasTexture;
  starSpark?: THREE.CanvasTexture;
  softShadow?: THREE.CanvasTexture;
  ornamentFiligree?: THREE.CanvasTexture;
  candleFlame?: THREE.CanvasTexture;
} = {};

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Kore mat ambalaj kağıdı için ince lifli ve hafif kırışık bump dokusu.
 */
export function getPaperBumpTexture(): THREE.CanvasTexture {
  if (cache.paperBump) return cache.paperBump;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(4109);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // İnce kağıt lifleri
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 6 + rand() * 20;
    const angle = rand() * Math.PI * 2;
    const shade = 112 + Math.floor(rand() * 34);
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},0.22)`;
    ctx.lineWidth = 0.6 + rand() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Çok hafif diyagonal katlama / buruşma çizgileri
  for (let i = 0; i < 18; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const x1 = x0 + (rand() - 0.5) * 260;
    const y1 = y0 + (rand() - 0.5) * 260;
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, 'rgba(155,155,155,0)');
    grad.addColorStop(0.5, 'rgba(165,165,165,0.18)');
    grad.addColorStop(1, 'rgba(95,95,95,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2 + rand() * 5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.needsUpdate = true;
  cache.paperBump = tex;
  return tex;
}

/**
 * Kağıt yüzeyi için mat pürüzlülük (roughness) dokusu.
 */
export function getPaperRoughnessTexture(): THREE.CanvasTexture {
  if (cache.paperRoughness) return cache.paperRoughness;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(8821);

  ctx.fillStyle = '#DCDCDC';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 8;
    const v = 205 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  cache.paperRoughness = tex;
  return tex;
}

/**
 * Şakayık taç yapraklarında ışığın kırılmasını zenginleştiren ince dikey damar dokusu.
 */
export function getPetalVeinTexture(): THREE.CanvasTexture {
  if (cache.petalVein) return cache.petalVein;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(3317);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Yaprak dibinden uca doğru yelpaze gibi yayılan organik damarlar
  const veinCount = 52;
  for (let i = 0; i < veinCount; i++) {
    const t = i / (veinCount - 1);
    const startX = size * (0.28 + t * 0.44);
    const endX = size * (0.04 + t * 0.92 + (rand() - 0.5) * 0.04);
    const ctrlX = (startX + endX) * 0.5 + (t - 0.5) * 18;

    ctx.strokeStyle = i % 2 === 0 ? 'rgba(155,155,155,0.42)' : 'rgba(105,105,105,0.34)';
    ctx.lineWidth = 1.0 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(startX, size);
    ctx.quadraticCurveTo(ctrlX, size * 0.52, endX, 0);
    ctx.stroke();
  }

  // Çok ince kadifemsi mikro doku
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = 118 + Math.floor(rand() * 20);
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.18)`;
    ctx.fillRect(x, y, 1.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cache.petalVein = tex;
  return tex;
}

/**
 * Bir eliptik yay boyunca Türkçe metni düzgün aralıklı ve net çizen yardımcı.
 */
function drawArcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  isTop: boolean,
  letterSpacingRad: number
): void {
  const chars = Array.from(text);
  const totalAngle = (chars.length - 1) * letterSpacingRad;
  const centerAngle = isTop ? -Math.PI / 2 : Math.PI / 2;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < chars.length; i++) {
    const angle = isTop
      ? centerAngle - totalAngle / 2 + i * letterSpacingRad
      : centerAngle + totalAngle / 2 - i * letterSpacingRad;

    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;

    // Elips teğet açısı
    const dx = -rx * Math.sin(angle);
    const dy = ry * Math.cos(angle);
    let rot = Math.atan2(dy, dx);
    if (!isTop) {
      rot += Math.PI;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Referans fotoğraftaki ön oval etiketten ilham alan, BOUQUET_CONFIG.sealBadge metinli kabartmalı mühür.
 */
export function getSealBadgeTexture(): THREE.CanvasTexture {
  if (cache.sealBadge) return cache.sealBadge;

  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const cx = w / 2;
  const cy = h / 2;
  const rx = 445;
  const ry = 255;

  ctx.clearRect(0, 0, w, h);

  // Dış yumuşak gölge
  ctx.save();
  ctx.shadowColor = 'rgba(72, 34, 52, 0.24)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;

  const baseGrad = ctx.createRadialGradient(cx - 80, cy - 90, 40, cx, cy, rx);
  baseGrad.addColorStop(0, '#FFF1F6');
  baseGrad.addColorStop(0.55, '#F8DEE8');
  baseGrad.addColorStop(1, '#ECC7D6');

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.restore();

  // İnce dış rose-gold çerçeve
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 14, ry - 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(182, 122, 114, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // İç ikinci ince çizgi çerçeve
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 30, ry - 30, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 244, 240, 0.62)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Zarif yan yaprak / nokta süslemeleri
  ctx.fillStyle = '#9E6167';
  const dotOffsets = [-1, 1];
  for (const side of dotOffsets) {
    const dx = cx + side * 265;
    ctx.beginPath();
    ctx.arc(dx, cy, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(158, 97, 103, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(dx + side * 18, cy);
    ctx.lineTo(dx + side * 72, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(dx - side * 18, cy);
    ctx.lineTo(dx - side * 46, cy);
    ctx.stroke();
  }

  // Üst ve alt eğrisel yazılar (akşam ışığında kolay okunan, keskin yüksek kontrastlı tipografi)
  ctx.fillStyle = '#3E1D2A';
  ctx.font = '700 48px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawArcText(ctx, BOUQUET_CONFIG.sealBadge.topText, cx, cy, 336, 166, true, 0.118);

  ctx.font = '700 42px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawArcText(ctx, BOUQUET_CONFIG.sealBadge.bottomText, cx, cy, 336, 168, false, 0.106);

  // Merkez monogram
  ctx.fillStyle = '#341623';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 124px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(BOUQUET_CONFIG.sealBadge.centerMonogram, cx, cy + 4);

  // Çok ince parlaklık dokusu
  const sheen = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(110,60,78,0.12)');
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = sheen;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.sealBadge = tex;
  return tex;
}

/**
 * Pamuk kağıt zarf dokusu.
 */
export function getCottonCardTexture(): THREE.CanvasTexture {
  if (cache.cottonCard) return cache.cottonCard;

  const w = 512;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(5512);

  // Sıcak pamuk kağıt zemini
  ctx.fillStyle = BOUQUET_CONFIG.palette.paperCardCotton;
  ctx.fillRect(0, 0, w, h);

  // İnce lif dokusu
  for (let i = 0; i < 2400; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.35)' : 'rgba(196,170,158,0.12)';
    ctx.fillRect(x, y, 2 + rand() * 3, 1 + rand() * 1.5);
  }

  // Zarf kapağı hafif üçgen gölgesi
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w / 2, h * 0.56);
  ctx.lineTo(w, 0);
  ctx.closePath();
  const flapGrad = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  flapGrad.addColorStop(0, 'rgba(244, 232, 224, 0.72)');
  flapGrad.addColorStop(1, 'rgba(220, 196, 188, 0.35)');
  ctx.fillStyle = flapGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 138, 123, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // İnce kenar çerçevesi
  ctx.strokeStyle = 'rgba(201, 138, 123, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Zarf alt köşesinde küçük isim dokunuşu
  ctx.fillStyle = 'rgba(122, 92, 105, 0.85)';
  ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(BOUQUET_CONFIG.recipientName, w / 2, h - 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.cottonCard = tex;
  return tex;
}

/**
 * Rose-gold balmumu mühür kabartma dokusu.
 */
export function getWaxSealTexture(): THREE.CanvasTexture {
  if (cache.waxSeal) return cache.waxSeal;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c - 22, c - 26, 16, c, c, 120);
  grad.addColorStop(0, '#E3AC9D');
  grad.addColorStop(0.6, BOUQUET_CONFIG.palette.waxSealRoseGold);
  grad.addColorStop(1, '#9E6155');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Kabartmalı halka
  ctx.beginPath();
  ctx.arc(c, c, 86, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 224, 212, 0.58)';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c, c, 80, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(116, 62, 54, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Mühür monogramı
  ctx.fillStyle = 'rgba(255, 232, 224, 0.9)';
  ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(98, 46, 38, 0.6)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillText(BOUQUET_CONFIG.sealBadge.centerMonogram, c, c + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.waxSeal = tex;
  return tex;
}

/**
 * Gerçekçi, ipeksi yumuşak Gauss fotoğrafik bokeh (halka/hedef tahtası izi SIFIR!).
 */
export function getBokehTexture(): THREE.CanvasTexture {
  if (cache.bokeh) return cache.bokeh;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c * 0.96);
  grad.addColorStop(0.0, 'rgba(255, 240, 214, 0.72)');
  grad.addColorStop(0.28, 'rgba(255, 222, 186, 0.44)');
  grad.addColorStop(0.56, 'rgba(255, 200, 170, 0.16)');
  grad.addColorStop(0.82, 'rgba(255, 190, 165, 0.04)');
  grad.addColorStop(1.0, 'rgba(255, 190, 165, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.bokeh = tex;
  return tex;
}

/**
 * Mum ışıklı stüdyo arka planı için sıcak mürdüm-gül-amber radyal ışık halesi.
 */
export function getStudioHaloTexture(): THREE.CanvasTexture {
  if (cache.studioHalo) return cache.studioHalo;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(c, c * 0.94, 12, c, c * 0.94, c * 0.98);
  grad.addColorStop(0.0, 'rgba(138, 72, 92, 0.72)');
  grad.addColorStop(0.28, 'rgba(92, 42, 62, 0.46)');
  grad.addColorStop(0.58, 'rgba(42, 18, 32, 0.22)');
  grad.addColorStop(1.0, 'rgba(11, 5, 9, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.studioHalo = tex;
  return tex;
}

/**
 * Lüks Paris kadife hediye kutusunun önündeki şampanya-altın varak (gold-foil) amblem.
 */
export function getGiftBoxCrestTexture(): THREE.CanvasTexture {
  if (cache.giftBoxCrest) return cache.giftBoxCrest;

  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const cx = w / 2;
  const cy = h / 2;
  const rx = 435;
  const ry = 250;

  ctx.clearRect(0, 0, w, h);

  const goldGrad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  goldGrad.addColorStop(0.0, '#FFF0CF');
  goldGrad.addColorStop(0.32, '#E8C592');
  goldGrad.addColorStop(0.55, '#F9E6BE');
  goldGrad.addColorStop(0.82, '#CFA06B');
  goldGrad.addColorStop(1.0, '#F3D8A8');

  // İnce dış varak çerçeve
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.stroke();

  // İkinci zarif iç çerçeve
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 22, ry - 22, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 216, 173, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Küçük elmas / köşe süsleri
  ctx.fillStyle = goldGrad;
  for (const side of [-1, 1]) {
    const dx = cx + side * 260;
    ctx.save();
    ctx.translate(dx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();

    ctx.strokeStyle = 'rgba(245, 216, 173, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(dx + side * 24, cy);
    ctx.lineTo(dx + side * 88, cy);
    ctx.stroke();
  }

  // Üst & alt altın varak yazılar (BOUQUET_CONFIG.sealBadge tek kaynak)
  ctx.fillStyle = goldGrad;
  ctx.shadowColor = 'rgba(255, 218, 160, 0.32)';
  ctx.shadowBlur = 10;

  ctx.font = '600 44px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawArcText(ctx, BOUQUET_CONFIG.sealBadge.topText, cx, cy, 336, 162, true, 0.125);

  ctx.font = '600 38px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawArcText(ctx, BOUQUET_CONFIG.sealBadge.bottomText, cx, cy, 336, 166, false, 0.115);

  // Merkez büyük altın serif monogram
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(BOUQUET_CONFIG.sealBadge.centerMonogram, cx, cy + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.giftBoxCrest = tex;
  return tex;
}

/**
 * 360° dönüşte bile derin, resimsel kadife gece salonu gökyüzü kubbesi dokusu.
 */
export function getVelvetBackdropTexture(): THREE.CanvasTexture {
  if (cache.velvetBackdrop) return cache.velvetBackdrop;

  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#070207');
  grad.addColorStop(0.28, '#140812');
  grad.addColorStop(0.54, '#2A1322');
  grad.addColorStop(0.68, '#38192A');
  grad.addColorStop(0.84, '#180914');
  grad.addColorStop(1.0, '#080307');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // İnce dikey ipek perde kıvrımları (editorial derinlik)
  for (let i = 0; i < 16; i++) {
    const x = (i / 16) * w;
    const foldW = w / 16;
    const foldGrad = ctx.createLinearGradient(x, 0, x + foldW, 0);
    foldGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
    foldGrad.addColorStop(0.45, 'rgba(130, 62, 86, 0.085)');
    foldGrad.addColorStop(0.65, 'rgba(20, 6, 16, 0.14)');
    foldGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = foldGrad;
    ctx.fillRect(x, 0, foldW, h);
  }

  // Sıcak ufuk mum ışığı dalgası
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.58, 10, w * 0.5, h * 0.58, w * 0.44);
  glow.addColorStop(0.0, 'rgba(168, 92, 108, 0.24)');
  glow.addColorStop(0.5, 'rgba(104, 48, 68, 0.09)');
  glow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Uzakta zarifçe bulanık Paris kış bahçesi / kemerli pencere silüetleri (mimari derinlik!)
  const archCount = 5;
  for (let i = 0; i < archCount; i++) {
    const cx = w * (0.26 + i * 0.12);
    const cy = h * 0.48;
    const rw = w * 0.036;
    const rh = h * 0.17;
    const archGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, rh * 1.15);
    archGlow.addColorStop(0.0, 'rgba(255, 206, 174, 0.11)');
    archGlow.addColorStop(0.48, 'rgba(164, 92, 114, 0.05)');
    archGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw * 1.8, rh * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // İnce bulanık pencere kemeri konturu
    ctx.strokeStyle = 'rgba(235, 190, 165, 0.055)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - rh * 0.18, rw, Math.PI, 0, false);
    ctx.lineTo(cx + rw, cy + rh * 0.72);
    ctx.lineTo(cx - rw, cy + rh * 0.72);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  cache.velvetBackdrop = tex;
  return tex;
}

/**
 * Yumuşak hacimsel (volumetric) mum ışığı hüzmesi dokusu.
 */
export function getLightBeamTexture(): THREE.CanvasTexture {
  if (cache.lightBeam) return cache.lightBeam;

  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Üstten aşağı süzülen daralıp genişleyen ışık huzmesi
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, 'rgba(255, 224, 188, 0.0)');
  vGrad.addColorStop(0.22, 'rgba(255, 224, 188, 0.65)');
  vGrad.addColorStop(0.65, 'rgba(255, 206, 174, 0.32)');
  vGrad.addColorStop(1.0, 'rgba(255, 200, 168, 0.0)');

  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0.0, 'rgba(255, 224, 188, 0.0)');
  hGrad.addColorStop(0.32, 'rgba(255, 224, 188, 0.52)');
  hGrad.addColorStop(0.5, 'rgba(255, 232, 204, 1.0)');
  hGrad.addColorStop(0.68, 'rgba(255, 224, 188, 0.52)');
  hGrad.addColorStop(1.0, 'rgba(255, 224, 188, 0.0)');

  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.lightBeam = tex;
  return tex;
}

/**
 * Koyu gül-obsidyen damarlı mermer makyaj / vitrin masası yüzeyi (dış kenarda sıfır alpha ile erir).
 */
export function getMarbleFloorTexture(): THREE.CanvasTexture {
  if (cache.marbleFloor) return cache.marbleFloor;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(9247);
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Temel koyu obsidyen-mürdüm mermer
  const baseGrad = ctx.createRadialGradient(c, c, 20, c, c, c * 0.96);
  baseGrad.addColorStop(0.0, '#1D0D17');
  baseGrad.addColorStop(0.45, '#120810');
  baseGrad.addColorStop(0.85, '#0B040A');
  baseGrad.addColorStop(1.0, '#090308');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // İnce şampanya-gül-altın mermer damarları
  for (let v = 0; v < 26; v++) {
    let x = rand() * size;
    let y = rand() * size;
    const isGold = v % 3 === 0;
    ctx.strokeStyle = isGold
      ? `rgba(176, 128, 118, ${0.08 + rand() * 0.10})`
      : `rgba(116, 68, 86, ${0.10 + rand() * 0.12})`;
    ctx.lineWidth = 0.9 + rand() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);

    let angle = rand() * Math.PI * 2;
    const steps = 18 + Math.floor(rand() * 24);
    for (let s = 0; s < steps; s++) {
      angle += (rand() - 0.5) * 0.55;
      x += Math.cos(angle) * (14 + rand() * 20);
      y += Math.sin(angle) * (14 + rand() * 20);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Çok hafif cilalı orta ışık yansıması
  const sheen = ctx.createRadialGradient(c, c, 12, c, c, c * 0.42);
  sheen.addColorStop(0.0, 'rgba(255, 206, 174, 0.16)');
  sheen.addColorStop(0.55, 'rgba(182, 112, 134, 0.06)');
  sheen.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Dış kenarda pürüzsüz radyal alpha sönümlenme -> ufuk çizgisi sıfır!
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createRadialGradient(c, c, c * 0.25, c, c, c * 0.98);
  mask.addColorStop(0.0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.62, 'rgba(255,255,255,0.88)');
  mask.addColorStop(0.88, 'rgba(255,255,255,0.22)');
  mask.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.marbleFloor = tex;
  return tex;
}

/**
 * Arka plan peri ışıkları (fairy-lights) için zarif dört kollu yıldız + sıcak hale sprite.
 */
export function getStarSparkTexture(): THREE.CanvasTexture {
  if (cache.starSpark) return cache.starSpark;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Sıcak yumuşak çekirdek
  const rad = ctx.createRadialGradient(c, c, 0, c, c, c * 0.9);
  rad.addColorStop(0.0, 'rgba(255, 252, 238, 1.0)');
  rad.addColorStop(0.22, 'rgba(255, 220, 168, 0.72)');
  rad.addColorStop(0.55, 'rgba(255, 188, 146, 0.16)');
  rad.addColorStop(1.0, 'rgba(255, 188, 146, 0.0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Zarif ince çapraz ışıltı
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 2; i++) {
    ctx.rotate(i * (Math.PI / 2));
    const ray = ctx.createLinearGradient(-c * 0.92, 0, c * 0.92, 0);
    ray.addColorStop(0.0, 'rgba(255, 240, 210, 0)');
    ray.addColorStop(0.5, 'rgba(255, 248, 228, 0.85)');
    ray.addColorStop(1.0, 'rgba(255, 240, 210, 0)');
    ctx.fillStyle = ray;
    ctx.fillRect(-c * 0.92, -1.6, c * 1.84, 3.2);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.starSpark = tex;
  return tex;
}

/**
 * Sıfır GPU maliyetli yumuşak zemin temas gölgesi (ContactShadows yerine 60 FPS!).
 */
export function getSoftShadowTexture(): THREE.CanvasTexture {
  if (cache.softShadow) return cache.softShadow;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);
  const grad = ctx.createRadialGradient(c, c, 8, c, c, c * 0.94);
  grad.addColorStop(0.0, 'rgba(4, 1, 3, 0.78)');
  grad.addColorStop(0.36, 'rgba(6, 2, 5, 0.48)');
  grad.addColorStop(0.68, 'rgba(8, 3, 6, 0.16)');
  grad.addColorStop(1.0, 'rgba(8, 3, 6, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.softShadow = tex;
  return tex;
}

/**
 * YAZISIZ, gizemli Art-Deco şampanya-altın rozet / filigran süsleme dokusu (hediye kutusu ön yüzü).
 * İçinde tek bir harf veya rakam bile yoktur — tamamen zarif geometrik gizem estetiği!
 */
export function getOrnamentFiligreeTexture(): THREE.CanvasTexture {
  if (cache.ornamentFiligree) return cache.ornamentFiligree;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  const gold = ctx.createLinearGradient(c - 180, c - 180, c + 180, c + 180);
  gold.addColorStop(0.0, '#FFF0D0');
  gold.addColorStop(0.35, '#E4C08A');
  gold.addColorStop(0.65, '#F9E4BC');
  gold.addColorStop(1.0, '#C69762');

  // İnce dış & iç eşmerkezli çerçeve halkaları
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(c, c, 212, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 216, 173, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(c, c, 194, 0, Math.PI * 2);
  ctx.stroke();

  // Zarif 16 kollu ince güneş/gül ışınları
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const r0 = isMajor ? 82 : 112;
    const r1 = isMajor ? 186 : 162;
    ctx.strokeStyle = isMajor ? 'rgba(245, 216, 173, 0.62)' : 'rgba(245, 216, 173, 0.28)';
    ctx.lineWidth = isMajor ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.stroke();
  }

  // 8 taç yapraklı soyut geometrik gül / yıldız rozet
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(38, -76, 0, -148);
    ctx.quadraticCurveTo(-38, -76, 0, -14);
    ctx.stroke();
  }
  ctx.restore();

  // Dış elmas noktalar
  ctx.fillStyle = gold;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = c + Math.cos(a) * 203;
    const y = c + Math.sin(a) * 203;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 4);
    ctx.fillRect(-4.5, -4.5, 9, 9);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.ornamentFiligree = tex;
  return tex;
}

/**
 * Uzaktaki sütun mumlar için sıcak yaşayan gözyaşı damlası alev dokusu.
 */
export function getCandleFlameTexture(): THREE.CanvasTexture {
  if (cache.candleFlame) return cache.candleFlame;

  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const cx = w / 2;

  ctx.clearRect(0, 0, w, h);

  // Dış yumuşak amber hale
  const halo = ctx.createRadialGradient(cx, h * 0.56, 6, cx, h * 0.56, 60);
  halo.addColorStop(0.0, 'rgba(255, 224, 152, 0.72)');
  halo.addColorStop(0.42, 'rgba(255, 166, 98, 0.28)');
  halo.addColorStop(1.0, 'rgba(255, 120, 68, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Gözyaşı damlası alev gövdesi
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.22);
  ctx.quadraticCurveTo(cx + 26, h * 0.58, cx, h * 0.76);
  ctx.quadraticCurveTo(cx - 26, h * 0.58, cx, h * 0.22);
  ctx.closePath();

  const flameGrad = ctx.createLinearGradient(cx, h * 0.22, cx, h * 0.76);
  flameGrad.addColorStop(0.0, 'rgba(255, 252, 232, 0.95)');
  flameGrad.addColorStop(0.45, 'rgba(255, 214, 126, 0.96)');
  flameGrad.addColorStop(0.85, 'rgba(255, 146, 68, 0.88)');
  flameGrad.addColorStop(1.0, 'rgba(130, 140, 220, 0.35)');
  ctx.fillStyle = flameGrad;
  ctx.fill();
  ctx.restore();

  // Parlak beyaz-altın çekirdek
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.59, 8, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 245, 0.92)';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.candleFlame = tex;
  return tex;
}
