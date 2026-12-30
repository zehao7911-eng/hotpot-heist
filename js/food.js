import * as THREE from '../vendor/three.module.min.js';

export const DINER_ROSTER = [
  {
    id: 'you',
    name: 'BAO',
    label: 'YOU',
    species: 'panda',
    isPlayer: true,
    bodyCol: 0xfffaf2,
    earCol: 0x252028,
    accentCol: 0xe63946, // Crimson chef headband!
    hex: '#ff4d5a',
    seatPos: [0, 5.05],
    bowlPos: [1.35, 4.38],
    pawPos: [0.68, 1.02, 4.72],
    restTip: [0.42, 0.72, 3.35],
    facing: Math.PI,
    chopCol: 0xf4c87a,
  },
  {
    id: 'shiba',
    name: 'KOBE',
    label: 'SHIBA',
    species: 'shiba',
    isPlayer: false,
    bodyCol: 0xf29f4b,
    earCol: 0xd97b29,
    accentCol: 0x2563eb, // Indigo izakaya headband!
    hex: '#f29f4b',
    seatPos: [0, -5.15],
    bowlPos: [-1.35, -4.42],
    pawPos: [-0.68, 1.02, -4.82],
    restTip: [-0.42, 0.72, -3.45],
    facing: 0,
    chopCol: 0x3b72c9,
  },
  {
    id: 'cat',
    name: 'YUZU',
    label: 'CAT',
    species: 'cat',
    isPlayer: false,
    bodyCol: 0xffe08a,
    earCol: 0xf2b749,
    accentCol: 0x2ec492, // Jade neckerchief!
    hex: '#f5b82e',
    seatPos: [-3.76, -0.15],
    bowlPos: [-3.42, 1.25],
    pawPos: [-3.30, 1.00, 0.36],
    restTip: [-2.42, 0.72, 0.22],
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
    accentCol: 0x9b5de5, // Plum festival tie!
    hex: '#d9643a',
    seatPos: [3.76, -0.15],
    bowlPos: [3.42, -1.55],
    pawPos: [3.38, 0.98, -0.42],
    restTip: [2.25, 0.72, -0.18],
    facing: -Math.PI * 0.5,
    chopCol: 0xa663e8,
  },
];

