import * as THREE from '../vendor/three.module.min.js';

// Zero-Clipping Precision Seating, Bowl-Stack, Sauce-Dish & Over-the-Rim Chopstick Anchors!
export const DINER_ROSTER = [
  {
    id: 'you',
    name: 'BAO',
    label: 'YOU',
    species: 'panda',
    isPlayer: true,
    bodyCol: 0xfffaf2,
    earCol: 0x221d24,
    accentCol: 0xe63946,
    hex: '#ff4d5a',
    seatPos: [0, 5.05],
    bowlPos: [1.56, 4.46],
    saucePos: [-1.36, 4.46],
    pawPos: [0.76, 1.54, 4.48],
    restTip: [0.58, 1.20, 3.22],
    facing: Math.PI,
    chopCol: 0xd9a85b,
  },
  {
    id: 'shiba',
    name: 'KOBE',
    label: 'SHIBA',
    species: 'shiba',
    isPlayer: false,
    bodyCol: 0xf29f4b,
    earCol: 0xd97b29,
    accentCol: 0x2563eb,
    hex: '#f29f4b',
    seatPos: [0, -5.12],
    bowlPos: [-1.56, -4.46],
    saucePos: [1.36, -4.46],
    pawPos: [-0.76, 1.54, -4.54],
    restTip: [-0.58, 1.20, -3.32],
    facing: 0,
    chopCol: 0x3b72c9,
  },
  {
    id: 'cat',
    name: 'YUZU',
    label: 'CAT',
    species: 'cat',
    isPlayer: false,
    bodyCol: 0xf4c65e,
    earCol: 0xd99934,
    accentCol: 0x2ec492,
    hex: '#f5b82e',
    seatPos: [-3.98, -0.15],
    bowlPos: [-3.96, 1.84],
    saucePos: [-3.62, -1.62],
    pawPos: [-3.66, 1.38, 0.88],
    restTip: [-2.86, 1.18, 0.62],
    facing: Math.PI * 0.5,
    chopCol: 0x2ec492,
  },
  {
    id: 'redpanda',
    name: 'MISO',
    label: 'MISO',
    species: 'redpanda',
    isPlayer: false,
    bodyCol: 0xc95a32,
    earCol: 0x3a2018,
    accentCol: 0x9b5de5,
    hex: '#d9643a',
    seatPos: [3.98, -0.15],
    bowlPos: [3.96, -1.84],
    saucePos: [3.62, 1.58],
    pawPos: [3.64, 1.38, -0.78],
    restTip: [2.86, 1.18, -0.56],
    facing: -Math.PI * 0.5,
    chopCol: 0xa663e8,
  },
];

// Smooth LatheGeometry Heirloom Japanese Donburi Porcelain Bowl (curved wall + foot ring + hollow rim!)
function makeDonburiBowlGeo() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.26, 0.055),
    new THREE.Vector2(0.39, 0.14),
    new THREE.Vector2(0.50, 0.26),
    new THREE.Vector2(0.55, 0.34),
    new THREE.Vector2(0.515, 0.35),
    new THREE.Vector2(0.45, 0.26),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.0, 0.08),
  ];
  const geo = new THREE.LatheGeometry(pts, 26);
  geo.computeVertexNormals();
  return geo;
}

// 8-Petal Fluted Flower-Cut Narutomaki Fishcake
function makeFlutedNarutoGeo() {
  const shape = new THREE.Shape();
  const petals = 8;
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = 0.40 + Math.sin(a * petals) * 0.045;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / 0.92 + 0.5, pos.getZ(i) / 0.92 + 0.5);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// Double-Folded Wavy A5 Marbled Wagyu Beef Ribbon
function makeWagyuRibbonGeo() {
  const pts = [
    new THREE.Vector3(-0.40, 0.05, 0.15),
    new THREE.Vector3(-0.18, 0.24, -0.11),
    new THREE.Vector3(0.02, 0.09, 0.14),
    new THREE.Vector3(0.22, 0.25, -0.10),
    new THREE.Vector3(0.42, 0.07, 0.13),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 26, 0.155, 10, false);
  geo.scale(1.0, 0.56, 1.50);
  geo.computeVertexNormals();
  return geo;
}

