import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function finishTex(canvas, rx = 1, ry = 1, isColor = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// 1. Warm Lacquered Walnut Dining Table Wood (rich warm grain + inlaid gold frame lines!)
function createWalnutTableTex() {
  const W = 512;
  const H = 512;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#6f3e24';
  g.fillRect(0, 0, W, H);

  const slats = 8;
  const sw = W / slats;
  const tones = ['#734126', '#693920', '#7b462a', '#64351d', '#754328', '#6b3b22'];
  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    g.fillStyle = tones[i % tones.length];
    g.fillRect(x + 1, 0, sw - 2, H);

    g.strokeStyle = 'rgba(38, 16, 6, 0.22)';
    g.lineWidth = 1.6;
    for (let s = 0; s < 7; s++) {
      const gx = x + 6 + s * (sw / 7.2);
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 4, H * 0.35, gx - 4, H * 0.70, gx + 1, H);
      g.stroke();
    }
    g.fillStyle = 'rgba(255, 224, 182, 0.08)';
    g.fillRect(x + 2, 0, 2, H);
    g.fillStyle = 'rgba(34, 14, 6, 0.42)';
    g.fillRect(x, 0, 2, H);
  }
  return finishTex(c, 3, 4);
}

// 2. Woven Bamboo Placemat with Traditional Gold Wave Trim (gives every diner station rich handcrafted polish!)
function createPlacematTex() {
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#dfb87c';
  g.fillRect(0, 0, W, H);

  // Horizontal woven bamboo strips
  for (let y = 0; y < H; y += 8) {
    g.fillStyle = (y / 8) % 2 === 0 ? 'rgba(182, 128, 62, 0.28)' : 'rgba(255, 240, 206, 0.22)';
    g.fillRect(0, y, W, 6);
  }
  // Vertical crimson thread bindings
  for (const bx of [54, 160, 352, 458]) {
    g.fillStyle = '#a8222e';
    g.fillRect(bx, 0, 5, H);
  }
  // Deep indigo & gold woven cloth border frame
  g.strokeStyle = '#1b384a';
  g.lineWidth = 22;
  g.strokeRect(11, 11, W - 22, H - 22);
  g.strokeStyle = '#f2c86b';
  g.lineWidth = 4;
  g.strokeRect(24, 24, W - 48, H - 48);

  return finishTex(c, 1, 1);
}

// 3. Hand-Painted Blue & White Porcelain Bowl Glaze + Sesame-Scallion Dipping Sauce!
function createPorcelainTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fcf8ef';
  g.fillRect(0, 0, S, S);
  // Decorative cobalt wave band around bowl exterior
  g.fillStyle = '#244b7a';
  g.fillRect(0, 22, S, 12);
  g.fillStyle = '#d9a441';
  g.fillRect(0, 38, S, 6);
  g.strokeStyle = '#244b7a';
  g.lineWidth = 5;
  for (let x = 0; x <= S; x += 32) {
    g.beginPath();
    g.arc(x, 110, 16, Math.PI, 0);
    g.stroke();
    g.beginPath();
    g.arc(x + 16, 134, 16, Math.PI, 0);
    g.stroke();
  }
  return finishTex(c, 2, 1);
}

function createSauceBowlTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 14, 128, 128, 120);
  grad.addColorStop(0, '#c27b38');
  grad.addColorStop(0.7, '#99531c');
  grad.addColorStop(1, '#5e2c0c');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // Chopped vibrant green scallion rings + white sesame seeds floating in sauce!
  for (let i = 0; i < 16; i++) {
    const a = hash(i * 5) * Math.PI * 2;
    const r = 18 + hash(i * 9) * 76;
    const sx = 128 + Math.cos(a) * r;
    const sy = 128 + Math.sin(a) * r;
    g.strokeStyle = '#48b852';
    g.lineWidth = 5;
    g.beginPath(); g.arc(sx, sy, 8, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = '#fff5d6';
  for (let i = 0; i < 28; i++) {
    const a = hash(i * 13 + 3) * Math.PI * 2;
    const r = 12 + hash(i * 17) * 90;
    g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.8, 0, Math.PI * 2); g.fill();
  }
  return finishTex(c, 1, 1);
}