export function createHotpotModels(tex) {
  const mEye = new THREE.MeshPhysicalMaterial({ color: 0x18131d, roughness: 0.05, clearcoat: 1.0 });
  const mWhite = new THREE.MeshPhysicalMaterial({ color: 0xfffdf8, roughness: 0.2, clearcoat: 0.7 });
  const mBlush = new THREE.MeshStandardMaterial({ color: 0xff8a9e, roughness: 0.75 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xffd24d, metalness: 0.75, roughness: 0.20 });
  const mGoldGlow = new THREE.MeshStandardMaterial({
    color: 0xffe26a,
    emissive: 0xc77d00,
    emissiveIntensity: 0.42,
    metalness: 0.65,
    roughness: 0.16,
  });
  const mPorcelain = new THREE.MeshPhysicalMaterial({ map: tex.porcelain, roughness: 0.18, clearcoat: 0.92 });
  const mPorcelainInside = new THREE.MeshPhysicalMaterial({ map: tex.bowlInside, roughness: 0.16, clearcoat: 0.95 });

  // Food Materials
  const mWagyuRaw = new THREE.MeshPhysicalMaterial({ map: tex.wagyu, roughness: 0.30, clearcoat: 0.55 });
  const mWagyuCooked = new THREE.MeshPhysicalMaterial({ map: tex.wagyu, color: 0xe6a06c, roughness: 0.22, clearcoat: 0.90 });
  const mShrimp = new THREE.MeshPhysicalMaterial({ map: tex.shrimp, roughness: 0.18, clearcoat: 0.95 });
  const mDumpling = new THREE.MeshPhysicalMaterial({ color: 0xfff2d2, roughness: 0.34, sheen: 0.45, clearcoat: 0.35 });
  const mNarutoTop = new THREE.MeshPhysicalMaterial({ map: tex.naruto, roughness: 0.26, clearcoat: 0.62 });
  const mNarutoSide = new THREE.MeshPhysicalMaterial({ color: 0xfff7eb, roughness: 0.32 });
  const mMeatball = new THREE.MeshPhysicalMaterial({ color: 0x8f4c2c, roughness: 0.24, clearcoat: 0.88 });
  const mLobster = new THREE.MeshPhysicalMaterial({
    color: 0xff4c24,
    emissive: 0x992a00,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 1.0,
  });
  const mPepper = new THREE.MeshPhysicalMaterial({
    color: 0xff1e2e,
    emissive: 0x8f000b,
    emissiveIntensity: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const mGreenStem = new THREE.MeshStandardMaterial({ color: 0x2a8f3e, roughness: 0.42 });

  function plushMat(col) {
    return new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.58,
      sheen: 0.62,
      sheenRoughness: 0.58,
      sheenColor: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.5),
      clearcoat: 0.08,
    });
  }

  // ==================== 1. SCULPTED MOUTHWATERING 3D HOT-POT INGREDIENTS ====================
  function buildFood(kind) {
    const g = new THREE.Group();
    let mainMat = null;
    let radius = 0.48;
    let pts = 50;
    let label = 'YUM!';
    let isTrap = false;
    let isBouncy = false;
    let isJackpot = false;

    if (kind === 'wagyu') {
      // Rolled sculpted marbled A5 Wagyu Beef Ribbons!
      mainMat = mWagyuRaw.clone();
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.72, 18, 1, false), mainMat);
      roll.rotation.z = Math.PI * 0.5;
      roll.scale.set(1.0, 0.78, 1.0);
      roll.castShadow = true;
      g.add(roll);
      // Inner swirl ring detail
      for (const sx of [-0.36, 0.36]) {
        const cap = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 14), mWhite);
        cap.rotation.y = Math.PI * 0.5;
        cap.position.x = sx;
        g.add(cap);
      }
      radius = 0.52;
      pts = 80;
      label = 'A5 WAGYU!';
    } else if (kind === 'shrimp') {
      // Curved Segmented Glossy Tiger Prawn!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 0.05, 0.14),
        new THREE.Vector3(-0.14, 0.16, -0.22),
        new THREE.Vector3(0.22, 0.14, -0.18),
        new THREE.Vector3(0.36, 0.06, 0.16),
      ]);
      const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.175, 12, false), mShrimp);
      body.castShadow = true;
      g.add(body);
      // Cute fanned prawn tail
      for (const a of [-0.35, 0.35]) {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 6), mLobster);
        fin.position.set(0.42, 0.05, 0.26 + a * 0.22);
        fin.rotation.set(Math.PI * 0.5, 0, -0.6 + a);
        g.add(fin);
      }
      radius = 0.50;
      pts = 95;
      label = 'TIGER PRAWN!';
    } else if (kind === 'dumpling') {
      // Plump Sculpted Crescent Pleated Dumpling (Gyoza)!
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), mDumpling);
      body.scale.set(1.32, 0.72, 0.84);
      body.castShadow = true;
      g.add(body);
      // Cute pleated top ridge
      for (let i = -3; i <= 3; i++) {
        const pleat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mDumpling);
        pleat.position.set(i * 0.12, 0.22 - Math.abs(i) * 0.025, 0);
        pleat.scale.set(0.8, 1.1, 0.48);
        g.add(pleat);
      }
      radius = 0.48;
      pts = 65;
      label = 'DUMPLING!';
    } else if (kind === 'naruto') {
      // Iconic Scalloped Pink-Swirl Narutomaki Fishcake!
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.20, 22),
        [mNarutoSide, mNarutoTop, mNarutoTop]
      );
      disc.castShadow = true;
      g.add(disc);
      radius = 0.46;
      pts = 50;
      label = 'FISHCAKE!';
    } else if (kind === 'meatball') {
      // Glossy Bouncy Beef Meatball (pings playfully unless you hold/re-tap!)
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), mMeatball);
      ball.castShadow = true;
      g.add(ball);
      radius = 0.44;
      pts = 110;
      label = 'BOUNCY BALL!';
      isBouncy = true;
    } else if (kind === 'lobster') {
      // JACKPOT GOLDEN KING LOBSTER TAIL!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, 0.12, 0.18),
        new THREE.Vector3(-0.18, 0.26, -0.24),
        new THREE.Vector3(0.24, 0.24, -0.20),
        new THREE.Vector3(0.48, 0.10, 0.18),
      ]);
      const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.24, 14, false), mLobster);
      body.castShadow = true;
      g.add(body);
      // Golden crown glaze ribs along lobster shell!
      for (let i = 0; i < 4; i++) {
        const t = 0.2 + i * 0.2;
        const pt = curve.getPoint(t);
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 8, 16), mGoldGlow);
        rib.position.copy(pt);
        rib.rotation.y = (i - 1.5) * 0.55;
        g.add(rib);
      }
      // Sparkling golden jackpot halo underneath!
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 1.75),
        new THREE.MeshBasicMaterial({ map: tex.goldHalo, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = -0.02;
      g.add(halo);
      radius = 0.62;
      pts = 260;
      label = 'KING LOBSTER!!';
      isJackpot = true;
    } else {
      // SPICY GHOST CHILI PEPPER TRAP!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 0.10, 0),
        new THREE.Vector3(0.0, 0.04, 0.08),
        new THREE.Vector3(0.32, 0.22, -0.05),
      ]);
      const pod = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.15, 10, false), mPepper);
      pod.castShadow = true;
      g.add(pod);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), mPepper);
      tip.position.set(-0.34, 0.10, 0);
      g.add(tip);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.20, 8), mGreenStem);
      stem.position.set(0.38, 0.34, -0.05);
      stem.rotation.z = -0.45;
      g.add(stem);
      radius = 0.44;
      pts = -40;
      label = 'TOO SPICY!!';
      isTrap = true;
    }

    // Golden "PERFECT COOKED!" Glow Halo Ring (lights up when food hits peak juicy doneness!)
    const readyHalo = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.85, radius * 1.15, 22),
      new THREE.MeshBasicMaterial({
        color: isJackpot ? 0xffe46b : isTrap ? 0xff2e44 : 0xffe066,
        transparent: true,
        opacity: isJackpot ? 0.9 : 0.0,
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
      isJackpot,
      mWagyuCooked,
    };
  }

  // ==================== 2. 4 EXPRESSIVE CHIBI DINERS + ARTICULATED 3D BAMBOO CHOPSTICKS ====================
  function buildDiner(spec) {
    const root = new THREE.Group();
    const mBody = plushMat(spec.bodyCol);
    const mEar = plushMat(spec.earCol);
    const mAcc = new THREE.MeshPhysicalMaterial({ color: spec.accentCol, roughness: 0.28, clearcoat: 0.55 });

    // Grounded shadow beneath diner bust
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.72, depthWrite: false })
    );
    sh.rotation.x = -Math.PI * 0.5;
    sh.position.y = 0.03;
    root.add(sh);

    const rig = new THREE.Group();
    root.add(rig);

    // Chubby Shoulders & Head peeking eagerly over the walnut table edge!
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), mAcc);
    torso.scale.set(1.15, 0.72, 0.85);
    torso.position.y = 0.36;
    torso.castShadow = true;
    rig.add(torso);

    const head = new THREE.Group();
    head.position.set(0, 0.94, 0.04);
    rig.add(head);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), mBody);
    headMesh.scale.set(1.08, 0.94, 1.0);
    headMesh.castShadow = true;
    head.add(headMesh);

    // Expressive Glossy Eyes + Blush Cheeks
    for (const sx of [-1, 1]) {
      if (spec.species === 'panda') {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mEar);
        patch.scale.set(1.05, 1.25, 0.45);
        patch.position.set(sx * 0.19, 0.05, 0.42);
        patch.rotation.z = -sx * 0.24;
        head.add(patch);
      }
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mEye);
      eye.position.set(sx * 0.19, 0.06, 0.47);
      head.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), mWhite);
      glint.position.set(sx * 0.19 + 0.025, 0.09, 0.53);
      head.add(glint);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mBlush);
      cheek.scale.set(1.25, 0.70, 0.42);
      cheek.position.set(sx * 0.33, -0.08, 0.39);
      head.add(cheek);
    }

    // Species Ears & Chef Accessories
    if (spec.species === 'panda') {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mEar);
        ear.position.set(sx * 0.38, 0.38, -0.02);
        head.add(ear);
      }
      // Festive Crimson Izakaya Headband (Hachimaki) with Cute Trailing Tails Visible From Behind!
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.072, 10, 26), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mWhite);
      knot.position.set(0, 0.22, -0.52);
      head.add(knot);
      for (const sx of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 6, 10), mAcc);
        tail.position.set(sx * 0.14, 0.10, -0.58);
        tail.rotation.set(0.32, 0, sx * 0.42);
        head.add(tail);
      }
    } else {
      for (const sx of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 12), mEar);
        ear.position.set(sx * 0.34, 0.42, 0);
        ear.rotation.z = -sx * 0.32;
        head.add(ear);
      }
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.062, 10, 24), mAcc);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = 0.22;
      head.add(band);
    }

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), mWhite);
    snout.scale.set(1.18, 0.78, 0.72);
    snout.position.set(0, -0.08, 0.46);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mEye);
    nose.position.set(0, -0.03, 0.55);
    head.add(nose);

    // Animated Chubby Waving Paws (adds tons of charm & expression when cheering or winning!)
    const pawL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawL.position.set(-0.56, 0.54, 0.16);
    pawL.rotation.z = -0.55;
    pawL.castShadow = true;
    rig.add(pawL);
    const pawR = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 8, 12), spec.species === 'panda' ? mEar : mBody);
    pawR.position.set(0.56, 0.54, 0.16);
    pawR.rotation.z = 0.55;
    pawR.castShadow = true;
    rig.add(pawR);

    // Spicy Red Steam Ears (pops when stunned by Ghost Pepper!)
    const spicyGlow = new THREE.Group();
    for (const sx of [-1, 1]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mWhite);
      puff.position.set(sx * 0.68, 0.05, 0);
      spicyGlow.add(puff);
    }
    spicyGlow.visible = false;
    head.add(spicyGlow);

    // Golden Winner Crown (pops onto #1 Hot-Pot King!)
    const crown = new THREE.Group();
    const cBand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.18, 16), mGoldGlow);
    crown.add(cBand);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 8), mGoldGlow);
      sp.position.set(Math.cos(a) * 0.23, 0.18, Math.sin(a) * 0.23);
      crown.add(sp);
    }
    crown.position.y = 0.56;
    crown.visible = false;
    head.add(crown);

    // ==================== 3D ARTICULATED BAMBOO CHOPSTICKS PAIR ====================
    const chopRoot = new THREE.Group();
    const chopMat = new THREE.MeshPhysicalMaterial({ color: spec.chopCol, roughness: 0.28, clearcoat: 0.65 });
    const chopGoldMat = mGoldGlow;
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.45 });

    const stickMeshes = [];
    function makeStick(isRight) {
      const pivot = new THREE.Group();
      // Sleek 1.58m bamboo chopsticks: thin tip at z = 0, shaft extends +Z cleanly to diner's right paw with zero rear overhang!
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.032, 1.58, 10), chopMat);
      stick.rotation.x = Math.PI * 0.5;
      stick.position.z = 0.82;
      stick.castShadow = true;
      pivot.add(stick);
      stickMeshes.push(stick);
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

    // ==================== 3D PORCELAIN BOWL STACK (Grows Physically Taller As You Score!) ====================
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
    mats: { mGold, mGoldGlow, mPorcelain, mPorcelainInside, mWhite },
  };
}
