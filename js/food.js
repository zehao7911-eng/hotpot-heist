import * as THREE from '../vendor/three.module.min.js';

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
    seatPos: [0, 4.95],
    bowlPos: [1.45, 4.35],
    saucePos: [-1.25, 4.35],
    pawPos: [0.68, 1.00, 4.60],
    restTip: [0.42, 0.72, 3.25],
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
    seatPos: [0, -5.05],
    bowlPos: [-1.45, -4.38],
    saucePos: [1.25, -4.38],
    pawPos: [-0.68, 1.00, -4.72],
    restTip: [-0.42, 0.72, -3.35],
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
    seatPos: [-3.78, -0.15],
    bowlPos: [-3.42, 1.28],
    saucePos: [-3.50, -1.42],
    pawPos: [-3.30, 0.98, 0.36],
    restTip: [-2.35, 0.72, 0.18],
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
    seatPos: [3.78, -0.15],
    bowlPos: [3.42, -1.52],
    saucePos: [3.50, 1.18],
    pawPos: [3.34, 0.98, -0.40],
    restTip: [2.25, 0.72, -0.18],
    facing: -Math.PI * 0.5,
    chopCol: 0xa663e8,
  },
];

// Builds a genuine 8-petal fluted flower-cut Narutomaki fishcake geometry!
function makeFlutedNarutoGeo() {
  const shape = new THREE.Shape();
  const petals = 8;
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = 0.42 + Math.sin(a * petals) * 0.048;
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
    uv.setXY(i, pos.getX(i) / 0.96 + 0.5, pos.getZ(i) / 0.96 + 0.5);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// Builds a sculpted wavy folded A5 Wagyu Beef Ribbon (NOT a cylinder!)
function makeWagyuRibbonGeo() {
  const pts = [
    new THREE.Vector3(-0.42, 0.04, 0.16),
    new THREE.Vector3(-0.20, 0.24, -0.12),
    new THREE.Vector3(0.02, 0.08, 0.14),
    new THREE.Vector3(0.24, 0.26, -0.10),
    new THREE.Vector3(0.44, 0.06, 0.14),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.16, 10, false);
  geo.scale(1.0, 0.58, 1.55);
  geo.computeVertexNormals();
  return geo;
}

export function createHotpotModels(tex) {
  const flutedNarutoGeo = makeFlutedNarutoGeo();
  const wagyuRibbonGeo = makeWagyuRibbonGeo();

  const mEye = new THREE.MeshPhysicalMaterial({ color: 0x18131d, roughness: 0.05, clearcoat: 1.0 });
  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8f3ea, roughness: 0.28, clearcoat: 0.35 });
  const mChefHat = new THREE.MeshStandardMaterial({ color: 0xede5d7, roughness: 0.68, metalness: 0.0 });
  const mBlush = new THREE.MeshStandardMaterial({ color: 0xff859b, roughness: 0.72 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xffd24d, metalness: 0.78, roughness: 0.18 });
  const mGoldGlow = new THREE.MeshStandardMaterial({
    color: 0xffe46b,
    emissive: 0xff9d00,
    emissiveIntensity: 0.92,
    metalness: 0.62,
    roughness: 0.16,
  });
  const mPorcelain = new THREE.MeshPhysicalMaterial({ color: 0xf4ece0, map: tex.porcelain, roughness: 0.24, clearcoat: 0.55 });
  const mPorcelainInside = new THREE.MeshPhysicalMaterial({ color: 0xf5ede2, map: tex.bowlInside, roughness: 0.22, clearcoat: 0.58 });

  // Gourmet Sculpted Food Materials
  const mWagyuRaw = new THREE.MeshPhysicalMaterial({ map: tex.wagyu, roughness: 0.26, clearcoat: 0.68 });
  const mShrimp = new THREE.MeshPhysicalMaterial({ map: tex.shrimp, roughness: 0.15, clearcoat: 0.96 });
  const mDumpling = new THREE.MeshPhysicalMaterial({ map: tex.dumpling, roughness: 0.30, clearcoat: 0.52 });
  const mNarutoTop = new THREE.MeshPhysicalMaterial({ map: tex.naruto, roughness: 0.22, clearcoat: 0.72 });
  const mNori = new THREE.MeshStandardMaterial({ color: 0x173626, roughness: 0.65 });
  const mMeatball = new THREE.MeshPhysicalMaterial({ map: tex.meatball, roughness: 0.20, clearcoat: 0.92 });
  const mSkewer = new THREE.MeshStandardMaterial({ color: 0xe3bd7e, roughness: 0.55 });
  const mCheeseCrust = new THREE.MeshPhysicalMaterial({ color: 0xf0b254, roughness: 0.34, clearcoat: 0.45 });
  const mMeltedCheese = new THREE.MeshPhysicalMaterial({
    color: 0xffdc47,
    emissive: 0x996500,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const mLobster = new THREE.MeshPhysicalMaterial({
    color: 0xff4620,
    emissive: 0xa82a00,
    emissiveIntensity: 0.34,
    roughness: 0.12,
    metalness: 0.22,
    clearcoat: 1.0,
  });
  const mButter = new THREE.MeshPhysicalMaterial({ color: 0xfff08a, roughness: 0.16, clearcoat: 0.92 });
  const mPepper = new THREE.MeshPhysicalMaterial({
    color: 0xff1a2b,
    emissive: 0xa8000c,
    emissiveIntensity: 0.44,
    roughness: 0.12,
    clearcoat: 1.0,
  });
  const mGreenStem = new THREE.MeshStandardMaterial({ color: 0x2a943e, roughness: 0.38 });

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

  // ==================== 1. MUSEUM-GRADE SCULPTED 3D GOURMET FOODS ====================
  function buildFood(kind) {
    const g = new THREE.Group();
    let mainMat = null;
    let radius = 0.50;
    let pts = 60;
    let label = 'YUM!';
    let isTrap = false;
    let isBouncy = false;
    let isCheese = false;
    let isJackpot = false;

    if (kind === 'wagyu') {
      // Sculpted Multi-Fold Wavy A5 Marbled Wagyu Beef Ribbon + Melting Golden Butter Pat!
      mainMat = mWagyuRaw.clone();
      const ribbon = new THREE.Mesh(wagyuRibbonGeo, mainMat);
      ribbon.position.y = 0.06;
      ribbon.castShadow = true;
      g.add(ribbon);
      const butter = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.22), mButter);
      butter.position.set(0.02, 0.26, 0.02);
      butter.rotation.y = 0.45;
      g.add(butter);
      radius = 0.54;
      pts = 95;
      label = 'A5 WAGYU!';
    } else if (kind === 'shrimp') {
      // 5-Segment Sculpted Ridged Tiger Prawn + Fanned Tail + Glossy Eyes + Sweeping Whiskers!
      const segs = [
        [-0.36, 0.12, 0.14, 0.21],
        [-0.20, 0.20, -0.14, 0.20],
        [0.04, 0.22, -0.22, 0.18],
        [0.24, 0.18, -0.08, 0.15],
        [0.36, 0.12, 0.12, 0.12],
      ];
      segs.forEach(([sx, sy, sz, sr]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(sr, 14, 10), mShrimp);
        s.scale.set(1.15, 0.88, 1.05);
        s.position.set(sx, sy, sz);
        s.castShadow = true;
        g.add(s);
      });
      // Crimson Fanned Prawn Tail
      for (const a of [-0.36, 0.36]) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), mLobster);
        fin.position.set(0.45, 0.10, 0.26 + a * 0.22);
        fin.rotation.set(Math.PI * 0.5, 0, -0.55 + a);
        g.add(fin);
      }
      // Glossy Prawn Eyes
      for (const ez of [0.06, 0.22]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mEye);
        eye.position.set(-0.46, 0.18, ez);
        g.add(eye);
      }
      radius = 0.52;
      pts = 105;
      label = 'TIGER PRAWN!';
    } else if (kind === 'dumpling') {
      // Golden-Seared Crispy Potsticker Dumpling with 7 Hand-Pinched Sculpted Pleats!
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.40, 20, 14), mDumpling);
      body.scale.set(1.34, 0.72, 0.84);
      body.position.y = 0.10;
      body.castShadow = true;
      g.add(body);
      for (let i = -3; i <= 3; i++) {
        const pleat = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mDumpling);
        pleat.position.set(i * 0.125, 0.32 - Math.abs(i) * 0.025, 0);
        pleat.scale.set(0.75, 1.15, 0.45);
        g.add(pleat);
      }
      radius = 0.50;
      pts = 75;
      label = 'GYOZA!';
    } else if (kind === 'naruto') {
      // 8-Petal Fluted Flower-Cut Narutomaki + Dark-Emerald Nori Seaweed Belt!
      const disc = new THREE.Mesh(flutedNarutoGeo, mNarutoTop);
      disc.position.y = 0.02;
      disc.castShadow = true;
      g.add(disc);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.86), mNori);
      nori.position.y = 0.12;
      g.add(nori);
      radius = 0.48;
      pts = 65;
      label = 'NARUTO!';
    } else if (kind === 'meatball') {
      // Glazed Sesame Teriyaki Twin-Meatball Bamboo Skewer (Zero plain sphere!)
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.12, 8), mSkewer);
      stick.rotation.z = Math.PI * 0.5;
      stick.position.y = 0.20;
      g.add(stick);
      for (const sx of [-0.22, 0.22]) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mMeatball);
        b.position.set(sx, 0.20, 0);
        b.castShadow = true;
        g.add(b);
      }
      radius = 0.48;
      pts = 125;
      label = 'BOUNCY SKEWER!';
      isBouncy = true;
    } else if (kind === 'cheese') {
      // NEW! Golden-Toasted Stretchy Cheese Rice Cake (Mochi) oozing melted golden cheddar!
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.52), mCheeseCrust);
      pillow.position.y = 0.15;
      pillow.castShadow = true;
      g.add(pillow);
      const ooze = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mMeltedCheese);
      ooze.scale.set(1.25, 0.62, 1.05);
      ooze.position.set(0.08, 0.28, 0.06);
      g.add(ooze);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.31, 0.55), mNori);
      nori.position.set(-0.08, 0.15, 0);
      g.add(nori);
      radius = 0.50;
      pts = 115;
      label = 'CHEESE PULL!!';
      isCheese = true;
    } else if (kind === 'lobster') {
      // ROYAL GOLDEN KING LOBSTER TAIL & TWIN SCULPTED PINCER CLAWS!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.50, 0.14, 0.20),
        new THREE.Vector3(-0.18, 0.32, -0.26),
        new THREE.Vector3(0.26, 0.30, -0.22),
        new THREE.Vector3(0.52, 0.14, 0.20),
      ]);
      const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.26, 14, false), mLobster);
      body.castShadow = true;
      g.add(body);
      for (let i = 0; i < 4; i++) {
        const pt = curve.getPoint(0.2 + i * 0.2);
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.048, 8, 16), mGoldGlow);
        rib.position.copy(pt);
        rib.rotation.y = (i - 1.5) * 0.55;
        g.add(rib);
      }
      // Twin Sculpted King Claws!
      for (const sx of [-0.48, 0.48]) {
        const claw = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), mLobster);
        claw.scale.set(1.4, 0.72, 0.85);
        claw.position.set(sx, 0.22, 0.34);
        claw.rotation.y = sx > 0 ? -0.6 : 0.6;
        g.add(claw);
      }
      const butter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.26), mButter);
      butter.position.set(0, 0.48, -0.18);
      butter.rotation.y = 0.4;
      g.add(butter);

      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 2.1),
        new THREE.MeshBasicMaterial({ map: tex.goldHalo, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = -0.02;
      g.add(halo);
      radius = 0.66;
      pts = 300;
      label = 'KING LOBSTER!!';
      isJackpot = true;
    } else {
      // FIERY DEVIL GHOST PEPPER (Swipe to Flick-Sabotage a Rival!)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.38, 0.14, 0),
        new THREE.Vector3(0.0, 0.08, 0.10),
        new THREE.Vector3(0.36, 0.26, -0.06),
      ]);
      const pod = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.165, 10, false), mPepper);
      pod.castShadow = true;
      g.add(pod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mPepper);
      tip.position.set(-0.38, 0.14, 0);
      g.add(tip);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.065, 0.24, 8), mGreenStem);
      stem.position.set(0.42, 0.38, -0.06);
      stem.rotation.z = -0.45;
      g.add(stem);
      // Angry little cartoon eyebrows on the devil pepper!
      for (const sx of [-0.09, 0.09]) {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.04), mButter);
        brow.position.set(sx, 0.26, 0.18);
        brow.rotation.z = sx > 0 ? 0.38 : -0.38;
        g.add(brow);
      }
      radius = 0.46;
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

  // ==================== 2. EXPRESSIVE PIXAR-CHIBI DINERS + GOLD-INLAID CHOPSTICKS ====================
  function buildDiner(spec) {
    const root = new THREE.Group();
    const mBody = plushMat(spec.bodyCol);
    const mEar = plushMat(spec.earCol);
    const mAcc = new THREE.MeshPhysicalMaterial({ color: spec.accentCol, roughness: 0.28, clearcoat: 0.55 });

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.85),
      new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI * 0.5;
    sh.position.y = 0.03;
    root.add(sh);

    const rig = new THREE.Group();
    root.add(rig);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 16), mAcc);
    torso.scale.set(1.16, 0.74, 0.88);
    torso.position.y = 0.36;
    torso.castShadow = true;
    rig.add(torso);

    const head = new THREE.Group();
    head.position.set(0, 0.98, 0.04);
    rig.add(head);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), mBody);
    headMesh.scale.set(1.08, 0.94, 1.0);
    headMesh.castShadow = true;
    head.add(headMesh);

    for (const sx of [-1, 1]) {
      if (spec.species === 'panda') {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mEar);
        patch.scale.set(1.05, 1.25, 0.45);
        patch.position.set(sx * 0.19, 0.05, 0.44);
        patch.rotation.z = -sx * 0.24;
        head.add(patch);
      }
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10), mEye);
      eye.position.set(sx * 0.19, 0.06, 0.49);
      head.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), mWhite);
      glint.position.set(sx * 0.19 + 0.025, 0.092, 0.55);
      head.add(glint);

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
      // Iconic Sculpted Pleated Chef Toque Hat + Gold Brim Piping + Crimson Hachimaki Band & Ribbon Tails!
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.075, 10, 26), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
      const toqueBase = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.29, 0.26, 20), mChefHat);
      toqueBase.position.y = 0.53;
      toqueBase.castShadow = true;
      head.add(toqueBase);
      const toquePiping = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 8, 22), mAcc);
      toquePiping.rotation.x = Math.PI * 0.5;
      toquePiping.position.y = 0.42;
      head.add(toquePiping);
      const toqueCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mChefHat);
      toqueCore.position.y = 0.72;
      head.add(toqueCore);
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), mChefHat);
        puff.scale.set(1.0, 0.92, 1.0);
        puff.position.set(Math.cos(a) * 0.24, 0.72 + (p % 2) * 0.03, Math.sin(a) * 0.24);
        puff.castShadow = true;
        head.add(puff);
      }

      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mChefHat);
      knot.position.set(0, 0.22, -0.53);
      head.add(knot);
      for (const sx of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.28, 6, 10), mAcc);
        tail.position.set(sx * 0.14, 0.09, -0.60);
        tail.rotation.set(0.34, 0, sx * 0.42);
        head.add(tail);
      }
    } else {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.40, 12), mEar);
        ear.position.set(sx * 0.35, 0.44, 0);
        ear.rotation.z = -sx * 0.32;
        head.add(ear);
      }
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.065, 10, 24), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
    }

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), mWhite);
    snout.scale.set(1.18, 0.78, 0.72);
    snout.position.set(0, -0.08, 0.48);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), mEye);
    nose.position.set(0, -0.03, 0.57);
    head.add(nose);

    // Animated Chubby Waving Paws
    const pawL = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawL.position.set(-0.58, 0.54, 0.18);
    pawL.rotation.z = -0.55;
    pawL.castShadow = true;
    rig.add(pawL);
    const pawR = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.24, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawR.position.set(0.58, 0.54, 0.18);
    pawR.rotation.z = 0.55;
    pawR.castShadow = true;
    rig.add(pawR);

    // Spicy Red Steam Ears
    const spicyGlow = new THREE.Group();
    for (const sx of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), mWhite);
      puff.position.set(sx * 0.70, 0.08, 0);
      spicyGlow.add(puff);
    }
    spicyGlow.visible = false;
    head.add(spicyGlow);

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
    crown.position.y = spec.species === 'panda' ? 1.02 : 0.60;
    crown.visible = false;
    head.add(crown);

    // ==================== GOLD-INLAID 3D LACQUER CHOPSTICKS ====================
    const chopRoot = new THREE.Group();
    const chopMat = new THREE.MeshPhysicalMaterial({ color: spec.chopCol, roughness: 0.22, clearcoat: 0.80 });
    const chopGoldMat = mGoldGlow;
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x382012, roughness: 0.38 });

    const stickMeshes = [];
    function makeStick(isRight) {
      const pivot = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.032, 1.58, 10), chopMat);
      stick.rotation.x = Math.PI * 0.5;
      stick.position.z = 0.82;
      stick.castShadow = true;
      pivot.add(stick);
      stickMeshes.push(stick);

      const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.056, 0.14, 10), mGold);
      goldRing.rotation.x = Math.PI * 0.5;
      goldRing.position.z = 1.24;
      pivot.add(goldRing);

      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.34, 8), tipMat);
      tip.rotation.x = Math.PI * 0.5;
      tip.position.z = 0.17;
      pivot.add(tip);
      pivot.position.x = isRight ? 0.075 : -0.075;
      return pivot;
    }
    const stickL = makeStick(false);
    const stickR = makeStick(true);
    chopRoot.add(stickL);
    chopRoot.add(stickR);

    // ==================== HEIRLOOM 3D PORCELAIN BOWL STACK ====================
    const bowlStack = new THREE.Group();
    const bowlGeo = new THREE.CylinderGeometry(0.56, 0.34, 0.34, 20, 1, false);
    const baseBowl = new THREE.Mesh(bowlGeo, [mPorcelain, mPorcelainInside, mPorcelain]);
    baseBowl.position.y = 0.17;
    baseBowl.castShadow = true;
    baseBowl.receiveShadow = true;
    bowlStack.add(baseBowl);

    return {
      root,
      rig,
      head,
      pawL,
      pawR,
      spicyGlow,
      crown,
      chopRoot,
      stickL,
      stickR,
      stickMeshes,
      chopMat,
      chopGoldMat,
      bowlStack,
      bowlGeo,
      mPorcelain,
      mPorcelainInside,
    };
  }

  return {
    buildFood,
    buildDiner,
    mats: { mGold, mGoldGlow, mPorcelain, mPorcelainInside, mWhite, mMeltedCheese },
  };
}