// 4. Mouthwatering A5 Marbled Wagyu Beef Texture (Crimson with Delicate Cream Marbling!)
function createWagyuTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#c8343a';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(255, 240, 230, 0.85)';
  g.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    g.lineWidth = 3 + hash(i * 3) * 5;
    const y = (i / 24) * S;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(80, y + (hash(i * 7) - 0.5) * 40, 170, y + (hash(i * 11) - 0.5) * 40, S, y + (hash(i * 13) - 0.5) * 26);
    g.stroke();
  }
  return finishTex(c, 1, 1);
}

// 5. Iconic Pink-Swirl Narutomaki Fishcake Face!
function createNarutoTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fffcf5';
  g.fillRect(0, 0, S, S);
  // Crisp pink spiral in center
  g.strokeStyle = '#ff6b8b';
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.beginPath();
  for (let t = 0; t < 18.5; t += 0.15) {
    const r = t * 4.4;
    const x = 128 + Math.cos(t) * r;
    const y = 128 + Math.sin(t) * r;
    if (t === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  // Soft pink outer rim accent
  g.strokeStyle = '#ff85a1';
  g.lineWidth = 14;
  g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
  return finishTex(c, 1, 1);
}

// 6. Glossy Tiger Shrimp Striped Shell Texture
function createShrimpTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fff3e6';
  g.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 42) {
    const grad = g.createLinearGradient(x, 0, x + 28, 0);
    grad.addColorStop(0, '#ff6838');
    grad.addColorStop(0.5, '#ff4d2e');
    grad.addColorStop(1, '#ff8e52');
    g.fillStyle = grad;
    g.fillRect(x, 0, 26, S);
  }
  return finishTex(c, 1, 1);
}

// 7. Woven Bamboo Steamer Texture
function createBambooTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#d9ae6c';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 24) {
    g.fillStyle = (y / 24) % 2 === 0 ? '#cf9e59' : '#e4be82';
    g.fillRect(0, y, S, 22);
    g.fillStyle = 'rgba(110, 66, 22, 0.35)';
    g.fillRect(0, y + 22, S, 2);
  }
  return finishTex(c, 2, 1);
}

function createRadialGlow(c0, c1, c2) {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, c0);
  grad.addColorStop(0.52, c1);
  grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return finishTex(c, 1, 1);
}

// 8. Warm Izakaya / Hot-Pot Dining Room Studio HDR Environment Map (gives hammered copper brass & ceramic glaze genuine specular pop!)
export function createHotpotEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#fff4de');
  grad.addColorStop(0.45, '#f2ca8f');
  grad.addColorStop(0.62, '#7d4425');
  grad.addColorStop(1.0, '#2a140c');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Overhead warm paper pendant lantern softbox
  const lamp = g.createRadialGradient(W * 0.5, H * 0.18, 8, W * 0.5, H * 0.18, 105);
  lamp.addColorStop(0, 'rgba(255, 253, 240, 1.0)');
  lamp.addColorStop(0.5, 'rgba(255, 224, 150, 0.72)');
  lamp.addColorStop(1, 'rgba(255, 224, 150, 0.0)');
  g.fillStyle = lamp;
  g.fillRect(0, 0, W, H);

  // Subtle cool moonlit window rim accent
  const rim = g.createRadialGradient(W * 0.18, H * 0.34, 6, W * 0.18, H * 0.34, 72);
  rim.addColorStop(0, 'rgba(180, 232, 255, 0.85)');
  rim.addColorStop(1, 'rgba(180, 232, 255, 0.0)');
  g.fillStyle = rim;
  g.fillRect(0, 0, W, H);

  const eq = new THREE.CanvasTexture(c);
  eq.mapping = THREE.EquirectangularReflectionMapping;
  eq.colorSpace = THREE.SRGBColorSpace;
  const rt = pmrem.fromEquirectangular(eq);
  eq.dispose();
  pmrem.dispose();
  return rt.texture;
}

function createBowlInsideTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(0.76, '#f6efe0');
  grad.addColorStop(1, '#e6d8be');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // Crisp gold & cobalt heirloom rim rings
  g.strokeStyle = '#d9a441';
  g.lineWidth = 8;
  g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#244b7a';
  g.lineWidth = 6;
  g.beginPath(); g.arc(128, 128, 98, 0, Math.PI * 2); g.stroke();
  // Delicate blue center blossom motif
  g.fillStyle = 'rgba(36, 75, 122, 0.65)';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.beginPath();
    g.ellipse(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20, 12, 6, a, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#d9a441';
  g.beginPath(); g.arc(128, 128, 8, 0, Math.PI * 2); g.fill();
  return finishTex(c, 1, 1);
}

// 8. Glowing Painted Shoji Paper Window Texture (Warm Golden Evening Gradient + Delicate Bamboo Silhouettes!)
function createShojiPaperTex() {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ffd485');
  grad.addColorStop(0.55, '#ffe7b3');
  grad.addColorStop(1.0, '#fff5db');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Subtle soft evening moon glow behind shoji paper
  const glow = g.createRadialGradient(178, 74, 8, 178, 74, 86);
  glow.addColorStop(0, 'rgba(255, 254, 240, 0.95)');
  glow.addColorStop(1, 'rgba(255, 232, 165, 0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // Delicate backlit bamboo stalks & leaves silhouette (Miyazaki / Izakaya warmth!)
  g.strokeStyle = 'rgba(138, 86, 44, 0.24)';
  g.fillStyle = 'rgba(138, 86, 44, 0.24)';
  g.lineWidth = 5;
  for (const [bx, lean] of [[52, 8], [84, -6], [202, -10]]) {
    g.beginPath();
    g.moveTo(bx, H);
    g.quadraticCurveTo(bx + lean, H * 0.5, bx + lean * 1.4, 18);
    g.stroke();
    for (let k = 0; k < 4; k++) {
      const ly = 56 + k * 46;
      const lx = bx + lean * (1 - k * 0.22);
      g.beginPath();
      g.ellipse(lx + (k % 2 === 0 ? 18 : -18), ly, 20, 5, k % 2 === 0 ? -0.45 : 0.45, 0, Math.PI * 2);
      g.fill();
    }
  }
  return finishTex(c, 1, 1);
}

// 9. Warm Cedar Wood Wall Panelling Texture (replaces flat dark brown upper wall!)
function createCedarWallTex() {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#4c2414';
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 32) {
    g.fillStyle = (y / 32) % 2 === 0 ? '#552917' : '#482112';
    g.fillRect(0, y + 1, W, 30);
    g.fillStyle = 'rgba(255, 204, 138, 0.08)';
    g.fillRect(0, y + 2, W, 2);
    g.fillStyle = 'rgba(24, 9, 4, 0.48)';
    g.fillRect(0, y, W, 2);
  }
  return finishTex(c, 4, 2);
}

