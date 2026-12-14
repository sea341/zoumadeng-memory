import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export const DEFAULT_MEMORIES = [
  {
    id: 'default-1',
    title: '岁朝 · 初雪',
    fortune: '上上签 · 瑞雪兆丰',
    desc: '旧岁千重雪，新朝万点春。',
    palette: ['#182032', '#2d3b54', '#f3d9a4'],
  },
  {
    id: 'default-2',
    title: '烟火 · 长明',
    fortune: '上上签 · 东风夜放',
    desc: '东风夜放花千树，更吹落、星如雨。',
    palette: ['#241317', '#4a1d20', '#ffbe6b'],
  },
  {
    id: 'default-3',
    title: '归途 · 星河',
    fortune: '上吉签 · 顺遂平安',
    desc: '山海自有归期，风雨自有相逢。',
    palette: ['#111926', '#1e3247', '#f0cf85'],
  },
  {
    id: 'default-4',
    title: '团圆 · 围炉',
    fortune: '上上签 · 岁岁团圆',
    desc: '灯火可亲，家人闲坐，人间至暖。',
    palette: ['#2b1410', '#542419', '#ffd485'],
  },
  {
    id: 'default-5',
    title: '踏青 · 折柳',
    fortune: '上吉签 · 万象更新',
    desc: '春风得意马蹄疾，一日看尽长安花。',
    palette: ['#13221d', '#233d33', '#ebd296'],
  },
  {
    id: 'default-6',
    title: '盛夏 · 萤火',
    fortune: '上上签 · 灼灼其华',
    desc: '流萤点点入清夜，一念欢喜岁岁同。',
    palette: ['#131b26', '#1f3440', '#ffe399'],
  },
  {
    id: 'default-7',
    title: '秋分 · 桂影',
    fortune: '上吉签 · 金风玉露',
    desc: '人攀明月不可得，月行却与人相随。',
    palette: ['#1b1726', '#332845', '#f7da94'],
  },
  {
    id: 'default-8',
    title: '新岁 · 万福',
    fortune: '大吉签 · 诸事皆宜',
    desc: '所求皆如愿，所行化坦途，多喜乐，长安宁。',
    palette: ['#2c1212', '#5c1e1a', '#ffda88'],
  },
];