// Rounded Beveled Toasted Cheese Mochi Pillow
function makeMochiPillowGeo() {
  const s = new THREE.Shape();
  const w = 0.30;
  const h = 0.22;
  const r = 0.08;
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.05,
    bevelThickness: 0.05,
  });
  geo.rotateX(-Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

// Authentic Half-Moon Crescent Potsticker Gyoza Body
function makeGyozaCrescentGeo() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 0.12, 0.12),
    new THREE.Vector3(-0.18, 0.20, -0.06),
    new THREE.Vector3(0.0, 0.22, -0.10),
    new THREE.Vector3(0.18, 0.20, -0.06),
    new THREE.Vector3(0.42, 0.12, 0.12),
  ]);
  const geo = new THREE.TubeGeometry(curve, 20, 0.19, 12, false);
  geo.scale(1.0, 0.88, 1.15);
  geo.computeVertexNormals();
  return geo;
}

export function createHotpotModels(tex) {
  const donburiBowlGeo = makeDonburiBowlGeo();
  const flutedNarutoGeo = makeFlutedNarutoGeo();
  const wagyuRibbonGeo = makeWagyuRibbonGeo();
  const mochiPillowGeo = makeMochiPillowGeo();
  const gyozaCrescentGeo = makeGyozaCrescentGeo();

  const mEye = new THREE.MeshPhysicalMaterial({ color: 0x18131d, roughness: 0.05, clearcoat: 1.0 });
  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8f3ea, roughness: 0.28, clearcoat: 0.35 });
  const mChefHat = new THREE.MeshStandardMaterial({ color: 0xede5d7, roughness: 0.68, metalness: 0.0 });
  const mPinkInner = new THREE.MeshStandardMaterial({ color: 0xf59eb0, roughness: 0.65 });
  const mBlush = new THREE.MeshStandardMaterial({ color: 0xff7b95, roughness: 0.72 });
  const mMouth = new THREE.MeshStandardMaterial({ color: 0xd64550, roughness: 0.4 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xffd24d, metalness: 0.78, roughness: 0.18 });
  const mGoldGlow = new THREE.MeshStandardMaterial({
    color: 0xffe46b,
    emissive: 0xff9d00,
    emissiveIntensity: 0.95,
    metalness: 0.62,
    roughness: 0.16,
  });
  const mPorcelain = new THREE.MeshPhysicalMaterial({ color: 0xf4ece0, map: tex.porcelain, roughness: 0.24, clearcoat: 0.55 });
  const mPorcelainInside = new THREE.MeshPhysicalMaterial({ color: 0xf5ede2, map: tex.bowlInside, roughness: 0.22, clearcoat: 0.58 });
  const mBowlGoldLip = new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.75, roughness: 0.22 });

  // Gourmet Sculpted Food Materials
  const mWagyuRaw = new THREE.MeshPhysicalMaterial({ map: tex.wagyu, roughness: 0.26, clearcoat: 0.68 });
  const mShrimp = new THREE.MeshPhysicalMaterial({ map: tex.shrimp, roughness: 0.14, clearcoat: 0.96 });
  const mDumpling = new THREE.MeshPhysicalMaterial({ map: tex.dumpling, roughness: 0.28, clearcoat: 0.48 });
  const mSearedCrust = new THREE.MeshStandardMaterial({ color: 0xb55d1c, roughness: 0.55 });
  const mNarutoTop = new THREE.MeshPhysicalMaterial({ map: tex.naruto, roughness: 0.22, clearcoat: 0.72 });
  const mNori = new THREE.MeshStandardMaterial({ color: 0x173626, roughness: 0.65 });
  const mScallion = new THREE.MeshStandardMaterial({ color: 0x3da84c, roughness: 0.36 });
  const mMeatball = new THREE.MeshPhysicalMaterial({ map: tex.meatball, roughness: 0.18, clearcoat: 0.94 });
  const mSkewer = new THREE.MeshStandardMaterial({ color: 0xe3bd7e, roughness: 0.52 });
  const mCheeseCrust = new THREE.MeshPhysicalMaterial({ color: 0xf0b254, roughness: 0.34, clearcoat: 0.45 });
  const mMeltedCheese = new THREE.MeshPhysicalMaterial({
    color: 0xffdc47,
    emissive: 0x996500,
    emissiveIntensity: 0.24,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const mLobster = new THREE.MeshPhysicalMaterial({
    color: 0xff4620,
    emissive: 0xa82a00,
    emissiveIntensity: 0.38,
    roughness: 0.12,
    metalness: 0.22,
    clearcoat: 1.0,
  });
  const mButter = new THREE.MeshPhysicalMaterial({ color: 0xfff08a, roughness: 0.16, clearcoat: 0.92 });
  const mPepper = new THREE.MeshPhysicalMaterial({
    color: 0xff1a2b,
    emissive: 0xa8000c,
    emissiveIntensity: 0.48,
    roughness: 0.12,
    clearcoat: 1.0,
  });
  const mGreenStem = new THREE.MeshStandardMaterial({ color: 0x2a943e, roughness: 0.38 });
  const mSpicySteam = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.52, 0.22) });
  const mDizzyStar = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.35, 0.45) });

  function plushMat(col) {
    return new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.55,
      sheen: 0.68,
      sheenRoughness: 0.56,
      sheenColor: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.5),
      clearcoat: 0.10,
    });
  }

  function makeSingleBowlMesh() {
    const bg = new THREE.Group();
    const shell = new THREE.Mesh(donburiBowlGeo, mPorcelain);
    shell.castShadow = true;
    shell.receiveShadow = true;
    bg.add(shell);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.45, 22), mPorcelainInside);
    inner.rotation.x = -Math.PI * 0.5;
    inner.position.y = 0.27;
    bg.add(inner);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.022, 8, 26), mBowlGoldLip);
    lip.rotation.x = Math.PI * 0.5;
    lip.position.y = 0.345;
    bg.add(lip);
    return bg;
  }

  // ==================== 1. TOY-CRAFT SCULPTED 3D GOURMET FOODS ====================
  function buildFood(kind) {
    const g = new THREE.Group();
    let mainMat = null;
    let radius = 0.48;
    let pts = 60;
    let label = 'YUM!';
    let isTrap = false;
    let isBouncy = false;
    let isCheese = false;
    let isJackpot = false;

    if (kind === 'wagyu') {
      // Double-Folded A5 Marbled Wagyu Beef Ribbon + Melting Golden Butter Pat + Scallion Rings!
      mainMat = mWagyuRaw.clone();
      const ribbon = new THREE.Mesh(wagyuRibbonGeo, mainMat);
      ribbon.position.y = 0.06;
      ribbon.castShadow = true;
      g.add(ribbon);
      const butter = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.085, 0.21), mButter);
      butter.position.set(0.02, 0.26, 0.02);
      butter.rotation.y = 0.45;
      g.add(butter);
      for (const [sx, sz] of [[-0.14, 0.14], [0.16, -0.08]]) {
        const sc = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.022, 6, 12), mScallion);
        sc.rotation.x = Math.PI * 0.5;
        sc.position.set(sx, 0.26, sz);
        g.add(sc);
      }
      radius = 0.50;
      pts = 95;
      label = 'A5 WAGYU!';
    } else if (kind === 'shrimp') {
      // Smooth Curled TubeGeometry King Tiger Prawn + Shell Ribs + 3-Blade Crimson Tail + Whiskers!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.14, 0.18),
        new THREE.Vector3(-0.18, 0.22, -0.14),
        new THREE.Vector3(0.10, 0.22, -0.20),
        new THREE.Vector3(0.32, 0.16, -0.02),
        new THREE.Vector3(0.38, 0.11, 0.18),
      ]);
      const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.175, 12, false), mShrimp);
      body.scale.set(1.0, 0.90, 1.0);
      body.castShadow = true;
      g.add(body);
      const headCap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), mShrimp);
      headCap.position.set(-0.36, 0.14, 0.18);
      g.add(headCap);
      for (let i = 1; i <= 4; i++) {
        const pt = curve.getPoint(i * 0.18);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.022, 6, 14), mLobster);
        band.position.copy(pt);
        band.rotation.y = (i - 2.5) * 0.65;
        g.add(band);
      }
      // 3-Blade Fanned Crimson Prawn Tail
      for (const a of [-0.45, 0, 0.45]) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.30, 6), mLobster);
        fin.position.set(0.45, 0.10, 0.28 + a * 0.20);
        fin.rotation.set(Math.PI * 0.5, 0, -0.45 + a);
        g.add(fin);
      }
      // Glossy Prawn Eyes + Sweeping Whiskers
      for (const ez of [0.10, 0.26]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 6), mEye);
        eye.position.set(-0.49, 0.18, ez);
        g.add(eye);
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.005, 0.34, 6), mGold);
        wh.position.set(-0.56, 0.16, ez + (ez > 0.18 ? 0.08 : -0.08));
        wh.rotation.set(0, 0, 1.25);
        g.add(wh);
      }
      radius = 0.49;
      pts = 105;
      label = 'TIGER PRAWN!';
    } else if (kind === 'dumpling') {
      // Authentic Half-Moon Crescent Crispy-Bottom Potsticker Gyoza with 7 Pinched Spine Pleats!
      const body = new THREE.Mesh(gyozaCrescentGeo, mDumpling);
      body.castShadow = true;
      g.add(body);
      const sear = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), mSearedCrust);
      sear.scale.set(1.22, 1.0, 0.68);
      sear.position.set(0, 0.05, 0.04);
      g.add(sear);
      for (let i = -3; i <= 3; i++) {
        const u = i / 3;
        const pleat = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), mDumpling);
        pleat.position.set(u * 0.36, 0.33 - Math.abs(u) * 0.08, -0.09 + u * u * 0.18);
        pleat.scale.set(0.75, 1.15, 0.44);
        g.add(pleat);
      }
      radius = 0.47;
      pts = 75;
      label = 'GYOZA!';
    } else if (kind === 'naruto') {
      // 8-Petal Fluted Flower-Cut Narutomaki + Dark-Emerald Nori Belt + Golden Yuzu Garnish!
      const disc = new THREE.Mesh(flutedNarutoGeo, mNarutoTop);
      disc.position.y = 0.02;
      disc.castShadow = true;
      g.add(disc);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.84), mNori);
      nori.position.y = 0.12;
      g.add(nori);
      const yuzuBit = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.18), mButter);
      yuzuBit.position.set(0, 0.25, 0);
      yuzuBit.rotation.y = 0.5;
      g.add(yuzuBit);
      radius = 0.46;
      pts = 65;
      label = 'NARUTO!';
    } else if (kind === 'meatball') {
      // Yakitori Flat-Paddle Bamboo Skewer + Twin Sesame Teriyaki Meatballs + Green Negi Scallion Center!
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.024, 1.14, 8), mSkewer);
      stick.rotation.z = Math.PI * 0.5;
      stick.position.y = 0.21;
      g.add(stick);
      const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.13), mSkewer);
      paddle.position.set(-0.56, 0.21, 0);
      g.add(paddle);
      const negi = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 12), mScallion);
      negi.rotation.z = Math.PI * 0.5;
      negi.position.set(0.04, 0.21, 0);
      g.add(negi);
      for (const sx of [-0.22, 0.30]) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), mMeatball);
        b.position.set(sx, 0.21, 0);
        b.castShadow = true;
        g.add(b);
      }
      radius = 0.48;
      pts = 125;
      label = 'BOUNCY SKEWER!';
      isBouncy = true;
    } else if (kind === 'cheese') {
      // Rounded Beveled Toasted Cheese Mochi Pillow + Nori Wrap + Bubbling Golden Cheddar Crown!
      const pillow = new THREE.Mesh(mochiPillowGeo, mCheeseCrust);
      pillow.position.y = 0.04;
      pillow.castShadow = true;
      g.add(pillow);
      const ooze = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mMeltedCheese);
      ooze.scale.set(1.25, 0.58, 1.05);
      ooze.position.set(0.08, 0.28, 0.06);
      g.add(ooze);
      const drip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mMeltedCheese);
      drip.scale.set(0.85, 1.35, 0.85);
      drip.position.set(0.28, 0.17, 0.12);
      g.add(drip);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.56), mNori);
      nori.position.set(-0.08, 0.16, 0);
      g.add(nori);
      radius = 0.48;
      pts = 115;
      label = 'CHEESE PULL!!';
      isCheese = true;
    } else if (kind === 'lobster') {
      // ROYAL GOLDEN KING LOBSTER TAIL + TWIN V-SHAPED SCISSOR CLAWS + ANTENNAE + MINI CROWN!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, 0.14, 0.18),
        new THREE.Vector3(-0.16, 0.30, -0.24),
        new THREE.Vector3(0.22, 0.28, -0.20),
        new THREE.Vector3(0.46, 0.14, 0.18),
      ]);
      const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.24, 14, false), mLobster);
      body.castShadow = true;
      g.add(body);
      for (let i = 0; i < 4; i++) {
        const pt = curve.getPoint(0.18 + i * 0.21);
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.044, 8, 16), mGoldGlow);
        rib.position.copy(pt);
        rib.rotation.y = (i - 1.5) * 0.55;
        g.add(rib);
      }
      // Twin Open V-Shaped Scissor Pincer Claws!
      for (const sx of [-1, 1]) {
        const clawG = new THREE.Group();
        const outerP = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mLobster);
        outerP.scale.set(1.35, 0.65, 0.72);
        clawG.add(outerP);
        const thumb = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 8), mLobster);
        thumb.position.set(-sx * 0.10, 0, 0.14);
        thumb.rotation.set(Math.PI * 0.5, 0, sx * 0.45);
        clawG.add(thumb);
        clawG.position.set(sx * 0.44, 0.20, 0.32);
        clawG.rotation.y = sx > 0 ? -0.55 : 0.55;
        g.add(clawG);
      }
      // Sweeping Golden Lobster Antennae
      for (const sx of [-1, 1]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.55, 6), mGoldGlow);
        ant.position.set(sx * 0.26, 0.30, 0.44);
        ant.rotation.set(1.1, 0, -sx * 0.52);
        g.add(ant);
      }
      // Royal Mini Golden Crown + Herb Butter Pat!
      const miniCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.13, 10), mGoldGlow);
      miniCrown.position.set(0, 0.52, -0.18);
      g.add(miniCrown);
      const butter = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.22), mButter);
      butter.position.set(0, 0.44, -0.18);
      butter.rotation.y = 0.4;
      g.add(butter);

      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.95, 1.95),
        new THREE.MeshBasicMaterial({ map: tex.goldHalo, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = -0.02;
      g.add(halo);
      radius = 0.60;
      pts = 300;
      label = 'KING LOBSTER!!';
      isJackpot = true;
    } else {
      // FIERY DEVIL GHOST PEPPER (Angry Brows + Tiny Devil Horns + 5-Point Green Star Calyx!)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.14, 0),
        new THREE.Vector3(0.0, 0.08, 0.09),
        new THREE.Vector3(0.34, 0.24, -0.05),
      ]);
      const pod = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.155, 10, false), mPepper);
      pod.castShadow = true;
      g.add(pod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mPepper);
      tip.position.set(-0.36, 0.14, 0);
      g.add(tip);
      const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.08, 6), mGreenStem);
      calyx.position.set(0.35, 0.26, -0.05);
      calyx.rotation.z = -0.52;
      g.add(calyx);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.055, 0.22, 8), mGreenStem);
      stem.position.set(0.42, 0.38, -0.05);
      stem.rotation.z = -0.45;
      g.add(stem);
      // Angry little cartoon eyebrows & tiny mischievous devil horns!
      for (const sx of [-1, 1]) {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.04), mButter);
        brow.position.set(sx * 0.09, 0.25, 0.17);
        brow.rotation.z = sx * 0.40;
        g.add(brow);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 6), mGold);
        horn.position.set(sx * 0.11, 0.33, 0.05);
        horn.rotation.z = -sx * 0.35;
        g.add(horn);
      }
      radius = 0.44;
      pts = -40;
      label = 'TOO SPICY!!';
      isTrap = true;
    }

    const readyHalo = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.85, radius * 1.15, 22),
      new THREE.MeshBasicMaterial({
        color: isJackpot ? 0xffe46b : isTrap ? 0xff2e44 : 0xffe066,
        transparent: true,
        opacity: isJackpot ? 0.92 : 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    readyHalo.rotation.x = -Math.PI * 0.5;
    readyHalo.position.y = 0.02;
    g.add(readyHalo);

    return {
      group: g,
      kind,
      mainMat,
      readyHalo,
      radius,
      pts,
      label,
      isTrap,
      isBouncy,
      isCheese,
      isJackpot,
    };
  }

  // ==================== 2. EXPRESSIVE PIXAR-TOY DINERS + HAPPI JACKETS + DIZZY STARS + CHOPSTICKS ====================
  function buildDiner(spec) {
    const root = new THREE.Group();
    const mBody = plushMat(spec.bodyCol);
    const mEar = plushMat(spec.earCol);
    const mAcc = new THREE.MeshPhysicalMaterial({ color: spec.accentCol, roughness: 0.32, clearcoat: 0.45 });
    const mObi = new THREE.MeshStandardMaterial({ color: 0x241418, roughness: 0.58 });

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.85),
      new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI * 0.5;
    sh.position.y = 0.03;
    root.add(sh);

    const rig = new THREE.Group();
    root.add(rig);

    // Sculpted Happi Festival Jacket Torso + Waist Obi Belt + Crisp V-Collar Lapels!
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 16), mAcc);
    torso.scale.set(1.16, 0.76, 0.88);
    torso.position.y = 0.38;
    torso.castShadow = true;
    rig.add(torso);

    const obi = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.075, 8, 24), mObi);
    obi.rotation.x = Math.PI * 0.5;
    obi.scale.set(1.12, 0.86, 1.0);
    obi.position.y = 0.28;
    rig.add(obi);

    const obiBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), mGold);
    obiBuckle.position.set(0, 0.28, 0.48);
    rig.add(obiBuckle);

    for (const sx of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.08), mWhite);
      lapel.position.set(sx * 0.14, 0.52, 0.43);
      lapel.rotation.z = sx * 0.38;
      rig.add(lapel);
    }

    // Fluffy Striped Tail peeking behind MISO Red Panda!
    if (spec.species === 'redpanda') {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.44, 8, 12), mBody);
      tail.position.set(0, 0.32, -0.58);
      tail.rotation.x = -0.95;
      rig.add(tail);
      const tStripe = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.045, 6, 12), mEar);
      tStripe.position.set(0, 0.38, -0.68);
      tStripe.rotation.x = 0.55;
      rig.add(tStripe);
    }

    const head = new THREE.Group();
    head.position.set(0, 1.00, 0.04);
    rig.add(head);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), mBody);
    headMesh.scale.set(1.08, 0.94, 1.0);
    headMesh.castShadow = true;
    head.add(headMesh);

    // Expressive Multi-Glint Pixar Eyes + Cheek Blush + Species Details
    for (const sx of [-1, 1]) {
      if (spec.species === 'panda') {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mEar);
        patch.scale.set(1.05, 1.25, 0.45);
        patch.position.set(sx * 0.19, 0.05, 0.44);
        patch.rotation.z = -sx * 0.24;
        head.add(patch);
      } else if (spec.species === 'shiba') {
        // Adorable creamy Shiba Inu eyebrow dots ("maro")!
        const maro = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mWhite);
        maro.scale.set(1.2, 0.85, 0.5);
        maro.position.set(sx * 0.18, 0.19, 0.47);
        head.add(maro);
      } else if (spec.species === 'redpanda') {
        // White fluffy cheek fur tufts on MISO!
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mWhite);
        tuft.scale.set(1.25, 0.78, 0.55);
        tuft.position.set(sx * 0.34, -0.06, 0.36);
        head.add(tuft);
      } else if (spec.species === 'cat') {
        // Delicate 3D cat whisker sprigs on YUZU!
        for (const dy of [-0.04, 0.03]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 5), mEye);
          wh.position.set(sx * 0.45, -0.06 + dy, 0.36);
          wh.rotation.z = Math.PI * 0.5 + sx * dy * 2.5;
          head.add(wh);
        }
      }

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.090, 14, 10), mEye);
      eye.position.set(sx * 0.19, 0.06, 0.49);
      head.add(eye);
      // Primary + secondary sparkle glint in each eye!
      const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), mWhite);
      glint1.position.set(sx * 0.19 + 0.026, 0.095, 0.552);
      head.add(glint1);
      const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 5), mWhite);
      glint2.position.set(sx * 0.19 - 0.024, 0.036, 0.554);
      head.add(glint2);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mBlush);
      cheek.scale.set(1.25, 0.72, 0.42);
      cheek.position.set(sx * 0.34, -0.08, 0.40);
      head.add(cheek);
    }

    if (spec.species === 'panda') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mEar);
        ear.position.set(sx * 0.39, 0.38, -0.02);
        head.add(ear);
      }
      // Sculpted 8-Pleat Matte Cotton Chef Toque Hat + Crimson Brim Piping + Hachimaki Ribbon Tails!
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.075, 10, 26), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
      const toqueGroup = new THREE.Group();
      toqueGroup.rotation.x = -0.05;
      const toqueBase = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.29, 0.26, 20), mChefHat);
      toqueBase.position.y = 0.53;
      toqueBase.castShadow = true;
      toqueGroup.add(toqueBase);
      const toquePiping = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 8, 22), mAcc);
      toquePiping.rotation.x = Math.PI * 0.5;
      toquePiping.position.y = 0.42;
      toqueGroup.add(toquePiping);
      const toqueCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mChefHat);
      toqueCore.position.y = 0.72;
      toqueGroup.add(toqueCore);
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), mChefHat);
        puff.scale.set(1.0, 0.92, 1.0);
        puff.position.set(Math.cos(a) * 0.24, 0.72 + (p % 2) * 0.03, Math.sin(a) * 0.24);
        puff.castShadow = true;
        toqueGroup.add(puff);
      }
      head.add(toqueGroup);

      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mChefHat);
      knot.position.set(0, 0.22, -0.53);
      head.add(knot);
      for (const sx of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.24, 6, 10), mAcc);
        tail.position.set(sx * 0.14, 0.14, -0.62);
        tail.rotation.set(0.58, 0, sx * 0.42);
        head.add(tail);
      }
    } else {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.40, 12), mEar);
        ear.position.set(sx * 0.35, 0.44, 0);
        ear.rotation.z = -sx * 0.32;
        head.add(ear);
        const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.24, 10), mPinkInner);
        innerEar.position.set(sx * 0.35, 0.42, 0.08);
        innerEar.rotation.z = -sx * 0.32;
        head.add(innerEar);
      }
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.068, 10, 24), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
      const bandGem = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mGold);
      bandGem.position.set(0, 0.23, 0.51);
      head.add(bandGem);
    }

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), mWhite);
    snout.scale.set(1.18, 0.78, 0.72);
    snout.position.set(0, -0.08, 0.48);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), mEye);
    nose.position.set(0, -0.03, 0.57);
    head.add(nose);

    // Expressive Happy Open-Chomp Mouth (pops open when eating a tasty morsel!)
    const happyMouth = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), mMouth);
    happyMouth.scale.set(1.15, 0.95, 0.5);
    happyMouth.position.set(0, -0.15, 0.52);
    happyMouth.visible = false;
    head.add(happyMouth);

    // Articulated Chubby Waving Paws (pawR smoothly reaches toward chopsticks!)
    const pawL = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawL.position.set(-0.58, 0.56, 0.18);
    pawL.rotation.z = -0.55;
    pawL.castShadow = true;
    rig.add(pawL);
    const pawR = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawR.position.set(0.58, 0.58, 0.20);
    pawR.rotation.z = 0.55;
    pawR.castShadow = true;
    rig.add(pawR);

    // Fiery Sculpted Spicy Steam-Jets Puffing Out BOTH Ears!
    const spicyGlow = new THREE.Group();
    for (const sx of [-1, 1]) {
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.48, 10), mSpicySteam);
      jet.position.set(sx * 0.72, 0.12, 0);
      jet.rotation.z = -sx * Math.PI * 0.5;
      spicyGlow.add(jet);
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mWhite);
      puff.position.set(sx * 0.96, 0.14, 0);
      spicyGlow.add(puff);
    }
    spicyGlow.visible = false;
    head.add(spicyGlow);

    // Orbiting Cartoon 3D Dizzy Stars (appears when parried or defeated in Tug-of-War!)
    const dizzyRing = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), mDizzyStar);
      star.position.set(Math.cos(a) * 0.54, 0, Math.sin(a) * 0.54);
      dizzyRing.add(star);
    }
    dizzyRing.position.y = spec.species === 'panda' ? 0.98 : 0.68;
    dizzyRing.visible = false;
    head.add(dizzyRing);

    // Gleaming Golden Victory Crown
    const crown = new THREE.Group();
    const cBand = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, 0.20, 16), mGoldGlow);
    crown.add(cBand);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), mGoldGlow);
      sp.position.set(Math.cos(a) * 0.25, 0.20, Math.sin(a) * 0.25);
      crown.add(sp);
    }
    crown.position.y = spec.species === 'panda' ? 1.02 : 0.62;
    crown.visible = false;
    head.add(crown);

    // ==================== PRECISION PROPORTIONED GOLD-INLAID 3D CHOPSTICKS (ZERO FACE/RIM CLIPPING!) ====================
    const chopRoot = new THREE.Group();
    const chopMat = new THREE.MeshPhysicalMaterial({ color: spec.chopCol, roughness: 0.22, clearcoat: 0.80 });
    const chopGoldMat = mGoldGlow;
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x382012, roughness: 0.38 });

    const stickMeshes = [];
    function makeStick(isRight) {
      const pivot = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.026, 1.06, 10), chopMat);
      stick.rotation.x = Math.PI * 0.5;
      stick.position.z = 0.66;
      stick.castShadow = true;
      pivot.add(stick);
      stickMeshes.push(stick);

      const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.11, 10), mGold);
      goldRing.rotation.x = Math.PI * 0.5;
      goldRing.position.z = 0.98;
      pivot.add(goldRing);

      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.019, 0.26, 8), tipMat);
      tip.rotation.x = Math.PI * 0.5;
      tip.position.z = 0.13;
      pivot.add(tip);
      pivot.position.x = isRight ? 0.064 : -0.064;
      return pivot;
    }
    const stickL = makeStick(false);
    const stickR = makeStick(true);
    chopRoot.add(stickL);
    chopRoot.add(stickR);

    // ==================== NESTED LATHEGEOMETRY HEIRLOOM DONBURI BOWL STACK ====================
    const bowlStack = new THREE.Group();
    bowlStack.add(makeSingleBowlMesh());

    return {
      root,
      rig,
      head,
      pawL,
      pawR,
      happyMouth,
      spicyGlow,
      dizzyRing,
      crown,
      chopRoot,
      stickL,
      stickR,
      stickMeshes,
      chopMat,
      chopGoldMat,
      bowlStack,
      makeSingleBowlMesh,
    };
  }

  return {
    buildFood,
    buildDiner,
    mats: { mWhite, mPorcelain, mPorcelainInside, mMeltedCheese, mGold, mGoldGlow },
  };
}