// 10. Warm Izakaya Signboard Plaque ("HOTPOT HEIST" lacquered wood & gold!)
function createIzakayaSignTex() {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#240f0b';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#f2c86b';
  g.lineWidth = 8;
  g.strokeRect(8, 8, W - 16, H - 16);
  g.strokeStyle = '#b8222a';
  g.lineWidth = 4;
  g.strokeRect(18, 18, W - 36, H - 36);

  // Decorative gold corner knots
  g.fillStyle = '#ffe285';
  for (const [x, y] of [[34, 64], [W - 34, 64]]) {
    g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#ffe89e';
  g.font = '900 44px "Arial Rounded MT Bold", "Arial Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('HOTPOT HEIST', W * 0.5, H * 0.52);
  return finishTex(c, 1, 1);
}

// 11. Ribbed Painted Paper Chochin Lantern Texture (Warm Sunset Glow Gradient + Delicate Red Ribs + Gold Emblem!)
function createLanternPaperTex() {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ff8e47');
  grad.addColorStop(0.25, '#ffd478');
  grad.addColorStop(0.55, '#fff5cc');
  grad.addColorStop(0.85, '#ffbe59');
  grad.addColorStop(1.0, '#e85d38');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Crisp paper bamboo ribs
  g.fillStyle = 'rgba(166, 42, 24, 0.36)';
  for (let y = 24; y < H; y += 26) {
    g.fillRect(0, y, W, 3);
  }
  // Crimson festive bands top & bottom
  g.fillStyle = '#c4242b';
  g.fillRect(0, 0, W, 22);
  g.fillRect(0, H - 22, W, 22);
  return finishTex(c, 1, 1);
}

// 12. Sesame-Glazed Teriyaki Meatball Texture (Glossy Caramel Glaze + Toasted White Sesame Seeds + Chive Specks!)
function createMeatballTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(96, 84, 16, 128, 128, 140);
  grad.addColorStop(0, '#c26938');
  grad.addColorStop(0.55, '#8c3d1c');
  grad.addColorStop(1, '#4f1e0c');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // Toasted white sesame seeds
  g.fillStyle = '#fff3cf';
  for (let i = 0; i < 48; i++) {
    g.save();
    g.translate(hash(i * 5.7) * S, hash(i * 9.3) * S);
    g.rotate(hash(i * 13.1) * Math.PI);
    g.beginPath();
    g.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // Tiny fresh chive specks
  g.fillStyle = '#4ec45a';
  for (let i = 0; i < 18; i++) {
    g.fillRect(hash(i * 17.3) * S, hash(i * 21.1) * S, 6, 4);
  }
  return finishTex(c, 1, 1);
}

// 13. Golden-Seared Crispy Potsticker Dumpling Skin Texture (Caramelized Golden Bottom + Cream Pleat Top!)
function createDumplingTex() {
  const S = 256;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, '#fff4d6');
  grad.addColorStop(0.50, '#f5d293');
  grad.addColorStop(0.82, '#d4863b');
  grad.addColorStop(1.0, '#9e501b');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // Subtle toasted golden sear spots
  for (let i = 0; i < 24; i++) {
    g.fillStyle = 'rgba(176, 86, 26, 0.25)';
    g.beginPath();
    g.arc(hash(i * 7) * S, 130 + hash(i * 11) * 110, 8 + hash(i * 3) * 14, 0, Math.PI * 2);
    g.fill();
  }
  return finishTex(c, 1, 1);
}

export function createHotpotTextures() {
  return {
    walnut: createWalnutTableTex(),
    placemat: createPlacematTex(),
    porcelain: createPorcelainTex(),
    bowlInside: createBowlInsideTex(),
    sauce: createSauceBowlTex(),
    wagyu: createWagyuTex(),
    naruto: createNarutoTex(),
    shrimp: createShrimpTex(),
    bamboo: createBambooTex(),
    shoji: createShojiPaperTex(),
    cedarWall: createCedarWallTex(),
    signPlaque: createIzakayaSignTex(),
    lanternPaper: createLanternPaperTex(),
    meatball: createMeatballTex(),
    dumpling: createDumplingTex(),
    lampPool: createRadialGlow('rgba(255, 226, 108, 0.92)', 'rgba(255, 186, 62, 0.40)', 'rgba(255, 160, 40, 0.0)'),
    shadow: createRadialGlow('rgba(28, 10, 6, 0.52)', 'rgba(28, 10, 6, 0.22)', 'rgba(28, 10, 6, 0.0)'),
    goldHalo: createRadialGlow('rgba(255, 235, 120, 0.96)', 'rgba(255, 195, 58, 0.42)', 'rgba(255, 170, 30, 0.0)'),
    steamPuff: createRadialGlow('rgba(255, 252, 245, 0.65)', 'rgba(255, 250, 240, 0.24)', 'rgba(255, 250, 240, 0.0)'),
  };
}