function createGlowSpriteTexture(innerColor = '#fff7df', midColor = '#ffb84d', outerColor = 'rgba(255,140,30,0)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, midColor);
  g.addColorStop(0.65, 'rgba(240, 145, 45, 0.16)');
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDefaultArtTexture(item) {
  const w = 600;
  const h = 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, item.palette[0]);
  bg.addColorStop(0.55, item.palette[1]);
  bg.addColorStop(1, '#0b090d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.38, 12, w * 0.5, h * 0.38, 280);
  glow.addColorStop(0, 'rgba(255, 224, 150, 0.28)');
  glow.addColorStop(0.55, 'rgba(217, 167, 90, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(243, 217, 164, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.strokeStyle = 'rgba(243, 217, 164, 0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  ctx.save();
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.39, 148, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243, 217, 164, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.clip();

  ctx.fillStyle = 'rgba(10, 9, 14, 0.55)';
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 160, h * 0.39 + 160);
  ctx.quadraticCurveTo(w * 0.5 - 60, h * 0.39 + 10, w * 0.5 + 35, h * 0.39 + 72);
  ctx.quadraticCurveTo(w * 0.5 + 110, h * 0.39 + 30, w * 0.5 + 170, h * 0.39 + 160);
  ctx.closePath();
  ctx.fill();

  const orbGrad = ctx.createRadialGradient(w * 0.5, h * 0.34, 4, w * 0.5, h * 0.34, 52);
  orbGrad.addColorStop(0, '#fff7df');
  orbGrad.addColorStop(0.5, item.palette[2]);
  orbGrad.addColorStop(1, 'rgba(255, 215, 130, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.34, 52, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 42; i++) {
    const px = w * 0.5 + Math.sin(i * 19.3) * 130;
    const py = h * 0.39 + Math.cos(i * 11.7) * 130;
    const r = i % 3 === 0 ? 2.4 : 1.2;
    ctx.fillStyle = `rgba(255, 234, 178, ${0.25 + (i % 5) * 0.14})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(198, 68, 46, 0.85)';
  ctx.fillRect(w - 94, 60, 32, 32);
  ctx.fillStyle = '#f8ead0';
  ctx.font = '15px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('岁', w - 78, 77);

  ctx.fillStyle = '#f7ebd5';
  ctx.font = '400 34px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.title, w * 0.5, h * 0.72);

  ctx.fillStyle = 'rgba(243, 217, 164, 0.72)';
  ctx.font = '300 18px "Noto Serif SC", "Songti SC", serif';
  ctx.fillText(item.desc, w * 0.5, h * 0.785);

  ctx.fillStyle = 'rgba(243, 217, 164, 0.38)';
  ctx.font = '300 13px "Noto Serif SC", serif';
  ctx.fillText('点击底部「+ 添加照片」或直接拖入图片', w * 0.5, h * 0.88);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Helper: trace a graceful Chinese chamfered-corner (委角宫廷框) path
 */
function traceChineseFramePath(ctx, x, y, w, h, cut = 26) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function drawCornerFlourish(ctx, w, h, pad = 28) {
  ctx.strokeStyle = 'rgba(255, 226, 162, 0.72)';
  ctx.lineWidth = 2;
  const len = 34;
  // 4 delicate gilded cloud/key-fret corner brackets
  const corners = [
    [pad, pad, 1, 1],
    [w - pad, pad, -1, 1],
    [pad, h - pad, 1, -1],
    [w - pad, h - pad, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * 14, cy);
    ctx.lineTo(cx + sx * len, cy);
    ctx.moveTo(cx, cy + sy * 14);
    ctx.lineTo(cx, cy + sy * len);
    ctx.stroke();

    // Tiny golden pearl dot at each corner vertex
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(cx + sx * 7, cy + sy * 7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function createFramedPhotoTexture(img, labelText = '') {
  const w = 640;
  const h = 820;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Transparent outside the ornate chamfered Chinese frame (eliminates harsh blocky cutout!)
  ctx.clearRect(0, 0, w, h);

  // Subtle top golden hanging loop accent
  ctx.strokeStyle = 'rgba(248, 214, 142, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.5, 22, 12, 0, Math.PI * 2);
  ctx.stroke();

  const fx = 16, fy = 34, fw = w - 32, fh = h - 50;

  // Translucent Midnight-Indigo & Warm Bronze Silk Brocade Backing
  ctx.save();
  traceChineseFramePath(ctx, fx, fy, fw, fh, 30);
  const bg = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  bg.addColorStop(0, 'rgba(20, 26, 46, 0.90)');
  bg.addColorStop(0.55, 'rgba(26, 20, 32, 0.92)');
  bg.addColorStop(1, 'rgba(34, 20, 22, 0.90)');
  ctx.fillStyle = bg;
  ctx.fill();

  // Warm outer champagne-gold double filigree rim
  ctx.strokeStyle = 'rgba(248, 214, 142, 0.78)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  traceChineseFramePath(ctx, fx + 10, fy + 10, fw - 20, fh - 20, 24);
  ctx.strokeStyle = 'rgba(110, 214, 204, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Draw user's photo clipped inside a refined chamfered inner window
  const padX = 46;
  const padTop = 66;
  const boxW = w - padX * 2;
  const boxH = h - 196;

  const imgRatio = img.width / img.height;
  const boxRatio = boxW / boxH;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) * 0.5;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * 0.5;
  }

  ctx.save();
  traceChineseFramePath(ctx, padX, padTop, boxW, boxH, 18);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, padX, padTop, boxW, boxH);

  // Soft warm atmospheric inner vignette so photo melts gently into the night lantern palette
  const vig = ctx.createRadialGradient(
    padX + boxW * 0.5, padTop + boxH * 0.5, boxW * 0.25,
    padX + boxW * 0.5, padTop + boxH * 0.5, boxH * 0.72
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.78, 'rgba(18, 14, 24, 0.14)');
  vig.addColorStop(1, 'rgba(16, 12, 22, 0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(padX, padTop, boxW, boxH);
  ctx.restore();

  // Crisp gold inner window hairline
  traceChineseFramePath(ctx, padX, padTop, boxW, boxH, 18);
  ctx.strokeStyle = 'rgba(255, 226, 162, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  drawCornerFlourish(ctx, w, h, 36);

  // Delicate Cinnabar Red Seal Stamp (朱砂「忆」印)
  ctx.fillStyle = 'rgba(206, 62, 46, 0.88)';
  ctx.fillRect(w - 88, h - 102, 28, 28);
  ctx.strokeStyle = 'rgba(255, 228, 172, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(w - 88, h - 102, 28, 28);
  ctx.fillStyle = '#fff2d8';
  ctx.font = '14px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('忆', w - 74, h - 87);

  // Poetic Songti caption centered at bottom
  ctx.fillStyle = 'rgba(255, 238, 198, 0.92)';
  ctx.font = '400 23px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(labelText || '岁岁灯火 · 记忆留痕', w * 0.5, h - 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Paint a rich 3D wax-sealed envelope texture for floating inside the Carriage
 */
function createEnvelopeTexture(wish) {
  const w = 560;
  const h = 370;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep silk-brocade envelope body
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (wish.isSample) {
    bg.addColorStop(0, '#362615');
    bg.addColorStop(1, '#1a120b');
  } else {
    bg.addColorStop(0, '#3a1a16');
    bg.addColorStop(0.55, '#24110f');
    bg.addColorStop(1, '#160b0b');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle golden inner border
  ctx.strokeStyle = 'rgba(255, 224, 152, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = 'rgba(255, 224, 152, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Classic envelope V-flap crease lines
  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(w * 0.5, h * 0.52);
  ctx.lineTo(w - 14, 14);
  ctx.strokeStyle = 'rgba(255, 218, 138, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle flap shadow
  const flapGrad = ctx.createLinearGradient(0, 14, 0, h * 0.52);
  flapGrad.addColorStop(0, 'rgba(255, 218, 138, 0.08)');
  flapGrad.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
  ctx.fillStyle = flapGrad;
  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(w * 0.5, h * 0.52);
  ctx.lineTo(w - 14, 14);
  ctx.closePath();
  ctx.fill();

  // Wax seal colors
  const sealPalette = {
    cinnabar: ['#e85b42', '#8f2014'],
    gold: ['#f6cf78', '#9e6b18'],
    jade: ['#52b591', '#1f5e48'],
    plum: ['#a85a98', '#52204a'],
  };
  const sp = sealPalette[wish.sealStyle] || sealPalette.cinnabar;

  // Raised Wax Seal in the center
  const cx = w * 0.5;
  const cy = h * 0.51;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  const sealGrad = ctx.createRadialGradient(cx - 12, cy - 12, 4, cx, cy, 44);
  sealGrad.addColorStop(0, sp[0]);
  sealGrad.addColorStop(1, sp[1]);
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 236, 188, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 35, 0, Math.PI * 2);
  ctx.stroke();

  const sealChar = wish.isSample ? '礼' : (wish.locked ? '封' : '启');
  ctx.fillStyle = '#fff5df';
  ctx.font = '600 30px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sealChar, cx, cy + 2);

  // Sender name
  ctx.fillStyle = '#fff1d6';
  ctx.font = '400 28px "Noto Serif SC", "Songti SC", serif';
  ctx.fillText(`来自：${wish.sender || '好友'}`, cx, h * 0.76);

  // Lock / Open status
  ctx.fillStyle = wish.locked ? '#ffb4a0' : '#a7f3d0';
  ctx.font = '300 18px "Noto Serif SC", "Songti SC", serif';
  const statusStr = wish.isSample
    ? '✨ 点击拆开预览（系统示例信）'
    : (wish.locked ? '🔒 1月1日 00:00 自动启封' : '✨ 点击亲启好友新年祝福');
  ctx.fillText(statusStr, cx, h * 0.87);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uWLantern;
  uniform float uWGalaxy;
  uniform float uWMoon;
  uniform float uDimFactor;
  uniform float uBurst;

  attribute vec3 aPosLantern;
  attribute vec3 aPosGalaxy;
  attribute vec3 aPosMoon;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aRole; // 0=structure, 1=tassel, 2=candle/sparks, 3=skyLantern, 4=ribbon

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = aPosLantern * uWLantern + aPosGalaxy * uWGalaxy + aPosMoon * uWMoon;

    // Dramatic supernova-style radial explosion + spiral vortex on scatter!
    float transitionAmt = 1.0 - max(uWLantern, max(uWGalaxy, uWMoon));
    float burstWave = uBurst * (0.65 + 0.35 * sin(aPhase * 18.0));
    vec3 radialDir = normalize(pos + vec3(0.001, 0.001, 0.001));
    pos += radialDir * burstWave * (2.6 + fract(aPhase * 9.7) * 3.8);

    float swirlAngle = (transitionAmt * 3.4 + uBurst * 1.8) * (0.65 + 0.35 * sin(aPhase * 3.7));
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos.y += sin(aPhase * 6.283 + uTime * 2.8) * (transitionAmt * 0.95 + uBurst * 1.1);

    if (aRole > 0.5 && aRole < 1.5 && uWLantern > 0.1) {
      // Swaying palace tassels & corner pendants
      float swayDepth = max(0.0, (-pos.y - 2.6) * 0.25 + max(0.0, 2.5 - pos.y) * 0.06);
      pos.x += sin(uTime * 1.9 + aPhase * 4.5) * 0.14 * swayDepth * uWLantern;
      pos.z += cos(uTime * 1.5 + aPhase * 3.2) * 0.10 * swayDepth * uWLantern;
    } else if (aRole > 1.5 && aRole < 2.5) {
      // Rising radiant candle embers & golden sparks
      float rise = fract(aPhase + uTime * 0.22);
      pos.y += (rise - 0.5) * 0.75 * uWLantern;
      pos.x += sin(uTime * 3.5 + aPhase * 14.0) * 0.08;
      pos.z += cos(uTime * 3.1 + aPhase * 11.0) * 0.08;
    } else if (aRole > 3.5 && uWLantern > 0.1) {
      // Flowing helical golden silk ribbons orbiting the lantern
      float a = uTime * 0.55;
      float rc = cos(a);
      float rs = sin(a);
      pos.xz = mat2(rc, -rs, rs, rc) * pos.xz;
      pos.y += sin(uTime * 1.6 + aPhase * 12.0) * 0.14 * uWLantern;
    }

    if (uWGalaxy > 0.05) {
      float drift = mod(uTime * 0.26 + aPhase * 15.0, 15.0) - 7.5;
      float lift = (aRole > 2.5 && aRole < 3.5) ? (drift * 0.38) : (sin(uTime * 0.7 + aPhase * 6.28) * 0.22);
      pos.y += lift * uWGalaxy;
    }

    if (uWMoon > 0.05) {
      pos *= 1.0 + sin(uTime * 1.2 + aPhase * 6.28) * 0.015 * uWMoon;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.62 + 0.38 * sin(uTime * (2.2 + fract(aPhase * 7.3) * 3.2) + aPhase * 25.0);
    float burstSizeBoost = 1.0 + uBurst * (0.95 + 0.75 * fract(aPhase * 5.3));
    float depthScale = 230.0 / max(1.5, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPixelRatio * depthScale * (0.85 + 0.24 * twinkle) * burstSizeBoost, 1.4, 42.0);

    // Brilliant pearl-gold & celadon diamond shimmer during explosion
    vec3 burstTint = mix(vec3(1.0, 0.92, 0.68), vec3(0.55, 0.94, 1.0), fract(aPhase * 11.3));
    vColor = mix(aColor, burstTint, uBurst * 0.65);
    vAlpha = min(1.0, (twinkle + uBurst * 0.45)) * (1.0 - uDimFactor * 0.62);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 22.0);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 2.0) * 0.75;
    float intensity = core + halo;

    vec3 finalColor = mix(vColor, vec3(1.0, 0.98, 0.9), core * 0.6);
    gl_FragColor = vec4(finalColor, intensity * vAlpha);
  }
`;

export class LanternScene {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.mode = 'lantern'; // 'lantern' | 'galaxy' | 'moon'
    this.view = 'exterior'; // 'exterior' | 'carriage' | 'gallery'
    this.weights = { lantern: 1, galaxy: 0, moon: 0 };
    this.targetWeights = { lantern: 1, galaxy: 0, moon: 0 };

    this.rotationY = 0;
    this.rotationVelocity = 0.0022;
    this.baseSpinSpeed = 0.0022;
    this.tiltX = 0.06;
    this.targetTiltX = 0.06;

    this.focusedIndex = -1;
    this.galleryIndex = 0;
    this.dimFactor = 0;
    this.burstEnergy = 0;
    this.carriageHovered = false;

    this.memories = DEFAULT_MEMORIES.map((m) => ({ ...m }));
    this.photoCards = [];
    this.envelopeMeshes = [];
    this.hoveredEnvelopeIdx = -1;

    // Camera targets for exterior, carriage, and quiet 3D photo gallery space
    this.extCamPos = new THREE.Vector3(0.8, 0.25, 14.8);
    this.extLookAt = new THREE.Vector3(0.8, -0.05, 0);
    this.carriageWorldPos = new THREE.Vector3(6.2, -1.25, -0.4);
    this.inCamPos = new THREE.Vector3(6.2, -0.55, 2.55);
    this.inLookAt = new THREE.Vector3(6.2, -0.55, -2.5);
    this.galCamPos = new THREE.Vector3(-1.05, 0.15, 7.6);
    this.galLookAt = new THREE.Vector3(-1.05, 0.15, 0);
    this.currentLookAt = this.extLookAt.clone();

    this._initThree();
    this._buildSkyDome();
    this._buildAmbientStars();
    this._buildRippleWaterFloor();
    this._buildDistantSkyLanterns();
    this._buildDriftingPetals();
    this._buildDistantFireworks();
    this._buildLanternParticles();
    this._buildCandleGlow();
    this._buildPhotoRing();
    this._buildStarlightCarriage();
    this._buildCarriageInterior();
    this._buildLuminousKoi();
    this._bindResize();

    this.clock = new THREE.Clock();
    this._animate();
  }

  _initThree() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x090d1a, 0.018);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 120);
    this.camera.position.copy(this.extCamPos);
    this.camera.lookAt(this.extLookAt);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    // Restrained Cinema-Grade Bloom (crisp sparkle only, zero muddy yellow washout!)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.36, 0.58);
    this.composer.addPass(this.bloomPass);

    // Real 3D Cinematic Lighting for PBR Glazed Porcelain, Burnished Gold & Lacquer
    this.scene.add(new THREE.AmbientLight(0x3a486e, 0.9));

    const moonKey = new THREE.DirectionalLight(0xcbe0ff, 1.35);
    moonKey.position.set(-8, 12, 9);
    this.scene.add(moonKey);

    const warmRim = new THREE.DirectionalLight(0xffb86b, 1.1);
    warmRim.position.set(10, 4, -6);
    this.scene.add(warmRim);

    // Master rotating lantern group (shifted slightly left to frame carriage on the right)
    this.rootGroup = new THREE.Group();
    this.rootGroup.position.set(-1.05, 0.15, 0);
    this.scene.add(this.rootGroup);

    // Warm internal candlelight illuminating the lantern & charms from within!
    this.lanternInnerLight = new THREE.PointLight(0xffa94d, 4.2, 11, 1.6);
    this.lanternInnerLight.position.set(0, 0.2, 0);
    this.rootGroup.add(this.lanternInnerLight);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
  }

  /**
   * 3D Atmospheric Sky Dome (敦煌星夜 · 玄青黛蓝 + 石青流云 + 宫墙暗绛暮色)
   * Rendered inside Three.js so EffectComposer preserves the rich painted night sky!
   */
  _buildSkyDome() {
    const geo = new THREE.SphereGeometry(68, 32, 24);
    this.skyUniforms = { uTime: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec3 d = normalize(vWorldDir);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);

          // Rich Oriental Night Gradient: Lapis Indigo Zenith -> Twilight Teal -> Warm Palace Horizon
          vec3 zenith = vec3(0.025, 0.045, 0.115);
          vec3 midSky = vec3(0.065, 0.095, 0.185);
          vec3 horizon = vec3(0.165, 0.082, 0.112);

          vec3 col = mix(horizon, midSky, smoothstep(0.32, 0.62, h));
          col = mix(col, zenith, smoothstep(0.58, 0.92, h));

          // Seamless 3D sky noise (eliminates atan vertical seam!)
          vec2 uv = d.xy * 2.2 + vec2(d.z * 0.65, -d.z * 0.45);
          float n1 = noise(uv * 1.4 + vec2(uTime * 0.02, 0.0));
          float n2 = noise(uv * 2.8 - vec2(uTime * 0.015, uTime * 0.01));
          float wisp = smoothstep(0.42, 0.85, n1 * 0.6 + n2 * 0.4);

          vec3 celadonMist = vec3(0.06, 0.20, 0.26);
          vec3 warmGlow = vec3(0.22, 0.09, 0.11);
          col += celadonMist * wisp * 0.28 * smoothstep(0.32, 0.72, h);
          col += warmGlow * (1.0 - smoothstep(0.32, 0.65, h)) * 0.24 * n1;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(geo, mat);
    this.scene.add(this.skyDome);
  }

  /**
   * Dreamlike Glowing Ripple Pond beneath the Palace Lantern & Carriage (星河水镜涟漪)
   */
  _buildRippleWaterFloor() {
    const geo = new THREE.PlaneGeometry(36, 36, 1, 1);
    this.waterUniforms = { uTime: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: this.waterUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          // Two ripple centers: under Palace Lantern (-0.12, 0) and under Carriage (+0.32, 0)
          float d1 = length(p - vec2(-0.08, 0.0));
          float d2 = length(p - vec2(0.36, 0.02));

          float r1 = sin(d1 * 34.0 - uTime * 1.8) * 0.5 + 0.5;
          float r2 = sin(d2 * 40.0 - uTime * 2.1) * 0.5 + 0.5;

          float ring1 = pow(r1, 6.0) * exp(-d1 * 3.8);
          float ring2 = pow(r2, 6.0) * exp(-d2 * 5.2);

          vec3 gold = vec3(0.88, 0.68, 0.36);
          vec3 teal = vec3(0.28, 0.68, 0.65);
          vec3 col = gold * (ring1 * 0.55 + ring2 * 0.45) + teal * (exp(-d1 * 2.6) * 0.14);

          float edgeFade = smoothstep(0.95, 0.25, length(p));
          gl_FragColor = vec4(col, (ring1 * 0.45 + ring2 * 0.38 + 0.06) * edgeFade);
        }
      `,
    });
    this.waterFloor = new THREE.Mesh(geo, mat);
    this.waterFloor.rotation.x = -Math.PI * 0.5;
    this.waterFloor.position.set(0.8, -4.75, 0);
    this.scene.add(this.waterFloor);
  }

  /**
   * 26 Distant Rising Miniature Kongming Sky Lanterns for Deep Night Background Layer
   */
  _buildDistantSkyLanterns() {
    this.bgLanterns = [];
    const lanternTex = createGlowSpriteTexture(
      'rgba(255, 240, 200, 0.92)',
      'rgba(242, 148, 62, 0.48)',
      'rgba(220, 80, 35, 0)'
    );

    for (let i = 0; i < 26; i++) {
      const mat = new THREE.SpriteMaterial({
        map: lanternTex,
        transparent: true,
        opacity: 0.42 + Math.random() * 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const s = 0.42 + Math.random() * 0.55;
      sp.scale.set(s * 0.78, s * 1.12, 1);
      sp.position.set(
        (Math.random() - 0.5) * 32,
        -6 + Math.random() * 14,
        -8 - Math.random() * 16
      );
      this.scene.add(sp);
      this.bgLanterns.push({
        sprite: sp,
        speed: 0.18 + Math.random() * 0.24,
        swayPhase: Math.random() * Math.PI * 2,
        baseX: sp.position.x,
      });
    }
  }

  /**
   * Drifting 3D Plum Blossom Petals & Gold Snow Motes (寒梅花瓣与金雪微尘)
   */
  _buildDriftingPetals() {
    const count = 180;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cPink = new THREE.Color('#f7a8b8');
    const cRed = new THREE.Color('#e05d52');
    const cGold = new THREE.Color('#ffe0a3');
    const cTeal = new THREE.Color('#7ee0d6');
    const tmp = new THREE.Color();

    this.petalSeeds = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 14;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      const r = Math.random();
      if (r < 0.42) tmp.copy(cPink);
      else if (r < 0.62) tmp.copy(cRed);
      else if (r < 0.85) tmp.copy(cGold);
      else tmp.copy(cTeal);

      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;

      this.petalSeeds.push({
        vy: 0.22 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.petals = new THREE.Points(geo, mat);
    this.scene.add(this.petals);
  }

  /**
   * Grand Imperial New Year Fireworks Show (6 multi-stage chrysanthemum & golden willow bursts!)
   * + 3D Shockwave Halo Ring for dazzling particle explosions
   */
  _buildDistantFireworks() {
    this.fireworks = [];
    const palettes = [
      [new THREE.Color('#ffe08c'), new THREE.Color('#ff5f4d'), new THREE.Color('#fff7df')], // 鎏金朱砂
      [new THREE.Color('#63ebd9'), new THREE.Color('#80b8ff'), new THREE.Color('#e8fbff')], // 石青琉璃
      [new THREE.Color('#ff9eb8'), new THREE.Color('#ffd480'), new THREE.Color('#fff0f5')], // 绯红寒梅
      [new THREE.Color('#c89eff'), new THREE.Color('#6ee8d8'), new THREE.Color('#fff5ff')], // 紫霞星河
      [new THREE.Color('#ffd36b'), new THREE.Color('#ff8c42'), new THREE.Color('#fff8d6')], // 炽金打铁花
      [new THREE.Color('#78d8ff'), new THREE.Color('#ff7ea5'), new THREE.Color('#ffffff')], // 幻彩银花
    ];

    const origins = [
      new THREE.Vector3(-6.8, 3.6, -7.8),
      new THREE.Vector3(7.6, 4.0, -8.5),
      new THREE.Vector3(-2.6, 4.8, -9.8),
      new THREE.Vector3(3.4, 4.6, -9.2),
      new THREE.Vector3(-8.2, 2.5, -8.4),
      new THREE.Vector3(9.0, 2.8, -8.8),
    ];

    const fwSparkTex = createGlowSpriteTexture(
      'rgba(255, 255, 255, 1.0)',
      'rgba(255, 240, 200, 0.75)',
      'rgba(255, 200, 120, 0.0)'
    );

    for (let f = 0; f < 6; f++) {
      const pCount = 220;
      const pos = new Float32Array(pCount * 3);
      const col = new Float32Array(pCount * 3);
      const dirs = [];

      for (let i = 0; i < pCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const isInner = i < 65;
        const speed = isInner ? (0.9 + Math.random() * 0.8) : (2.2 + Math.random() * 1.9);
        dirs.push(new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed
        ));
        const pal = palettes[f];
        const c = isInner ? pal[2] : pal[i % 2];
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.48,
        map: fwSparkTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const pts = new THREE.Points(geo, mat);
      this.scene.add(pts);

      // Brief bright detonation flash sprite at burst center
      const flashMat = new THREE.SpriteMaterial({
        map: fwSparkTex,
        color: palettes[f][0],
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const flash = new THREE.Sprite(flashMat);
      flash.position.copy(origins[f]);
      flash.scale.set(2.4, 2.4, 1);
      this.scene.add(flash);

      this.fireworks.push({
        pts,
        mat,
        flash,
        flashMat,
        dirs,
        origin: origins[f],
        age: f * 0.95,
        cycle: 5.4,
      });
    }

    // Expanding Golden Energy Shockwave Ring triggered on starlight explosion!
    const ringGeo = new THREE.RingGeometry(0.85, 1.0, 64);
    this.shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xffe49e,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shockwaveRing = new THREE.Mesh(ringGeo, this.shockwaveMat);
    this.shockwaveRing.position.set(-1.05, 0.15, 0);
    this.scene.add(this.shockwaveRing);
  }

  /**
   * Two Graceful Swimming 3D Luminous Koi / 游弋发光锦鲤鱼灯 weaving around the Lantern & Carriage
   */
  _buildLuminousKoi() {
    this.kois = [];
    const koiConfigs = [
      { primary: '#e8523f', secondary: '#ffdf9e', orbitRx: 6.8, orbitRz: 4.6, yBase: 1.55, speed: 0.42, offset: 0 },
      { primary: '#4fd1c5', secondary: '#fff2d6', orbitRx: 5.6, orbitRz: 3.9, yBase: -1.85, speed: -0.36, offset: Math.PI },
    ];

    for (const cfg of koiConfigs) {
      const pCount = 340;
      const pos = new Float32Array(pCount * 3);
      const col = new Float32Array(pCount * 3);
      const bodyLocal = [];
      const c1 = new THREE.Color(cfg.primary);
      const c2 = new THREE.Color(cfg.secondary);
      const tmp = new THREE.Color();

      for (let i = 0; i < pCount; i++) {
        // t = 0 (nose) -> 1 (flowing split tail fin)
        const t = Math.random();
        let lx = 0, ly = 0, lz = 0;
        if (t < 0.68) {
          // Sleek fish torso
          const u = t / 0.68;
          const profile = Math.sin(Math.pow(u, 0.7) * Math.PI);
          const a = Math.random() * Math.PI * 2;
          lx = (0.5 - u) * 1.35;
          ly = Math.sin(a) * profile * 0.24;
          lz = Math.cos(a) * profile * 0.16;
          tmp.copy(c1).lerp(c2, u * 0.55 + Math.random() * 0.25);
        } else {
          // Flowing translucent silk tail fin
          const u = (t - 0.68) / 0.32;
          const lobe = Math.random() < 0.5 ? 1 : -1;
          lx = -0.68 - u * 0.85;
          ly = lobe * (0.08 + u * 0.42) + (Math.random() - 0.5) * 0.12;
          lz = (Math.random() - 0.5) * (0.08 + u * 0.18);
          tmp.copy(c2).lerp(c1, 0.35);
        }
        bodyLocal.push({ x: lx, y: ly, z: lz, t });
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.105,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pts = new THREE.Points(geo, mat);
      this.scene.add(pts);
      this.kois.push({ pts, bodyLocal, cfg });
    }
  }

  _buildAmbientStars() {
    const count = 650;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe2a8,
      size: 0.09,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bgStars = new THREE.Points(geom, mat);
    this.scene.add(this.bgStars);
  }

  _buildCandleGlow() {
    // Subtle, delicate inner candlelight core (small & restrained, never washes out the lantern!)
    const tex = createGlowSpriteTexture('rgba(255,246,220,0.65)', 'rgba(235,165,75,0.22)', 'rgba(200,110,30,0)');
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.candleHalo = new THREE.Sprite(mat);
    this.candleHalo.scale.set(1.85, 2.35, 1);
    this.candleHalo.position.set(0, 0.1, 0);
    this.rootGroup.add(this.candleHalo);
  }

  _buildLanternParticles() {
    const COUNT = 30000;
    const posLantern = new Float32Array(COUNT * 3);
    const posGalaxy = new Float32Array(COUNT * 3);
    const posMoon = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    const roles = new Float32Array(COUNT);

    const cGold = new THREE.Color('#f5cf84');       // Champagne gold
    const cWarmWhite = new THREE.Color('#fff9eb'); // Crisp diamond pearl
    const cAmber = new THREE.Color('#e08b44');     // Warm glazed amber
    const cCinnabar = new THREE.Color('#e84d3d');  // Imperial cinnabar ruby
    const cJade = new THREE.Color('#56d6c6');      // Cloisonné celadon turquoise
    const cSapphire = new THREE.Color('#78b4ff');  // Starlight lapis blue
    const cTemp = new THREE.Color();

    const skyLanternCenters = [];
    for (let k = 0; k < 48; k++) {
      const angle = (k / 48) * Math.PI * 2 + Math.random() * 0.5;
      const radius = 3.2 + Math.random() * 7.8;
      skyLanternCenters.push({
        x: Math.cos(angle) * radius,
        y: (Math.random() - 0.5) * 8.4,
        z: Math.sin(angle) * radius - 1.0,
        scale: 0.25 + Math.random() * 0.24,
      });
    }

    const sides = 6;
    const rTopBody = 2.54;
    const rBotBody = 2.08;
    const yTopBody = 2.26;
    const yBotBody = -1.94;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const u = i / COUNT;
      phases[i] = Math.random();

      let lx = 0, ly = 0, lz = 0;
      let role = 0;
      let size = 0.068 + Math.random() * 0.068;

      if (u < 0.055) {
        // Exquisite Multi-Bead Golden Lotus Crown Finial (宝顶金刹)
        const t = Math.random();
        const a = Math.random() * Math.PI * 2;
        const r = Math.abs(Math.sin(t * Math.PI * 2.5)) * (0.42 * (1.0 - t * 0.72)) + 0.03;
        lx = Math.cos(a) * r;
        ly = 4.25 + t * 1.3;
        lz = Math.sin(a) * r;
        cTemp.copy(cWarmWhite).lerp(cGold, 0.35);
        size = 0.075 + Math.random() * 0.065;
      } else if (u < 0.175) {
        // Upper Pavilion Sweeping Hexagonal Eaves (上层重檐翘角)
        const side = Math.floor(Math.random() * sides);
        const a0 = (side / sides) * Math.PI * 2;
        const a1 = ((side + 1) / sides) * Math.PI * 2;
        const t = Math.random();
        const r = 0.32 + (2.12 - 0.32) * Math.pow(t, 0.92);
        const yCurve = 4.32 - 0.94 * Math.pow(t, 0.72) + Math.pow(t, 4.1) * 0.4;
        const kind = Math.random();
        if (kind < 0.56) {
          // Crisp dense golden ridge beam
          lx = Math.cos(a0) * r + (Math.random() - 0.5) * 0.025;
          lz = Math.sin(a0) * r + (Math.random() - 0.5) * 0.025;
          ly = yCurve + (Math.random() - 0.5) * 0.025;
          cTemp.copy(cWarmWhite).lerp(cGold, 0.25);
          size = 0.085 + Math.random() * 0.06;
        } else if (kind < 0.75) {
          // Sweeping eave outer rim
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * 2.12;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * 2.12;
          ly = 3.78 - Math.sin(et * Math.PI) * 0.14;
          cTemp.copy(cGold).lerp(cWarmWhite, 0.45);
          size = 0.08 + Math.random() * 0.05;
        } else {
          // Delicate celadon-gold glazed roof tiles
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * r;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * r;
          ly = yCurve - Math.sin(et * Math.PI) * 0.08 * t;
          cTemp.copy(cJade).lerp(cGold, Math.random() * 0.55);
          size = 0.055 + Math.random() * 0.045;
        }
      } else if (u < 0.36) {
        // Main Grand Sweeping Hexagonal Palace Eaves + Upper Clerestory (主层六角飞檐 + 上层小灯阁)
        const side = Math.floor(Math.random() * sides);
        const a0 = (side / sides) * Math.PI * 2;
        const a1 = ((side + 1) / sides) * Math.PI * 2;
        const t = Math.random();
        const r = 1.44 + (3.58 - 1.44) * Math.pow(t, 0.92);
        const yCurve = 3.22 - 1.08 * Math.pow(t, 0.72) + Math.pow(t, 4.1) * 0.55;
        const kind = Math.random();
        if (kind < 0.46) {
          // Crisp golden corner ridge + jewel orb at tip
          lx = Math.cos(a0) * r + (Math.random() - 0.5) * 0.03;
          lz = Math.sin(a0) * r + (Math.random() - 0.5) * 0.03;
          ly = yCurve + (Math.random() - 0.5) * 0.03;
          cTemp.copy(cWarmWhite).lerp(cGold, 0.28);
          size = t > 0.94 ? (0.18 + Math.random() * 0.1) : (0.09 + Math.random() * 0.06);
        } else if (kind < 0.66) {
          // Glowing upturned outer eave curve
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * 3.58;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * 3.58;
          ly = 2.69 - Math.sin(et * Math.PI) * 0.24;
          cTemp.copy(cGold).lerp(cWarmWhite, 0.4);
          size = 0.085 + Math.random() * 0.055;
        } else if (kind < 0.80) {
          // Upper clerestory glowing ribs between the two eaves
          const uy = 2.9 + Math.random() * 0.78;
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * 1.48;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * 1.48;
          ly = uy;
          cTemp.copy(cAmber).lerp(cGold, 0.6);
          size = 0.065 + Math.random() * 0.045;
        } else {
          // Shimmering celadon-gold roof surface
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * r;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * r;
          ly = yCurve - Math.sin(et * Math.PI) * 0.14 * t;
          cTemp.copy(Math.random() < 0.5 ? cJade : cGold).lerp(cAmber, Math.random() * 0.45);
          size = 0.055 + Math.random() * 0.05;
        }
      } else if (u < 0.60) {
        // Tapered Royal Hexagonal Lantern Body: 6 Crisp Pillars + Moon-Window Lattice + Glowing Silk Mist
        const side = Math.floor(Math.random() * sides);
        const a0 = (side / sides) * Math.PI * 2;
        const a1 = ((side + 1) / sides) * Math.PI * 2;
        const yt = Math.random(); // 0 = bottom, 1 = top
        const y = yBotBody + yt * (yTopBody - yBotBody);
        const bodyR = rBotBody + yt * (rTopBody - rBotBody);
        const kind = Math.random();

        if (kind < 0.30) {
          // Crisp tapered golden corner pillar
          lx = Math.cos(a0) * bodyR + (Math.random() - 0.5) * 0.025;
          lz = Math.sin(a0) * bodyR + (Math.random() - 0.5) * 0.025;
          ly = y;
          cTemp.copy(cWarmWhite).lerp(cGold, 0.3);
          size = 0.088 + Math.random() * 0.055;
        } else if (kind < 0.54) {
          // Upper & lower carved Chinese fretwork frieze bands
          const isTop = Math.random() < 0.5;
          const ringY = isTop ? yTopBody : yBotBody;
          const ringR = isTop ? rTopBody : rBotBody;
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * ringR;
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * ringR;
          ly = ringY + Math.sin(et * Math.PI * 10.0) * 0.12;
          cTemp.copy(cGold).lerp(cCinnabar, 0.32);
          size = 0.075 + Math.random() * 0.05;
        } else if (kind < 0.72) {
          // Glowing Moon-Window ring (月洞花窗) on each of the 6 facets!
          const wa = Math.random() * Math.PI * 2;
          const wr = 0.78;
          const localU = 0.5 + Math.cos(wa) * 0.32;
          const localY = (yBotBody + yTopBody) * 0.5 + Math.sin(wa) * wr;
          const localYt = (localY - yBotBody) / (yTopBody - yBotBody);
          const localR = rBotBody + localYt * (rTopBody - rBotBody);
          lx = (Math.cos(a0) * (1 - localU) + Math.cos(a1) * localU) * localR;
          lz = (Math.sin(a0) * (1 - localU) + Math.sin(a1) * localU) * localR;
          ly = localY;
          cTemp.copy(cGold).lerp(cWarmWhite, 0.45);
          size = 0.07 + Math.random() * 0.045;
        } else {
          // Airy, jewel-like translucent silk dust (warm amber + subtle celadon)
          const et = Math.random();
          lx = (Math.cos(a0) * (1 - et) + Math.cos(a1) * et) * (bodyR - 0.04);
          lz = (Math.sin(a0) * (1 - et) + Math.sin(a1) * et) * (bodyR - 0.04);
          ly = y;
          cTemp.copy(Math.random() < 0.35 ? cJade : cAmber).lerp(cGold, Math.random() * 0.6);
          size = 0.05 + Math.random() * 0.045;
        }
      } else if (u < 0.69) {
        // Delicate Inner Candlelight Core & Rising Golden Sparks
        role = 2;
        const t = Math.random();
        const a = Math.random() * Math.PI * 2;
        const r = Math.pow(Math.random(), 1.8) * (0.48 * (1.0 - t * 0.45));
        lx = Math.cos(a) * r;
        ly = -1.35 + t * 2.85;
        lz = Math.sin(a) * r;
        cTemp.copy(cWarmWhite).lerp(cAmber, t * 0.75);
        size = 0.065 + Math.random() * 0.085;
      } else if (u < 0.78) {
        // 12-Petal Blooming Lotus Pedestal Base (12 瓣流光莲花托座)
        const t = Math.random();
        const a = Math.random() * Math.PI * 2;
        const petalWave = Math.abs(Math.sin(a * 6.0)) * 0.36 * Math.sin(t * Math.PI);
        const r = rBotBody * (1.0 - t * 0.82) + petalWave;
        lx = Math.cos(a) * r;
        ly = yBotBody - t * 1.15;
        lz = Math.sin(a) * r;
        cTemp.copy(cGold).lerp(cCinnabar, 0.3 + t * 0.25);
        size = 0.072 + Math.random() * 0.055;
      } else if (u < 0.87) {
        // 6 Corner Glowing Ruby Pendant Lanterns + Flowing Silk Tassels + 3 Luminous Tanghulu Charms!
        role = 1;
        const side = Math.floor(Math.random() * sides);
        const a0 = (side / sides) * Math.PI * 2;
        const t = Math.random();
        const cx = Math.cos(a0) * 3.54;
        const cz = Math.sin(a0) * 3.54;
        if (side % 2 === 0 && t < 0.62) {
          // Ethereal glowing 4-berry Tanghulu charm (流光冰糖葫芦挂饰!)
          const berryIdx = Math.floor((t / 0.62) * 4);
          const ba = Math.random() * Math.PI * 2;
          const bphi = Math.acos(2 * Math.random() - 1);
          const br = 0.135;
          lx = cx + Math.sin(bphi) * Math.cos(ba) * br;
          lz = cz + Math.sin(bphi) * Math.sin(ba) * br;
          ly = 2.38 - berryIdx * 0.29 + Math.cos(bphi) * br;
          cTemp.copy(cCinnabar).lerp(cWarmWhite, Math.random() < 0.22 ? 0.8 : 0.15);
          size = 0.085 + Math.random() * 0.055;
        } else if (t < 0.42) {
          // Glowing ruby pearl lantern pendant
          const ba = Math.random() * Math.PI * 2;
          const bt = t / 0.42;
          const br = 0.2 * Math.sin(bt * Math.PI);
          lx = cx + Math.cos(ba) * br;
          lz = cz + Math.sin(ba) * br;
          ly = 2.52 - bt * 0.52;
          cTemp.copy(cCinnabar).lerp(cGold, 0.35);
          size = 0.09 + Math.random() * 0.06;
        } else {
          // Flowing corner cinnabar-gold tassel
          const tt = (t - 0.42) / 0.58;
          lx = cx + (Math.random() - 0.5) * (0.03 + tt * 0.09);
          lz = cz + (Math.random() - 0.5) * (0.03 + tt * 0.09);
          ly = 1.98 - tt * 1.48;
          cTemp.copy(cCinnabar).lerp(cGold, tt * 0.68);
          size = 0.065 + Math.random() * 0.045;
        }
      } else if (u < 0.93) {
        // Grand Central Jade Peace Knot + Cinnabar-Gold Silk Tassel
        role = 1;
        const t = Math.random();
        const a = Math.random() * Math.PI * 2;
        if (t < 0.22) {
          // Glowing celadon jade peace ring (青玉平安扣)
          const tr = 0.26 + (Math.random() - 0.5) * 0.06;
          lx = Math.cos(a) * tr;
          ly = -3.32 + Math.sin(a) * tr;
          lz = (Math.random() - 0.5) * 0.06;
          cTemp.copy(cJade).lerp(cWarmWhite, 0.35);
          size = 0.085 + Math.random() * 0.05;
        } else {
          const tt = (t - 0.22) / 0.78;
          const r = 0.04 + tt * 0.24;
          lx = Math.cos(a) * r;
          ly = -3.55 - tt * 1.65;
          lz = Math.sin(a) * r;
          cTemp.copy(cCinnabar).lerp(cGold, tt > 0.65 ? 0.85 : 0.28);
          size = 0.075 + Math.random() * 0.05;
        }
      } else {
        // Dual Swirling Celestial Silk Ribbons (石青琉璃 + 香槟金双色流光飘带)
        role = 4;
        const strand = i % 2 === 0 ? 0 : Math.PI;
        const t = Math.random();
        const angle = strand + t * Math.PI * 4.2;
        const radius = 3.25 + Math.sin(t * Math.PI) * 1.15 + (Math.random() - 0.5) * 0.18;
        lx = Math.cos(angle) * radius;
        ly = -3.4 + t * 7.8 + (Math.random() - 0.5) * 0.14;
        lz = Math.sin(angle) * radius;
        cTemp.copy(i % 2 === 0 ? cGold : cJade).lerp(i % 2 === 0 ? cWarmWhite : cSapphire, 0.35);
        size = 0.08 + Math.random() * 0.085;
      }

      posLantern[i3] = lx;
      posLantern[i3 + 1] = ly;
      posLantern[i3 + 2] = lz;

      // 2. KONGMING SKY LANTERN GALAXY
      if (i < skyLanternCenters.length * 140) {
        const kIdx = Math.floor(i / 140);
        const c = skyLanternCenters[kIdx];
        const lt = Math.random();
        const la = Math.random() * Math.PI * 2;
        const lr = c.scale * (0.45 + 0.55 * Math.sin(lt * Math.PI * 0.85));
        posGalaxy[i3] = c.x + Math.cos(la) * lr;
        posGalaxy[i3 + 1] = c.y + (lt - 0.5) * c.scale * 2.2;
        posGalaxy[i3 + 2] = c.z + Math.sin(la) * lr;
        if (role === 0) role = 3;
      } else {
        const arm = (i % 3) * ((Math.PI * 2) / 3);
        const dist = 1.6 + Math.pow(Math.random(), 0.72) * 11.2;
        const spiralA = arm + dist * 0.55 + (Math.random() - 0.5) * 1.4;
        posGalaxy[i3] = Math.cos(spiralA) * dist;
        posGalaxy[i3 + 1] = (Math.random() - 0.5) * (7.5 - dist * 0.3);
        posGalaxy[i3 + 2] = Math.sin(spiralA) * dist;
      }

      // 3. FULL MOON & GOLDEN ORBIT RINGS
      if (u < 0.66) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 2.75 + (Math.random() - 0.5) * 0.09;
        posMoon[i3] = r * Math.sin(phi) * Math.cos(theta);
        posMoon[i3 + 1] = r * Math.cos(phi);
        posMoon[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      } else if (u < 0.9) {
        const ringIdx = i % 2 === 0 ? 1 : -1;
        const a = Math.random() * Math.PI * 2;
        const r = 3.7 + Math.random() * 1.05;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const tilt = ringIdx * 0.44;
        posMoon[i3] = x;
        posMoon[i3 + 1] = z * Math.sin(tilt) + (Math.random() - 0.5) * 0.14;
        posMoon[i3 + 2] = z * Math.cos(tilt);
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = 4.9 + Math.random() * 3.8;
        posMoon[i3] = Math.cos(a) * r;
        posMoon[i3 + 1] = (Math.random() - 0.5) * 4.8;
        posMoon[i3 + 2] = Math.sin(a) * r;
      }

      colors[i3] = cTemp.r;
      colors[i3 + 1] = cTemp.g;
      colors[i3 + 2] = cTemp.b;
      sizes[i] = size;
      roles[i] = role;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(posLantern, 3));
    geometry.setAttribute('aPosLantern', new THREE.BufferAttribute(posLantern, 3));
    geometry.setAttribute('aPosGalaxy', new THREE.BufferAttribute(posGalaxy, 3));
    geometry.setAttribute('aPosMoon', new THREE.BufferAttribute(posMoon, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uWLantern: { value: 1.0 },
      uWGalaxy: { value: 0.0 },
      uWMoon: { value: 0.0 },
      uDimFactor: { value: 0.0 },
      uBurst: { value: 0.0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: this.particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geometry, material);
    this.rootGroup.add(this.particles);
  }

  /**
   * Sculpted Translucent Imperial Glazed Palace Lantern (精雕半透琉璃宫灯实体层)
   * Gives the lantern museum-grade craftsmanship, smooth curved eaves, Chinese lattice fretwork,
   * and warm internal candlelight refraction; dissolves smoothly when morphing to Galaxy/Moon!
   */
  _buildLanternCraftMesh() {
    this.craftGroup = new THREE.Group();
    this.rootGroup.add(this.craftGroup);

    this.craftUniforms = {
      uTime: { value: 0 },
      uAlpha: { value: 1.0 },
    };

    // 1. Translucent Painted Silk / Glazed Hexagonal Lantern Drum with Chinese Lattice Fretwork
    const silkMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: this.craftUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uAlpha;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          // 6 hexagonal faces: faceUv in [0, 1] per facet
          vec2 fUv = vec2(fract(vUv.x * 6.0), vUv.y);
          vec2 c = abs(fUv - 0.5) * 2.0; // 0 at center of panel, 1 at border

          // Warm internal candlelight breathing glow
          float pulse = 0.92 + 0.08 * sin(uTime * 2.6);
          float coreGlow = exp(-dot(c * vec2(0.85, 0.7), c * vec2(0.85, 0.7)) * 2.2) * pulse;

          // Delicate Chinese Palace Moon-Window & Lattice Fretwork (故宫月洞花窗 + 菱花窗棂)
          float outerBorder = step(0.89, max(c.x, c.y));
          float innerBorder = step(0.79, max(c.x, c.y)) * (1.0 - step(0.83, max(c.x, c.y)));
          // Subtle diagonal diamond silk lattice in upper/lower frieze bands
          float bandMask = step(0.66, c.y) * (1.0 - outerBorder);
          float diag = abs(fract((fUv.x * 5.0 + fUv.y * 5.0)) - 0.5) + abs(fract((fUv.x * 5.0 - fUv.y * 5.0)) - 0.5);
          float lattice = bandMask * smoothstep(0.15, 0.07, abs(diag - 0.5));
          // Circular moon-window hairline ring in center of each silk panel
          float rCenter = length((fUv - vec2(0.5, 0.5)) * vec2(1.0, 1.38));
          float moonRing = smoothstep(0.025, 0.008, abs(rCenter - 0.34));

          // Fresnel glass rim sheen
          float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPos))), 2.2);

          // Rich, warm imperial amber-crimson silk with subtle jade glaze rim
          vec3 silkWarm = vec3(0.68, 0.38, 0.16);
          vec3 silkDeep = vec3(0.20, 0.07, 0.09);
          vec3 jadeTint = vec3(0.12, 0.36, 0.38);
          vec3 goldFrame = vec3(0.82, 0.62, 0.30);

          vec3 col = mix(silkDeep, silkWarm, coreGlow);
          col = mix(col, jadeTint, fresnel * 0.36);
          float goldMask = clamp(outerBorder * 0.85 + innerBorder * 0.5 + lattice * 0.42 + moonRing * 0.55, 0.0, 1.0);
          col = mix(col, goldFrame, goldMask);
          col += goldFrame * fresnel * 0.24;

          float alpha = (0.24 + coreGlow * 0.18 + outerBorder * 0.45 + innerBorder * 0.2 + lattice * 0.22 + moonRing * 0.24 + fresnel * 0.2) * uAlpha;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    // Tapered Royal Palace Lantern Body (宽肩收腰六角宫灯身，告别呆板直筒！)
    const rTopBody = 2.54;
    const rBotBody = 2.08;
    const yTopBody = 2.26;
    const yBotBody = -1.94;
    const bodyHeight = yTopBody - yBotBody;
    const bodyMidY = (yTopBody + yBotBody) * 0.5;

    const drumGeo = new THREE.CylinderGeometry(rTopBody, rBotBody, bodyHeight, 6, 1, true);
    const drumMesh = new THREE.Mesh(drumGeo, silkMat);
    drumMesh.position.y = bodyMidY;
    drumMesh.rotation.y = Math.PI / 6;
    this.craftGroup.add(drumMesh);

    // Upper Glowing Clerestory Pavilion Drum (上层镂空六角灯阁)
    const upperDrumGeo = new THREE.CylinderGeometry(1.42, 1.52, 0.88, 6, 1, true);
    const upperDrumMesh = new THREE.Mesh(upperDrumGeo, silkMat);
    upperDrumMesh.position.y = 3.02;
    upperDrumMesh.rotation.y = Math.PI / 6;
    this.craftGroup.add(upperDrumMesh);

    // 2. Real PBR Imperial Glazed Ceramic Roof (深度青金琉璃瓦 + 鎏金脊梁)
    const roofMat = new THREE.MeshPhysicalMaterial({
      color: 0x153b46,
      emissive: 0x091c24,
      metalness: 0.38,
      roughness: 0.2,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xdca952,
      emissive: 0x2e1a06,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.55,
      transparent: true,
      opacity: 0.96,
    });

    const rubyMat = new THREE.MeshPhysicalMaterial({
      color: 0xb82820,
      emissive: 0x3b0c08,
      metalness: 0.15,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.94,
    });

    const jadeMat = new THREE.MeshPhysicalMaterial({
      color: 0x28857f,
      emissive: 0x0a2626,
      metalness: 0.15,
      roughness: 0.16,
      clearcoat: 0.95,
      transparent: true,
      opacity: 0.94,
    });

    this.craftPbrMaterials = [roofMat, goldMat, rubyMat, jadeMat];

    // Helper: create curved Chinese hexagonal eaves + 6 sculpted 3D golden ridges & upturned finials!
    const buildImperialRoofTier = (rTop, rBot, yTop, yDrop, curlUp, ridgeRadius) => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const r = rTop + (rBot - rTop) * Math.pow(t, 0.92);
        const y = yTop - yDrop * Math.pow(t, 0.72) + Math.pow(t, 4.1) * curlUp;
        pts.push(new THREE.Vector2(r, y));
      }
      const roofMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 6), roofMat);
      roofMesh.rotation.y = Math.PI / 6;
      this.craftGroup.add(roofMesh);

      // 6 Sculpted 3D Golden Curved Corner Ridges (六道鎏金戗脊 + 翘角宝珠)
      const tipOrbGeo = new THREE.SphereGeometry(ridgeRadius * 2.4, 12, 10);
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        const curvePts = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const r = (rTop + (rBot - rTop) * Math.pow(t, 0.92)) * 1.015;
          const y = yTop - yDrop * Math.pow(t, 0.72) + Math.pow(t, 4.1) * curlUp + 0.035;
          curvePts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
        }
        const curve = new THREE.CatmullRomCurve3(curvePts);
        const ridge = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, ridgeRadius, 8, false), goldMat);
        this.craftGroup.add(ridge);

        // Gleaming golden pearl finial at each upturned eave tip
        const endPt = curvePts[curvePts.length - 1];
        const orb = new THREE.Mesh(tipOrbGeo, goldMat);
        orb.position.copy(endPt).add(new THREE.Vector3(0, ridgeRadius * 1.4, 0));
        this.craftGroup.add(orb);
      }
    };

    // Upper Pavilion Eaves + Main Grand Sweeping Eaves
    buildImperialRoofTier(0.32, 2.08, 4.35, 0.92, 0.38, 0.034);
    buildImperialRoofTier(1.42, 3.55, 3.22, 1.08, 0.54, 0.044);

    // 6 Tapered Golden Corner Pillars + Crimson Corner Brackets (收腰鎏金立柱 + 雀替斗拱) + Mini Ruby Lanterns
    const beadGeo = new THREE.SphereGeometry(0.145, 14, 12);
    const bracketGeo = new THREE.BoxGeometry(0.12, 0.34, 0.56);
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const pTop = new THREE.Vector3(Math.cos(a) * (rTopBody + 0.03), yTopBody + 0.06, Math.sin(a) * (rTopBody + 0.03));
      const pBot = new THREE.Vector3(Math.cos(a) * (rBotBody + 0.03), yBotBody - 0.06, Math.sin(a) * (rBotBody + 0.03));
      const pillarCurve = new THREE.LineCurve3(pBot, pTop);
      const pillar = new THREE.Mesh(new THREE.TubeGeometry(pillarCurve, 4, 0.052, 8, false), goldMat);
      this.craftGroup.add(pillar);

      // Decorative crimson-lacquer bracket under eave corner
      const br = new THREE.Mesh(bracketGeo, rubyMat);
      br.position.set(Math.cos(a) * (rTopBody + 0.22), yTopBody + 0.1, Math.sin(a) * (rTopBody + 0.22));
      br.rotation.y = -a + Math.PI / 2;
      this.craftGroup.add(br);

      // Corner mini glowing ruby pendant lantern under each upturned main eave
      const bead = new THREE.Mesh(beadGeo, rubyMat);
      bead.scale.set(1.0, 1.38, 1.0);
      bead.position.set(Math.cos(a) * 3.52, 2.28, Math.sin(a) * 3.52);
      this.craftGroup.add(bead);
    }

    // Sculpted Upper & Lower Hexagonal Gold Cornice Collars (上下鎏金雕花腰环)
    const topRing = new THREE.Mesh(new THREE.TorusGeometry(rTopBody + 0.03, 0.068, 10, 6), goldMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = yTopBody + 0.04;
    this.craftGroup.add(topRing);

    const botRing = new THREE.Mesh(new THREE.TorusGeometry(rBotBody + 0.03, 0.068, 10, 6), goldMat);
    botRing.rotation.x = Math.PI / 2;
    botRing.position.y = yBotBody - 0.04;
    this.craftGroup.add(botRing);

    // Sculpted Multi-Bead Imperial Lotus Crown Spire at Top (御制鎏金宝顶)
    const finialPts = [
      new THREE.Vector2(0.01, 5.55),
      new THREE.Vector2(0.12, 5.22),
      new THREE.Vector2(0.28, 4.92),
      new THREE.Vector2(0.14, 4.68),
      new THREE.Vector2(0.36, 4.46),
      new THREE.Vector2(0.46, 4.32),
    ];
    const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 18), goldMat);
    this.craftGroup.add(finial);

    // 12-Petal Blooming Sculpted Lotus Pedestal at Bottom (12 瓣立体莲花托座)
    const basePts = [
      new THREE.Vector2(rBotBody + 0.02, yBotBody - 0.05),
      new THREE.Vector2(1.72, -2.35),
      new THREE.Vector2(1.18, -2.58),
      new THREE.Vector2(0.62, -2.88),
      new THREE.Vector2(0.28, -3.08),
    ];
    const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 6), roofMat);
    baseMesh.rotation.y = Math.PI / 6;
    this.craftGroup.add(baseMesh);

    const petalGeo = new THREE.SphereGeometry(0.42, 12, 10);
    for (let p = 0; p < 12; p++) {
      const pa = (p / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, p % 2 === 0 ? goldMat : rubyMat);
      petal.scale.set(0.75, 0.42, 1.35);
      petal.position.set(Math.cos(pa) * 1.55, -2.36, Math.sin(pa) * 1.55);
      petal.rotation.y = -pa + Math.PI / 2;
      petal.rotation.x = 0.42;
      this.craftGroup.add(petal);
    }

    // Carved Celadon Jade Peace Knot (底座下方青玉平安扣)
    const jadeKnot = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 12, 24), jadeMat);
    jadeKnot.position.y = -3.32;
    this.craftGroup.add(jadeKnot);
  }

  /**
   * Exquisite Glazed Chinese New Year Festive Charms orbiting & hanging around the Palace Lantern:
   * - 冰糖葫芦 (Tanghulu glazed hawthorn skewers)
   * - 青瓷白玉汤圆碗 (Celadon Tangyuan bowls)
   * - 朱砂鎏金新年礼盒 (Imperial CNY Gift Boxes with golden ribbons)
   * - 鎏金福袋与金元宝 (Lucky Pouches & Gold Ingots)
   */
  _buildFestiveCharms() {
    this.charmItems = [];
    // Real PBR Materials with true 3D light/shadow volume & glossy lacquer clearcoat (zero flat sticker look!)
    const matCandyRed = new THREE.MeshPhysicalMaterial({
      color: 0xa81c18,
      emissive: 0x240605,
      metalness: 0.08,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.96,
    });
    const matGold = new THREE.MeshPhysicalMaterial({
      color: 0xd4a24e,
      emissive: 0x261606,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.5,
      transparent: true,
      opacity: 0.96,
    });
    const matPearl = new THREE.MeshPhysicalMaterial({
      color: 0xefe3cf,
      emissive: 0x261d12,
      metalness: 0.05,
      roughness: 0.28,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.96,
    });
    const matCeladon = new THREE.MeshPhysicalMaterial({
      color: 0x1d6264,
      emissive: 0x071a1c,
      metalness: 0.18,
      roughness: 0.16,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.95,
    });
    const matLacquer = new THREE.MeshPhysicalMaterial({
      color: 0x8f1e1a,
      emissive: 0x1f0605,
      metalness: 0.12,
      roughness: 0.2,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.96,
    });
    const sugarMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff2d6,
      metalness: 0.0,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.22,
    });

    this.craftPbrMaterials.push(matCandyRed, matGold, matPearl, matCeladon, matLacquer, sugarMat);

    // 1. Create 3 Tanghulu (冰糖葫芦) Skewers
    const buildTanghulu = () => {
      const g = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 1.45, 8), matGold);
      g.add(stick);
      const hawGeo = new THREE.SphereGeometry(0.145, 16, 14);
      const sugarGeo = new THREE.SphereGeometry(0.158, 14, 12);
      for (let i = 0; i < 4; i++) {
        const y = -0.22 + i * 0.27;
        const haw = new THREE.Mesh(hawGeo, matCandyRed);
        haw.scale.set(1.05, 0.94, 1.05);
        haw.position.y = y;
        g.add(haw);
        const glaze = new THREE.Mesh(sugarGeo, sugarMat);
        glaze.scale.set(1.05, 0.94, 1.05);
        glaze.position.y = y;
        g.add(glaze);
      }
      g.rotation.z = 0.24;
      return g;
    };

    // 2. Create 2 Celadon Tangyuan Bowls (青瓷白玉汤圆碗)
    const buildTangyuanBowl = () => {
      const g = new THREE.Group();
      const bowlPts = [
        new THREE.Vector2(0.0, -0.18),
        new THREE.Vector2(0.2, -0.17),
        new THREE.Vector2(0.36, -0.02),
        new THREE.Vector2(0.42, 0.16),
      ];
      const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), matCeladon);
      g.add(bowl);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 24), matGold);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.16;
      g.add(rim);

      // 4 plump glowing white-jade tangyuan nestled inside the bowl
      const tyGeo = new THREE.SphereGeometry(0.115, 14, 12);
      const offsets = [
        [-0.13, 0.12, 0.08],
        [0.13, 0.13, 0.07],
        [0.0, 0.14, -0.12],
        [0.01, 0.22, 0.01],
      ];
      for (const [tx, tyPos, tz] of offsets) {
        const ball = new THREE.Mesh(tyGeo, matPearl);
        ball.position.set(tx, tyPos, tz);
        g.add(ball);
      }
      return g;
    };

    // 3. Create 3 Imperial CNY Gift Boxes (朱砂/青瓷鎏金礼盒)
    const buildGiftBox = (useJade = false) => {
      const g = new THREE.Group();
      const s = 0.48;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(s, s * 0.92, s),
        useJade ? matCeladon : matLacquer
      );
      g.add(box);

      // Crossed golden silk ribbons
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(s + 0.03, s * 0.95, 0.08), matGold);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, s * 0.95, s + 0.03), matGold);
      g.add(rib1, rib2);

      // Sculpted golden ribbon bow on top
      const bowGeo = new THREE.TorusGeometry(0.11, 0.026, 8, 16);
      const bowL = new THREE.Mesh(bowGeo, matGold);
      bowL.position.set(-0.09, s * 0.52, 0);
      bowL.rotation.set(0.3, 0.2, 0.5);
      const bowR = new THREE.Mesh(bowGeo, matGold);
      bowR.position.set(0.09, s * 0.52, 0);
      bowR.rotation.set(0.3, -0.2, -0.5);
      g.add(bowL, bowR);
      return g;
    };

    // 4. Create 2 Lucky Pouches & Gold Ingot (鎏金福袋 + 元宝)
    const buildLuckyPouch = () => {
      const g = new THREE.Group();
      const pouchPts = [
        new THREE.Vector2(0.01, -0.32),
        new THREE.Vector2(0.28, -0.22),
        new THREE.Vector2(0.32, 0.02),
        new THREE.Vector2(0.14, 0.2),
        new THREE.Vector2(0.22, 0.32),
      ];
      const pouch = new THREE.Mesh(new THREE.LatheGeometry(pouchPts, 16), matLacquer);
      g.add(pouch);
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 8, 18), matGold);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 0.2;
      g.add(neck);
      return g;
    };

    // Arrange 10 festive charms harmoniously around the Palace Lantern (upper eaves + mid + lower lotus base)
    const placements = [
      { mesh: buildTanghulu(), r: 3.15, y: 1.45, a: 0.35, spin: 0.55 },
      { mesh: buildTanghulu(), r: 3.15, y: 1.25, a: 2.45, spin: -0.5 },
      { mesh: buildTanghulu(), r: 3.15, y: 1.55, a: 4.55, spin: 0.48 },
      { mesh: buildTangyuanBowl(), r: 2.95, y: -1.65, a: 1.1, spin: 0.35 },
      { mesh: buildTangyuanBowl(), r: 2.95, y: -1.55, a: 4.1, spin: -0.35 },
      { mesh: buildGiftBox(false), r: 3.05, y: -2.25, a: 0.0, spin: 0.42 },
      { mesh: buildGiftBox(true), r: 3.05, y: -2.15, a: 2.05, spin: -0.42 },
      { mesh: buildGiftBox(false), r: 3.05, y: -2.35, a: 5.15, spin: 0.38 },
      { mesh: buildLuckyPouch(), r: 2.85, y: 0.25, a: 1.65, spin: 0.5 },
      { mesh: buildLuckyPouch(), r: 2.85, y: -0.15, a: 3.45, spin: -0.45 },
    ];

    for (const p of placements) {
      p.mesh.position.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r);
      this.craftGroup.add(p.mesh);
      this.charmItems.push({
        group: p.mesh,
        baseY: p.y,
        spin: p.spin,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildLanternFiligree() {
    const pts = [];
    const sides = 6;
    const bodyR = 2.58;
    const topY = 2.4;
    const botY = -2.12;

    for (let s = 0; s < sides; s++) {
      const a0 = (s / sides) * Math.PI * 2;
      const a1 = ((s + 1) / sides) * Math.PI * 2;

      const x0 = Math.cos(a0) * bodyR, z0 = Math.sin(a0) * bodyR;
      const x1 = Math.cos(a1) * bodyR, z1 = Math.sin(a1) * bodyR;

      // Vertical golden pillar + top/bottom hex rings
      pts.push(x0, topY, z0, x0, botY, z0);
      pts.push(x0, topY, z0, x1, topY, z1);
      pts.push(x0, botY, z0, x1, botY, z1);

      // Upper tier curved roof rib
      let px = Math.cos(a0) * 0.35, py = 4.08, pz = Math.sin(a0) * 0.35;
      for (let step = 1; step <= 7; step++) {
        const t = step / 7;
        const r = 0.35 + (1.95 - 0.35) * Math.pow(t, 0.9);
        const y = 4.08 - 0.92 * Math.pow(t, 0.72) + Math.pow(t, 4.0) * 0.32;
        const nx = Math.cos(a0) * r, nz = Math.sin(a0) * r;
        pts.push(px, py, pz, nx, y, nz);
        px = nx; py = y; pz = nz;
      }
      pts.push(
        Math.cos(a0) * 1.95, 3.48, Math.sin(a0) * 1.95,
        Math.cos(a1) * 1.95, 3.48, Math.sin(a1) * 1.95
      );

      // Main grand curved roof rib
      px = Math.cos(a0) * 1.45; py = 3.22; pz = Math.sin(a0) * 1.45;
      for (let step = 1; step <= 8; step++) {
        const t = step / 8;
        const r = 1.45 + (3.45 - 1.45) * Math.pow(t, 0.92);
        const y = 3.22 - 1.05 * Math.pow(t, 0.72) + Math.pow(t, 4.2) * 0.48;
        const nx = Math.cos(a0) * r, nz = Math.sin(a0) * r;
        pts.push(px, py, pz, nx, y, nz);
        px = nx; py = y; pz = nz;
      }
      pts.push(
        Math.cos(a0) * 3.45, 2.65, Math.sin(a0) * 3.45,
        Math.cos(a1) * 3.45, 2.65, Math.sin(a1) * 3.45
      );
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.filigreeMat = new THREE.LineBasicMaterial({
      color: 0xe6be72,
      transparent: true,
      opacity: 0.0, // Hidden by default — pure organic jewel particles look 10x cleaner than rigid CAD lines
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.filigree = new THREE.LineSegments(geom, this.filigreeMat);
    this.rootGroup.add(this.filigree);
  }

  /**
   * 3D Imperial Chinese Starlight Chariot / 汉唐飞檐鎏金云辇 (replaces Western pumpkin coach!)
   * Shares the exact upturned-eave DNA & champagne-gold/celadon/cinnabar palette of the Palace Lantern.
   */
  _buildStarlightCarriage() {
    this.carriageGroup = new THREE.Group();
    this.carriageGroup.position.copy(this.carriageWorldPos);
    this.carriageGroup.rotation.y = -0.46;
    this.carriageGroup.scale.setScalar(0.88);
    this.scene.add(this.carriageGroup);

    const cCount = 5200;
    const cPos = new Float32Array(cCount * 3);
    const cCol = new Float32Array(cCount * 3);
    const cGold = new THREE.Color('#f2c879');
    const cIvory = new THREE.Color('#fff5df');
    const cCinnabar = new THREE.Color('#e04c3b');
    const cJade = new THREE.Color('#52d1c2');
    const tmp = new THREE.Color();

    for (let i = 0; i < cCount; i++) {
      const i3 = i * 3;
      const u = i / cCount;
      let x = 0, y = 0, z = 0;

      if (u < 0.30) {
        // Sweeping Chinese Pavilion Chariot Canopy Roof (飞檐翘角华盖车顶)
        const tx = (Math.random() - 0.5) * 2.0; // -1..1 along length
        const tz = (Math.random() - 0.5) * 2.0; // -1..1 across width
        const distEdge = Math.max(Math.abs(tx), Math.abs(tz));
        const roofX = tx * 1.95;
        const roofZ = tz * 1.38;
        // Concave Chinese roof sweep with upturned eaves at corners
        const yArch = 2.08 - 0.58 * Math.pow(distEdge, 0.8) + Math.pow(distEdge, 4.0) * 0.38;
        const onRidge = Math.abs(Math.abs(tx) - Math.abs(tz)) < 0.08 || distEdge > 0.92;
        x = roofX;
        y = yArch + (Math.random() - 0.5) * 0.03;
        z = roofZ;
        if (onRidge) {
          tmp.copy(cIvory).lerp(cGold, 0.35);
        } else {
          tmp.copy(Math.random() < 0.45 ? cJade : cGold).lerp(cGold, 0.4);
        }
      } else if (u < 0.36) {
        // Golden Lotus Finial on Top of Chariot Canopy
        const t = Math.random();
        const a = Math.random() * Math.PI * 2;
        const r = 0.24 * Math.sin(t * Math.PI) * (1.0 - t * 0.5) + 0.02;
        x = Math.cos(a) * r;
        y = 2.08 + t * 0.52;
        z = Math.sin(a) * r;
        tmp.copy(cIvory).lerp(cGold, 0.35);
      } else if (u < 0.56) {
        // Open-Arch Carved Imperial Chariot Cabin + 4 Corner Pillars + Silk Curtains (雕花轩车厢)
        const kind = Math.random();
        if (kind < 0.32) {
          // 4 slim golden corner pillars
          const sx = Math.random() < 0.5 ? -1.32 : 1.32;
          const sz = Math.random() < 0.5 ? -0.95 : 0.95;
          x = sx + (Math.random() - 0.5) * 0.04;
          z = sz + (Math.random() - 0.5) * 0.04;
          y = -0.52 + Math.random() * 2.1;
          tmp.copy(cIvory).lerp(cGold, 0.3);
        } else if (kind < 0.68) {
          // Lower carved cinnabar-gold balustrade panels (朱砂雕花围栏)
          const onSide = Math.random() < 0.65;
          if (onSide) {
            x = (Math.random() - 0.5) * 2.64;
            z = (Math.random() < 0.5 ? -0.95 : 0.95) + (Math.random() - 0.5) * 0.04;
          } else {
            x = (Math.random() < 0.5 ? -1.32 : 1.32) + (Math.random() - 0.5) * 0.04;
            z = (Math.random() - 0.5) * 1.9;
          }
          y = -0.52 + Math.random() * 0.85;
          tmp.copy(cCinnabar).lerp(cGold, Math.random() * 0.55);
        } else {
          // Graceful draped warm silk curtains & corner mini lanterns
          const sideZ = Math.random() < 0.5 ? -0.94 : 0.94;
          const t = Math.random();
          x = (Math.random() < 0.5 ? -1 : 1) * (0.45 + t * 0.85);
          y = 1.52 - Math.sin(t * Math.PI * 0.8) * 0.72 - Math.random() * 0.35;
          z = sideZ;
          tmp.copy(cCinnabar).lerp(cIvory, 0.25);
        }
      } else if (u < 0.66) {
        // 4 Hanging Eave Corner Tassels + Front Curved Dragon Shafts (车辕与流苏)
        if (Math.random() < 0.45) {
          const sx = Math.random() < 0.5 ? -1.92 : 1.92;
          const sz = Math.random() < 0.5 ? -1.35 : 1.35;
          const t = Math.random();
          x = sx + (Math.random() - 0.5) * 0.04;
          z = sz + (Math.random() - 0.5) * 0.04;
          y = 1.85 - t * 0.95;
          tmp.copy(cCinnabar).lerp(cGold, t * 0.7);
        } else {
          // Graceful upturned front shafts (曲辕)
          const t = Math.random();
          x = -1.6 + t * 4.4;
          z = (Math.random() < 0.5 ? -0.78 : 0.78) * (1.0 - Math.max(0, t - 0.65) * 0.4);
          y = -0.62 + Math.pow(Math.max(0, t - 0.62), 2.0) * 3.8 + (Math.random() - 0.5) * 0.05;
          tmp.copy(cGold).lerp(cIvory, 0.35);
        }
      } else {
        // Flowing Celadon-and-Gold Cloud & Stardust Trail (石青鎏金祥云星轨)
        const t = Math.random();
        const wave = Math.sin(t * Math.PI * 3.0) * 0.35;
        x = -4.2 + t * 7.6;
        y = -1.28 + Math.sin(t * Math.PI * 2.0) * 0.16 + (Math.random() - 0.5) * 0.22;
        z = wave + (Math.random() - 0.5) * 2.2;
        tmp.copy(Math.random() < 0.45 ? cJade : cGold).lerp(cIvory, Math.random() * 0.35);
      }

      cPos[i3] = x;
      cPos[i3 + 1] = y;
      cPos[i3 + 2] = z;
      cCol[i3] = tmp.r;
      cCol[i3 + 1] = tmp.g;
      cCol[i3 + 2] = tmp.b;
    }

    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
    const cSparkTex = createGlowSpriteTexture(
      'rgba(255,255,255,0.95)',
      'rgba(255,232,180,0.55)',
      'rgba(255,200,120,0)'
    );
    const cMat = new THREE.PointsMaterial({
      size: 0.115,
      map: cSparkTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.carriageParticles = new THREE.Points(cGeo, cMat);
    this.carriageGroup.add(this.carriageParticles);

    // Keep carriageWireMat as subtle hover accent (no stiff wireframe cage!)
    this.carriageWireMat = new THREE.LineBasicMaterial({
      color: 0xffe099,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Pure Particle-Sculpted Rotating Filigree Wheels (流光粒子镂空车轮，告别生硬直线轮!)
    this.carriageWheels = [];
    const wheelConfigs = [
      { x: -0.98, y: -0.68, z: 1.08, r: 0.72 },
      { x: -0.98, y: -0.68, z: -1.08, r: 0.72 },
      { x: 1.08, y: -0.84, z: 1.02, r: 0.52 },
      { x: 1.08, y: -0.84, z: -1.02, r: 0.52 },
    ];
    for (const wc of wheelConfigs) {
      const wPts = [];
      const wCols = [];
      // Outer rim + inner lotus ring + 12 spokes made of soft glowing gold particles
      for (let i = 0; i < 140; i++) {
        const a = (i / 140) * Math.PI * 2;
        const r = i < 95 ? wc.r : wc.r * 0.42;
        wPts.push(Math.cos(a) * r, Math.sin(a) * r, (Math.random() - 0.5) * 0.03);
        wCols.push(cGold.r, cGold.g, cGold.b);
      }
      for (let sp = 0; sp < 12; sp++) {
        const a = (sp / 12) * Math.PI * 2;
        for (let step = 1; step <= 6; step++) {
          const r = (step / 6) * wc.r;
          wPts.push(Math.cos(a) * r, Math.sin(a) * r, 0);
          wCols.push(cIvory.r, cIvory.g, cIvory.b);
        }
      }
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wPts, 3));
      wg.setAttribute('color', new THREE.Float32BufferAttribute(wCols, 3));
      const wm = new THREE.PointsMaterial({
        size: 0.095,
        map: cSparkTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const wheel = new THREE.Points(wg, wm);
      wheel.position.set(wc.x, wc.y, wc.z);
      this.carriageGroup.add(wheel);
      this.carriageWheels.push(wheel);
    }

    // Subtle Cozy Interior Chariot Lantern Warmth
    const glowTex = createGlowSpriteTexture('rgba(255,244,215,0.55)', 'rgba(235,155,70,0.2)', 'rgba(200,110,30,0)');
    this.carriageGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.carriageGlow.scale.set(2.4, 2.0, 1);
    this.carriageGlow.position.set(0, 0.55, 0);
    this.carriageGroup.add(this.carriageGlow);

    // Clickable Hitbox
    const hitGeo = new THREE.SphereGeometry(2.25, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.carriageHitbox = new THREE.Mesh(hitGeo, hitMat);
    this.carriageHitbox.position.set(0, 0.35, 0);
    this.carriageHitbox.userData.isCarriage = true;
    this.carriageGroup.add(this.carriageHitbox);
  }

  /**
   * 3D Interior Space inside the Starlight Carriage holding floating 3D wax-sealed envelopes
   */
  _buildCarriageInterior() {
    this.interiorGroup = new THREE.Group();
    this.interiorGroup.position.set(6.2, -0.55, -2.0);
    this.interiorGroup.visible = false;
    this.scene.add(this.interiorGroup);

    // Subtle arched golden window frame surrounding the interior view
    const archPts = [];
    const segs = 36;
    for (let i = 0; i < segs; i++) {
      const a0 = -Math.PI * 0.15 + (i / segs) * Math.PI * 1.3;
      const a1 = -Math.PI * 0.15 + ((i + 1) / segs) * Math.PI * 1.3;
      archPts.push(
        Math.cos(a0) * 4.4, Math.sin(a0) * 2.75 - 0.1, -1.8,
        Math.cos(a1) * 4.4, Math.sin(a1) * 2.75 - 0.1, -1.8
      );
    }
    const archGeo = new THREE.BufferGeometry();
    archGeo.setAttribute('position', new THREE.Float32BufferAttribute(archPts, 3));
    const archMat = new THREE.LineBasicMaterial({
      color: 0xffd98a,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    });
    this.interiorGroup.add(new THREE.LineSegments(archGeo, archMat));

    this.envelopeHolder = new THREE.Group();
    this.interiorGroup.add(this.envelopeHolder);
  }

  /**
   * Populate floating 3D envelopes inside the carriage cabin
   */
  setCarriageEnvelopes(wishes) {
    for (const item of this.envelopeMeshes) {
      this.envelopeHolder.remove(item.group);
      item.mesh.geometry.dispose();
      item.mesh.material.map?.dispose();
      item.mesh.material.dispose();
    }
    this.envelopeMeshes = [];

    const count = wishes.length;
    const cols = Math.min(4, Math.max(1, count));
    const rows = Math.ceil(count / cols);

    wishes.forEach((wish, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const rowCount = Math.min(cols, count - row * cols);

      const spacingX = 1.62;
      const spacingY = 1.22;
      const x = (col - (rowCount - 1) * 0.5) * spacingX;
      const y = ((rows - 1) * 0.5 - row) * spacingY;
      // Curve gently into a cozy 3D concave arc facing the seated viewer
      const z = Math.abs(x) * 0.16 + 0.35;

      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = -x * 0.12;

      const tex = createEnvelopeTexture(wish);
      const geo = new THREE.PlaneGeometry(1.42, 0.94);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.envelopeIndex = idx;
      group.add(mesh);

      // Delicate glowing gold outline
      const hw = 0.72, hh = 0.48;
      const bGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-hw, -hh, 0.01),
        new THREE.Vector3(hw, -hh, 0.01),
        new THREE.Vector3(hw, hh, 0.01),
        new THREE.Vector3(-hw, hh, 0.01),
      ]);
      const bMat = new THREE.LineBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.5,
      });
      group.add(new THREE.LineLoop(bGeo, bMat));

      this.envelopeHolder.add(group);
      this.envelopeMeshes.push({
        index: idx,
        wish,
        group,
        mesh,
        bMat,
        basePos: new THREE.Vector3(x, y, z),
        shakeTime: 0,
        phase: Math.random() * Math.PI * 2,
      });
    });
  }

  shakeEnvelope(index) {
    const item = this.envelopeMeshes[index];
    if (item) item.shakeTime = 0.45;
  }

  _buildPhotoRing() {
    for (const card of this.photoCards) {
      this.rootGroup.remove(card.group);
      card.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map && obj.material.map !== this._cardBackGlowTex && obj.material.map !== this._glassSheenTex) {
            obj.material.map.dispose();
          }
          obj.material.dispose();
        }
      });
    }
    this.photoCards = [];

    if (!this._cardBackGlowTex) {
      this._cardBackGlowTex = createGlowSpriteTexture(
        'rgba(255, 226, 154, 0.55)',
        'rgba(240, 162, 58, 0.22)',
        'rgba(240, 140, 30, 0)'
      );
    }
    if (!this._glassSheenTex) {
      const sc = document.createElement('canvas');
      sc.width = 256;
      sc.height = 256;
      const sctx = sc.getContext('2d');
      const sg = sctx.createLinearGradient(0, 0, 256, 256);
      sg.addColorStop(0, 'rgba(255, 248, 225, 0.16)');
      sg.addColorStop(0.32, 'rgba(255, 240, 200, 0.04)');
      sg.addColorStop(0.48, 'rgba(255, 248, 225, 0.14)');
      sg.addColorStop(0.58, 'rgba(255, 255, 255, 0)');
      sg.addColorStop(1, 'rgba(255, 215, 130, 0.06)');
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 256, 256);
      this._glassSheenTex = new THREE.CanvasTexture(sc);
      this._glassSheenTex.colorSpace = THREE.SRGBColorSpace;
    }

    const count = Math.max(1, this.memories.length);
    const cardW = 1.42;
    const cardH = 1.78;

    this.memories.forEach((mem, idx) => {
      const group = new THREE.Group();
      const texture = mem.customImage
        ? createFramedPhotoTexture(mem.customImage, mem.title)
        : createDefaultArtTexture(mem);

      // Layer 1 (z = -0.10): Very subtle warm edge separation halo
      const haloMat = new THREE.SpriteMaterial({
        map: this._cardBackGlowTex,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(cardW * 1.32, cardH * 1.28, 1);
      halo.position.set(0, 0, -0.06);
      group.add(halo);

      // Layer 2: Invisible/soft translucent backing (removes harsh dark rectangular cutout!)
      const slabGeo = new THREE.PlaneGeometry(cardW * 0.92, cardH * 0.92);
      const slabMat = new THREE.MeshBasicMaterial({
        color: 0x101424,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.set(0, 0, -0.02);
      group.add(slab);

      // Layer 3 (z = +0.004): Ornate Chamfered Chinese Silk-Brocade Photo Plane
      const geo = new THREE.PlaneGeometry(cardW, cardH);
      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 0, 0.004);
      mesh.userData.cardIndex = idx;
      group.add(mesh);

      // Layer 4: Delicate floating golden silk hanging thread above the photo charm
      const threadPts = [
        0, cardH * 0.48, 0.01,
        0, cardH * 0.48 + 0.55, 0.01,
      ];
      const borderGeo = new THREE.BufferGeometry();
      borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(threadPts, 3));
      const borderMat = new THREE.LineBasicMaterial({
        color: 0xf5d48a,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
      });
      group.add(new THREE.LineSegments(borderGeo, borderMat));

      // Layer 5 (z = +0.018): Ultra-subtle glass sheen
      const sheenGeo = new THREE.PlaneGeometry(cardW, cardH);
      const sheenMat = new THREE.MeshBasicMaterial({
        map: this._glassSheenTex,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sheen = new THREE.Mesh(sheenGeo, sheenMat);
      sheen.position.set(0, 0, 0.018);
      group.add(sheen);

      // Adaptive multi-level helical spiral (3 tiers for <=24 photos, 5 tiers for up to 60 photos!)
      const tierCount = count > 24 ? 5 : 3;
      const tier = idx % tierCount;
      const tierIndex = Math.floor(idx / tierCount);
      const perTier = Math.max(1, Math.ceil(count / tierCount));
      const angle = (tierIndex / perTier) * Math.PI * 2 + tier * ((Math.PI * 2) / (perTier * tierCount));
      const normTier = (tier / (tierCount - 1)) * 2 - 1; // -1 to +1
      const radiusOffset = (tier % 2 === 0 ? 0.55 : -0.35) + Math.abs(normTier) * 0.25;
      const altOffset = normTier * (tierCount === 5 ? 2.35 : 1.72);
      const bankTilt = normTier * 0.055;

      this.rootGroup.add(group);
      this.photoCards.push({
        index: idx,
        angle,
        radiusOffset,
        altOffset,
        bankTilt,
        group,
        mesh,
        mat,
        slabMat,
        borderMat,
        haloMat,
        sheenMat,
        memory: mem,
      });
    });
  }

  /**
   * Sync entire memory list (supports freely adding, deleting, or editing any photo!)
   */
  setMemories(list) {
    this.memories = list.length > 0 ? list : DEFAULT_MEMORIES.map((m) => ({ ...m }));
    this.releaseFocus();
    this._buildPhotoRing();
  }

  setMode(mode) {
    if (!['lantern', 'galaxy', 'moon'].includes(mode)) return;
    if (this.view !== 'exterior') this.exitSpecialView();
    if (this.mode === mode) return;
    const prevMode = this.mode;
    this.mode = mode;
    this.targetWeights = {
      lantern: mode === 'lantern' ? 1 : 0,
      galaxy: mode === 'galaxy' ? 1 : 0,
      moon: mode === 'moon' ? 1 : 0,
    };
    // Trigger dazzling radial starlight explosion & shockwave when scattering or switching shapes!
    this.burstEnergy = mode === 'galaxy' ? 1.0 : (prevMode === 'galaxy' ? 0.55 : 0.72);
    this.callbacks.onModeChange?.(mode);
  }

  enterCarriage() {
    if (this.view === 'carriage') return;
    this.releaseFocus();
    this.view = 'carriage';
    this.interiorGroup.visible = true;
    this.callbacks.onViewChange?.('carriage');
  }

  exitCarriage() {
    this.exitSpecialView();
  }

  enterGallery(startIndex = null) {
    this.releaseFocus();
    if (this.photoCards.length === 0) return;
    if (typeof startIndex === 'number' && startIndex >= 0 && startIndex < this.photoCards.length) {
      this.galleryIndex = startIndex;
    } else if (this.galleryIndex >= this.photoCards.length) {
      this.galleryIndex = 0;
    }
    this.interiorGroup.visible = false;
    this.view = 'gallery';
    this.callbacks.onViewChange?.('gallery');
    this.callbacks.onGalleryChange?.(this.photoCards[this.galleryIndex].memory, this.galleryIndex, this.photoCards.length);
  }

  stepGallery(delta) {
    if (this.photoCards.length === 0) return;
    const n = this.photoCards.length;
    this.galleryIndex = ((this.galleryIndex + delta) % n + n) % n;
    this.callbacks.onGalleryChange?.(this.photoCards[this.galleryIndex].memory, this.galleryIndex, n);
  }

  exitSpecialView() {
    if (this.view === 'exterior') return;
    this.view = 'exterior';
    this.interiorGroup.visible = false;
    this.callbacks.onViewChange?.('exterior');
  }

  addSpinImpulse(delta) {
    if (this.view !== 'exterior') return;
    this.rotationVelocity = THREE.MathUtils.clamp(this.rotationVelocity + delta, -0.14, 0.14);
  }

  setTiltTarget(val) {
    if (this.view !== 'exterior') return;
    this.targetTiltX = THREE.MathUtils.clamp(val, -0.35, 0.38);
  }

  focusNearestCard() {
    if (this.view === 'carriage' || this.photoCards.length === 0) return;
    let bestIdx = 0;
    let bestZ = -Infinity;
    const worldPos = new THREE.Vector3();
    for (const card of this.photoCards) {
      card.group.getWorldPosition(worldPos);
      if (worldPos.z > bestZ) {
        bestZ = worldPos.z;
        bestIdx = card.index;
      }
    }
    this.focusCard(bestIdx);
  }

  focusCard(index) {
    if (index < 0 || index >= this.photoCards.length) return;
    if (this.focusedIndex === index) return;
    this.focusedIndex = index;
    this.callbacks.onFocusChange?.(this.photoCards[index].memory);
  }

  releaseFocus() {
    if (this.focusedIndex === -1) return;
    this.focusedIndex = -1;
    this.callbacks.onFocusChange?.(null);
  }

  handlePointerMove(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.view === 'carriage') {
      this.carriageHovered = false;
      const envMeshes = this.envelopeMeshes.map((e) => e.mesh);
      const hits = this.raycaster.intersectObjects(envMeshes, false);
      this.hoveredEnvelopeIdx = hits.length > 0 ? hits[0].object.userData.envelopeIndex : -1;
      this.renderer.domElement.style.cursor = this.hoveredEnvelopeIdx !== -1 ? 'pointer' : 'default';
      return;
    }

    this.hoveredEnvelopeIdx = -1;
    const hitCarriage = this.raycaster.intersectObject(this.carriageHitbox, false).length > 0;
    this.carriageHovered = hitCarriage;
    this.renderer.domElement.style.cursor = hitCarriage ? 'pointer' : 'grab';
  }

  handleClick(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // Inside Carriage: click any floating 3D wax-sealed envelope!
    if (this.view === 'carriage') {
      const envMeshes = this.envelopeMeshes.map((e) => e.mesh);
      const hits = this.raycaster.intersectObjects(envMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.envelopeIndex;
        const item = this.envelopeMeshes[idx];
        if (item) {
          this.callbacks.onEnvelopeClick?.(item.wish, idx);
          return true;
        }
      }
      return false;
    }

    // Inside Dedicated 3D Photo Gallery: clicking left/right neighbor card steps directly to it!
    if (this.view === 'gallery') {
      const meshes = this.photoCards.map((c) => c.mesh);
      const hits = this.raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.cardIndex;
        if (idx !== this.galleryIndex) {
          this.galleryIndex = idx;
          this.callbacks.onGalleryChange?.(this.photoCards[idx].memory, idx, this.photoCards.length);
          return true;
        }
      }
      return false;
    }

    // 1. Check if clicked the Starlight Carriage
    if (this.focusedIndex === -1) {
      const cHits = this.raycaster.intersectObject(this.carriageHitbox, false);
      if (cHits.length > 0) {
        this.enterCarriage();
        return true;
      }
    }

    // 2. Check if clicked a memory card
    const meshes = this.photoCards.map((c) => c.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.cardIndex;
      if (this.focusedIndex === idx) this.releaseFocus();
      else this.focusCard(idx);
      return true;
    } else if (this.focusedIndex !== -1) {
      this.releaseFocus();
      return true;
    }
    return false;
  }

  _bindResize() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
      this.particleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Update living world elements (Sky Dome, Ripple Water, Distant Lanterns, Petals, Fireworks, Swimming Koi)
    if (this.skyUniforms) this.skyUniforms.uTime.value = elapsed;
    if (this.waterUniforms) this.waterUniforms.uTime.value = elapsed;

    if (this.bgLanterns) {
      for (const l of this.bgLanterns) {
        l.sprite.position.y += l.speed * dt;
        l.sprite.position.x = l.baseX + Math.sin(elapsed * 0.6 + l.swayPhase) * 0.45;
        if (l.sprite.position.y > 9.5) l.sprite.position.y = -6.5;
      }
    }

    if (this.petals) {
      const pAttr = this.petals.geometry.attributes.position;
      for (let i = 0; i < this.petalSeeds.length; i++) {
        const s = this.petalSeeds[i];
        let x = pAttr.getX(i) + (s.vx + Math.sin(elapsed * 0.9 + s.phase) * 0.14) * dt;
        let y = pAttr.getY(i) - s.vy * dt;
        if (y < -6.5) {
          y = 7.5;
          x = (Math.random() - 0.5) * 24;
        }
        pAttr.setXY(i, x, y);
      }
      pAttr.needsUpdate = true;
    }

    if (this.fireworks) {
      for (const fw of this.fireworks) {
        fw.age = (fw.age + dt) % fw.cycle;
        const t = fw.age / 3.4; // lush 3.4s willow bloom + graceful droop
        if (t <= 1.0) {
          const ease = 1.0 - Math.pow(1.0 - t, 3.2);
          const pAttr = fw.pts.geometry.attributes.position;
          for (let i = 0; i < fw.dirs.length; i++) {
            const d = fw.dirs[i];
            pAttr.setXYZ(
              i,
              fw.origin.x + d.x * ease,
              fw.origin.y + d.y * ease - t * t * 1.55,
              fw.origin.z + d.z * ease
            );
          }
          pAttr.needsUpdate = true;
          const strobe = 0.82 + 0.18 * Math.sin(elapsed * 24.0 + fw.origin.x);
          const vis = this.view === 'exterior' ? 1.0 : 0.2;
          fw.mat.opacity = Math.sin(t * Math.PI) * 0.96 * strobe * vis;
          // Crisp flash right as firework detonates
          if (fw.flashMat) {
            const flashT = Math.max(0, 1.0 - t * 5.5);
            fw.flashMat.opacity = flashT * flashT * 0.85 * vis;
            const fs = 1.6 + (1.0 - flashT) * 2.6;
            fw.flash.scale.set(fs, fs, 1);
          }
        } else {
          fw.mat.opacity = 0.0;
          if (fw.flashMat) fw.flashMat.opacity = 0.0;
        }
      }
    }

    // Decay radial explosion burst & animate golden shockwave halo ring
    if (this.burstEnergy > 0.001) {
      this.burstEnergy *= Math.exp(-2.1 * dt);
      if (this.burstEnergy < 0.002) this.burstEnergy = 0;
    }
    this.particleUniforms.uBurst.value = this.burstEnergy;
    if (this.shockwaveRing) {
      const expand = 1.0 + (1.0 - this.burstEnergy) * 11.5;
      this.shockwaveRing.scale.set(expand, expand, 1);
      this.shockwaveRing.lookAt(this.camera.position);
      this.shockwaveMat.opacity = this.burstEnergy * 0.42;
    }

    if (this.kois) {
      for (const koi of this.kois) {
        const { cfg, bodyLocal, pts } = koi;
        const a = elapsed * cfg.speed + cfg.offset;
        const cx = 0.6 + Math.cos(a) * cfg.orbitRx;
        const cz = Math.sin(a) * cfg.orbitRz;
        const cy = cfg.yBase + Math.sin(a * 2.0) * 0.55;

        // Tangent heading direction
        const tx = -Math.sin(a) * cfg.orbitRx * cfg.speed;
        const tz = Math.cos(a) * cfg.orbitRz * cfg.speed;
        const heading = Math.atan2(-tz, tx);
        const ch = Math.cos(heading);
        const sh = Math.sin(heading);

        const pAttr = pts.geometry.attributes.position;
        for (let i = 0; i < bodyLocal.length; i++) {
          const b = bodyLocal[i];
          // Graceful sinusoidal tail wiggle!
          const wiggle = Math.sin(elapsed * 6.5 - b.t * 4.5 + cfg.offset) * 0.14 * b.t;
          const lz = b.z + wiggle;
          const wx = cx + b.x * ch - lz * sh;
          const wz = cz + b.x * sh + lz * ch;
          pAttr.setXYZ(i, wx, cy + b.y, wz);
        }
        pAttr.needsUpdate = true;
        pts.visible = this.view === 'exterior';
      }
    }

    // Smooth camera transition between Exterior, Carriage, and Dedicated Photo Gallery Space
    const camLerp = 1 - Math.exp(-3.6 * dt);
    const targetPos =
      this.view === 'carriage'
        ? this.inCamPos
        : this.view === 'gallery'
        ? this.galCamPos
        : this.extCamPos;
    const targetLook =
      this.view === 'carriage'
        ? this.inLookAt
        : this.view === 'gallery'
        ? this.galLookAt
        : this.extLookAt;
    this.camera.position.lerp(targetPos, camLerp);
    this.currentLookAt.lerp(targetLook, camLerp);
    this.camera.lookAt(this.currentLookAt);

    // Smooth morph weights
    const lerpSpeed = 1 - Math.exp(-3.4 * dt);
    this.weights.lantern += (this.targetWeights.lantern - this.weights.lantern) * lerpSpeed;
    this.weights.galaxy += (this.targetWeights.galaxy - this.weights.galaxy) * lerpSpeed;
    this.weights.moon += (this.targetWeights.moon - this.weights.moon) * lerpSpeed;

    this.particleUniforms.uTime.value = elapsed;
    this.particleUniforms.uWLantern.value = this.weights.lantern;
    this.particleUniforms.uWGalaxy.value = this.weights.galaxy;
    this.particleUniforms.uWMoon.value = this.weights.moon;

    const targetDim = (this.focusedIndex !== -1 || this.view === 'gallery') ? 1.0 : 0.0;
    this.dimFactor += (targetDim - this.dimFactor) * (1 - Math.exp(-5.0 * dt));
    this.particleUniforms.uDimFactor.value = this.dimFactor;

    if (this.craftUniforms) {
      this.craftUniforms.uTime.value = elapsed;
      const craftAlpha = Math.pow(this.weights.lantern, 1.8) * (1.0 - this.dimFactor * 0.78);
      this.craftUniforms.uAlpha.value = craftAlpha;
      this.craftGroup.visible = craftAlpha > 0.01;
      if (this.craftPbrMaterials) {
        for (const m of this.craftPbrMaterials) {
          m.opacity = (m === this.craftPbrMaterials[this.craftPbrMaterials.length - 1] ? 0.22 : 0.95) * craftAlpha;
        }
      }
      if (this.lanternInnerLight) {
        this.lanternInnerLight.intensity = (3.8 + Math.sin(elapsed * 2.8) * 0.45) * craftAlpha;
      }
    }

    if (this.charmItems && this.craftGroup.visible) {
      for (const ch of this.charmItems) {
        ch.group.position.y = ch.baseY + Math.sin(elapsed * 1.8 + ch.phase) * 0.11;
        ch.group.rotation.y += ch.spin * dt;
      }
    }

    if (this.filigreeMat) this.filigreeMat.opacity = 0.0;
    this.candleHalo.material.opacity =
      (0.22 + Math.sin(elapsed * 2.8) * 0.04) *
      this.weights.lantern *
      (1.0 - this.dimFactor * 0.7);

    // Rotate carriage wheels & gentle hover float
    for (const w of this.carriageWheels) {
      w.rotation.z -= dt * 0.85;
    }
    this.carriageGroup.position.y =
      this.carriageWorldPos.y + Math.sin(elapsed * 1.45) * 0.14;
    const targetWireOp = this.carriageHovered ? 0.55 : 0.24;
    this.carriageWireMat.opacity += (targetWireOp - this.carriageWireMat.opacity) * 0.12;
    this.carriageGlow.material.opacity =
      (this.carriageHovered ? 0.42 : 0.24) + Math.sin(elapsed * 2.4) * 0.04;

    // Animate 3D floating wax-sealed envelopes inside the carriage
    if (this.view === 'carriage') {
      for (const env of this.envelopeMeshes) {
        const isHov = env.index === this.hoveredEnvelopeIdx;
        const floatY = Math.sin(elapsed * 1.7 + env.phase) * 0.045;
        let shakeX = 0;
        if (env.shakeTime > 0) {
          env.shakeTime = Math.max(0, env.shakeTime - dt);
          shakeX = Math.sin(env.shakeTime * 52.0) * 0.09 * (env.shakeTime / 0.45);
        }
        const targetZ = env.basePos.z + (isHov ? 0.32 : 0);
        const targetS = isHov ? 1.12 : 1.0;
        env.group.position.x = env.basePos.x + shakeX;
        env.group.position.y += (env.basePos.y + floatY - env.group.position.y) * 0.15;
        env.group.position.z += (targetZ - env.group.position.z) * 0.14;
        env.group.scale.lerp(new THREE.Vector3(targetS, targetS, targetS), 0.14);
        env.bMat.opacity += ((isHov ? 0.95 : 0.45) - env.bMat.opacity) * 0.15;
      }
    }

    // Project carriage tag position for HTML floating badge
    if (this.callbacks.onCarriageProject) {
      const labelWorld = this.carriageGroup.position.clone().add(new THREE.Vector3(0, 2.55, 0));
      labelWorld.project(this.camera);
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const x = (labelWorld.x * 0.5 + 0.5) * w;
      const y = (-labelWorld.y * 0.5 + 0.5) * h;
      const visible =
        this.view === 'exterior' &&
        this.focusedIndex === -1 &&
        labelWorld.z < 1;
      this.callbacks.onCarriageProject({ x, y, visible, hovered: this.carriageHovered });
    }

    // Lantern rotation inertia (stops gently when in Gallery Space or inspecting a photo)
    const targetBaseSpeed =
      this.focusedIndex !== -1 || this.view === 'gallery' ? 0.0 : this.baseSpinSpeed;
    this.rotationVelocity += (targetBaseSpeed - this.rotationVelocity) * (1 - Math.exp(-3.5 * dt));
    this.rotationY += this.rotationVelocity;
    this.tiltX += ((this.view === 'gallery' ? 0 : this.targetTiltX) - this.tiltX) * (1 - Math.exp(-4.0 * dt));

    this.rootGroup.rotation.y = this.rotationY;
    this.rootGroup.rotation.x = this.tiltX;
    this.bgStars.rotation.y = elapsed * 0.012;

    // Update 3D Memory Cards: wide airy 3-level spiral in Lantern mode, expansive gallery in Galaxy/Moon!
    const baseRadius =
      4.35 * this.weights.lantern +
      6.45 * this.weights.galaxy +
      5.65 * this.weights.moon;

    const cardScaleBase =
      0.54 * this.weights.lantern +
      0.98 * this.weights.galaxy +
      0.88 * this.weights.moon;

    const invRootQuat = this.rootGroup.quaternion.clone().invert();
    const camFrontWorld = this.camera.position
      .clone()
      .add(new THREE.Vector3(0, 0, -5.6).applyQuaternion(this.camera.quaternion));
    const camFrontLocal = camFrontWorld
      .sub(this.rootGroup.position)
      .applyQuaternion(invRootQuat);

    const cardLerp = 1 - Math.exp(-6.2 * dt);
    const tmpWorld = new THREE.Vector3();
    const totalCards = Math.max(1, this.photoCards.length);

    for (const card of this.photoCards) {
      // ================================================================
      // DEDICATED QUIET 3D GALLERY SPACE (逐张静赏画廊 · 3D 纵深弧幕)
      // ================================================================
      if (this.view === 'gallery') {
        let rel = card.index - this.galleryIndex;
        if (rel > totalCards / 2) rel -= totalCards;
        if (rel < -totalCards / 2) rel += totalCards;
        const absRel = Math.abs(rel);

        // Place active photo front & center, neighbors receding smoothly in a museum arc
        const worldTarget = new THREE.Vector3(
          -1.05 + rel * 2.55,
          0.22 - absRel * 0.1,
          2.65 - absRel * 1.45
        );
        const localTarget = worldTarget
          .clone()
          .sub(this.rootGroup.position)
          .applyQuaternion(invRootQuat);
        card.group.position.lerp(localTarget, cardLerp);

        const yawQ = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          THREE.MathUtils.clamp(-rel * 0.36, -0.78, 0.78)
        );
        const targetQuat = invRootQuat.clone().multiply(yawQ);
        card.group.quaternion.slerp(targetQuat, cardLerp);

        const s = absRel === 0 ? 1.82 : Math.max(0.75, 1.32 - absRel * 0.22);
        card.group.scale.lerp(new THREE.Vector3(s, s, s), cardLerp);

        const visible = absRel <= 2;
        const op = !visible ? 0.0 : absRel === 0 ? 1.0 : absRel === 1 ? 0.56 : 0.24;
        const tint = absRel === 0 ? 1.0 : absRel === 1 ? 0.58 : 0.34;
        card.mat.opacity += (op - card.mat.opacity) * cardLerp;
        card.mat.color.lerp(new THREE.Color(tint, tint, tint), cardLerp);
        card.slabMat.opacity = 0.0;
        card.borderMat.opacity += ((absRel === 0 ? 0.5 : op * 0.3) - card.borderMat.opacity) * cardLerp;
        card.haloMat.opacity += ((absRel === 0 ? 0.16 : 0.0) - card.haloMat.opacity) * cardLerp;
        card.sheenMat.opacity += ((absRel === 0 ? 0.18 : 0.04) - card.sheenMat.opacity) * cardLerp;
        continue;
      }

      const isFocused = card.index === this.focusedIndex;

      if (isFocused) {
        card.group.position.lerp(camFrontLocal, cardLerp);
        const targetQuat = invRootQuat.clone().multiply(this.camera.quaternion);
        card.group.quaternion.slerp(targetQuat, cardLerp);
        const s = 1.98;
        card.group.scale.lerp(new THREE.Vector3(s, s, s), cardLerp);
        card.mat.opacity += (1.0 - card.mat.opacity) * cardLerp;
        card.mat.color.lerp(new THREE.Color(1, 1, 1), cardLerp);
        card.slabMat.opacity = 0.0;
        card.borderMat.opacity += (0.6 - card.borderMat.opacity) * cardLerp;
        card.haloMat.opacity += (0.18 - card.haloMat.opacity) * cardLerp;
        card.sheenMat.opacity += (0.22 - card.sheenMat.opacity) * cardLerp;
      } else {
        // Wide 3-level staggered spiral: generous breathing space, zero cluttered card overlap
        const spreadFactor = 0.85 * this.weights.lantern + 1.45 * this.weights.galaxy + 1.05 * this.weights.moon;
        const r = baseRadius + card.radiusOffset * spreadFactor;
        const yAlt =
          card.altOffset * (0.95 * this.weights.lantern + 1.38 * this.weights.galaxy + 1.05 * this.weights.moon) +
          Math.sin(card.angle * 2.0 + elapsed * 0.75) * 0.18;

        const targetPos = new THREE.Vector3(
          Math.cos(card.angle) * r,
          yAlt,
          Math.sin(card.angle) * r
        );
        card.group.position.lerp(targetPos, cardLerp);

        const dummy = new THREE.Object3D();
        dummy.position.copy(targetPos);
        dummy.lookAt(targetPos.x * 2, targetPos.y, targetPos.z * 2);
        dummy.rotateZ(card.bankTilt * (0.35 + 0.65 * this.weights.galaxy));
        card.group.quaternion.slerp(dummy.quaternion, cardLerp);

        // Strong Cinema Depth-of-Field: rear hemisphere softly fades out so front/back cards NEVER visually pile up!
        card.group.getWorldPosition(tmpWorld);
        const depthT = THREE.MathUtils.clamp((tmpWorld.z + 5.2) / 10.4, 0, 1);
        const frontCurve = Math.pow(depthT, 1.85);

        const depthScale = cardScaleBase * (0.72 + 0.42 * depthT);
        card.group.scale.lerp(new THREE.Vector3(depthScale, depthScale, depthScale), cardLerp);

        if (this.focusedIndex !== -1) {
          card.mat.opacity += (0.12 - card.mat.opacity) * cardLerp;
          card.slabMat.opacity = 0.0;
          card.borderMat.opacity += (0.06 - card.borderMat.opacity) * cardLerp;
          card.haloMat.opacity += (0.0 - card.haloMat.opacity) * cardLerp;
          card.sheenMat.opacity += (0.02 - card.sheenMat.opacity) * cardLerp;
        } else {
          const targetOp = 0.14 + 0.84 * frontCurve;
          const tint = 0.34 + 0.66 * frontCurve;
          card.mat.opacity += (targetOp - card.mat.opacity) * cardLerp;
          card.mat.color.lerp(new THREE.Color(tint, tint * (0.96 + 0.04 * depthT), tint * (0.95 + 0.05 * depthT)), cardLerp);
          card.slabMat.opacity = 0.0;
          card.borderMat.opacity += ((0.06 + 0.42 * frontCurve) - card.borderMat.opacity) * cardLerp;
          card.haloMat.opacity += ((0.03 + 0.16 * frontCurve) - card.haloMat.opacity) * cardLerp;
          card.sheenMat.opacity += ((0.03 + 0.12 * frontCurve) - card.sheenMat.opacity) * cardLerp;
        }
      }
    }

    this.composer.render();
  }
}
