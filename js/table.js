import * as THREE from '../vendor/three.module.min.js';

export const POT_RADIUS = 2.75;
export const BROTH_Y = 0.56;

// Shared exact analytical S-curve for the Yin-Yang brass divider (guarantees ZERO food/aromatic/ladle clipping!)
export function dividerXAtZ(localZ) {
  const t = Math.max(0, Math.min(1, (localZ / POT_RADIUS) * 0.5 + 0.5));
  return Math.sin(t * Math.PI * 2) * (POT_RADIUS * 0.24);
}

// Sculpted Yin-Yang S-curve brass divider spanning the copper pot
function makeYinYangDividerGeo(radius, height) {
  const pts = [];
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = (t * 2 - 1) * (radius - 0.08);
    const x = Math.sin(t * Math.PI * 2) * (radius * 0.24);
    pts.push(new THREE.Vector3(x, height * 0.5, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 32, 0.082, 10, false);
  geo.scale(1.0, 2.0, 1.0);
  return geo;
}

// Smooth LatheGeometry Ceramic Dipping-Sauce Dish
function makeSauceDishGeo() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.32, 0.08),
    new THREE.Vector2(0.39, 0.19),
    new THREE.Vector2(0.36, 0.20),
    new THREE.Vector2(0.28, 0.11),
    new THREE.Vector2(0.0, 0.07),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.computeVertexNormals();
  return geo;
}

// Smooth LatheGeometry Rounded Ceramic Oolong Teapot Body
function makeTeapotBodyGeo() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.34, 0.0),
    new THREE.Vector2(0.54, 0.18),
    new THREE.Vector2(0.64, 0.44),
    new THREE.Vector2(0.56, 0.72),
    new THREE.Vector2(0.34, 0.88),
    new THREE.Vector2(0.28, 0.94),
    new THREE.Vector2(0.0, 0.95),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  return geo;
}

function makePaperLantern(tex) {
  const g = new THREE.Group();
  const darkLacq = new THREE.MeshStandardMaterial({ color: 0x241410, roughness: 0.28, metalness: 0.25 });
  const paper = new THREE.MeshBasicMaterial({ map: tex.lanternPaper, color: new THREE.Color(1.24, 1.05, 0.78) });
  const tasselMat = new THREE.MeshStandardMaterial({ color: 0xf2c96b, metalness: 0.5, roughness: 0.35 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.14, 14), darkLacq);
  base.position.y = 0.07;
  g.add(base);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.40, 18, 14), paper);
  body.scale.set(1.0, 1.26, 1.0);
  body.position.y = 0.56;
  g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 14), darkLacq);
  cap.position.y = 1.08;
  g.add(cap);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), tasselMat);
  knob.position.y = 1.18;
  g.add(knob);

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.MeshBasicMaterial({
      map: tex.lampPool,
      color: 0xffa838,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI * 0.5;
  pool.position.y = 0.028;
  g.add(pool);
  return g;
}

export function createHotpotTable(scene, tex, models) {
  const root = new THREE.Group();
  scene.add(root);

  const mBrass = new THREE.MeshStandardMaterial({ color: 0xebb955, metalness: 0.78, roughness: 0.24 });
  const mCopper = new THREE.MeshStandardMaterial({ color: 0xc96b38, metalness: 0.72, roughness: 0.28 });
  const mIron = new THREE.MeshStandardMaterial({ color: 0x261d1c, metalness: 0.45, roughness: 0.52 });
  const mLacquerRed = new THREE.MeshPhysicalMaterial({ color: 0xb8222a, roughness: 0.20, clearcoat: 0.90 });
  const mWoodDark = new THREE.MeshStandardMaterial({ color: 0x472312, roughness: 0.48 });
  const mBamboo = new THREE.MeshStandardMaterial({ map: tex.bamboo, roughness: 0.55 });
  const mBambooDark = new THREE.MeshStandardMaterial({ color: 0x7d5324, roughness: 0.75 });
  const mShoji = new THREE.MeshBasicMaterial({ map: tex.shoji, color: new THREE.Color(0.92, 0.84, 0.72) });
  const mCedarWall = new THREE.MeshStandardMaterial({ map: tex.cedarWall, roughness: 0.62 });
  const mNoren = new THREE.MeshStandardMaterial({ color: 0x1d3b58, roughness: 0.72 });

  // 1. RICH LACQUERED WALNUT DINING TABLE SURFACE (Edge-to-Edge across ALL aspect ratios!)
  const tableTop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 30),
    new THREE.MeshStandardMaterial({ map: tex.walnut, roughness: 0.44, metalness: 0.08 })
  );
  tableTop.rotation.x = -Math.PI * 0.5;
  tableTop.position.set(0, 0, 0.5);
  tableTop.receiveShadow = true;
  root.add(tableTop);

  // Subtle inlaid brass border molding around dining table perimeter
  for (const [bx, bz, bw, bd] of [
    [0, -6.55, 10.4, 0.14],
    [0, 6.35, 10.4, 0.14],
    [-5.2, -0.1, 0.14, 13.0],
    [5.2, -0.1, 0.14, 13.0],
  ]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.06, bd), mBrass);
    trim.position.set(bx, 0.03, bz);
    root.add(trim);
  }

  // 2. WARM IZAKAYA BACK WALL (`z = -7.6`)
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 0.4), mCedarWall);
  backPanel.position.set(0, 4.75, -7.85);
  root.add(backPanel);

  for (const sx of [-3.3, 0, 3.3]) {
    const shoji = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), mShoji);
    shoji.position.set(sx, 2.25, -7.62);
    root.add(shoji);
    for (const gx of [-0.85, 0, 0.85]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.85, 0.08), mWoodDark);
      bar.position.set(sx + gx, 2.25, -7.58);
      root.add(bar);
    }
    for (const gy of [1.45, 2.25, 3.05]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 0.08), mWoodDark);
      bar.position.set(sx, gy, -7.58);
      root.add(bar);
    }
  }

  const beam = new THREE.Mesh(new THREE.BoxGeometry(16, 0.34, 0.42), mWoodDark);
  beam.position.set(0, 4.18, -7.25);
  root.add(beam);
  const beamBrass = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.46), mBrass);
  beamBrass.position.set(0, 4.02, -7.24);
  root.add(beamBrass);

  const signPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.96, 0.16),
    new THREE.MeshStandardMaterial({ map: tex.signPlaque, roughness: 0.28 })
  );
  signPlaque.position.set(0, 4.65, -7.42);
  root.add(signPlaque);

  const fairyBulbs = [];
  const fairyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.46, 0.88) });
  for (let i = -8; i <= 8; i++) {
    const u = i / 8;
    const fx = u * 5.6;
    const fy = 4.10 - Math.cos(u * Math.PI * 1.5) * 0.14;
    const fb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), fairyMat);
    fb.position.set(fx, fy, -7.02);
    root.add(fb);
    fairyBulbs.push({ mesh: fb, ph: i * 0.65 });
  }

  const hangGlowMat = new THREE.MeshBasicMaterial({ map: tex.lanternPaper, color: new THREE.Color(1.42, 1.16, 0.82) });
  for (let i = -3; i <= 3; i++) {
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.15, 0.08), mNoren);
    cloth.position.set(i * 1.52, 3.35, -7.32);
    root.add(cloth);
    const crest = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 16), new THREE.MeshBasicMaterial({ color: 0xf4cf72, side: THREE.DoubleSide }));
    crest.position.set(i * 1.52, 3.28, -7.26);
    root.add(crest);
  }
  for (const lx of [-4.1, -2.6, 2.6, 4.1]) {
    const lan = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), hangGlowMat);
    bulb.scale.set(0.95, 1.32, 0.95);
    lan.add(bulb);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.10, 10), mWoodDark);
    cap.position.y = 0.48;
    lan.add(cap);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 8), mBrass);
    tassel.position.y = -0.56;
    lan.add(tassel);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex.lampPool, color: 0xffaa3b, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.scale.setScalar(2.1);
    lan.add(halo);
    lan.position.set(lx, 4.65, -7.02);
    root.add(lan);
  }

  // 3. 4 HANDCRAFTED WOVEN BAMBOO PLACEMATS + CURVED LATHEGEOMETRY DIPPING-SAUCE DISHES!
  const matMeshMat = new THREE.MeshStandardMaterial({ map: tex.placemat, roughness: 0.72 });
  const sauceSurfMat = new THREE.MeshPhysicalMaterial({ map: tex.sauce, roughness: 0.14, clearcoat: 0.95 });
  const sauceDishGeo = makeSauceDishGeo();

  const matSpecs = [
    [0, 4.56, 3.65, 1.58, 0, -1.36, 4.46],          // Bottom (BAO)
    [0, -4.60, 3.65, 1.58, 0, 1.36, -4.46],         // Top (KOBE)
    [-3.95, -0.05, 3.95, 1.48, Math.PI * 0.5, -3.62, -1.62], // Left (YUZU)
    [3.95, -0.05, 3.95, 1.48, Math.PI * 0.5, 3.62, 1.58],    // Right (MISO)
  ];
  for (const [mx, mz, mw, mh, rot, sx, sz] of matSpecs) {
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), matMeshMat);
    pm.rotation.set(-Math.PI * 0.5, 0, rot);
    pm.position.set(mx, 0.015, mz);
    pm.receiveShadow = true;
    root.add(pm);

    const dish = new THREE.Group();
    const dishSh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false })
    );
    dishSh.rotation.x = -Math.PI * 0.5;
    dishSh.position.y = 0.02;
    dish.add(dishSh);

    const cup = new THREE.Mesh(sauceDishGeo, models.mats.mPorcelain);
    cup.castShadow = true;
    dish.add(cup);
    const sauce = new THREE.Mesh(new THREE.CircleGeometry(0.32, 18), sauceSurfMat);
    sauce.rotation.x = -Math.PI * 0.5;
    sauce.position.y = 0.155;
    dish.add(sauce);
    dish.position.set(sx, 0, sz);
    root.add(dish);
  }

  // 4. CENTERPIECE HERO — HAMMERED-BRASS YIN-YANG HOT POT + PULSING EMBER HEARTH + GLSL BROTH!
  const potGroup = new THREE.Group();
  potGroup.position.set(0, 0, -0.15);
  root.add(potGroup);

  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(POT_RADIUS + 0.56, POT_RADIUS + 0.68, 0.18, 40), mIron);
  hearth.position.y = 0.09;
  hearth.receiveShadow = true;
  potGroup.add(hearth);

  const burnerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.58, 0.16), transparent: true, opacity: 0.68, side: THREE.DoubleSide });
  const burnerRing = new THREE.Mesh(new THREE.RingGeometry(POT_RADIUS + 0.18, POT_RADIUS + 0.42, 40), burnerMat);
  burnerRing.rotation.x = -Math.PI * 0.5;
  burnerRing.position.y = 0.185;
  potGroup.add(burnerRing);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(POT_RADIUS + 0.18, POT_RADIUS - 0.16, 0.72, 40, 1, true), mCopper);
  basin.position.y = 0.44;
  basin.castShadow = true;
  basin.receiveShadow = true;
  potGroup.add(basin);

  const rolledRim = new THREE.Mesh(new THREE.TorusGeometry(POT_RADIUS + 0.12, 0.16, 16, 48), mBrass);
  rolledRim.rotation.x = Math.PI * 0.5;
  rolledRim.position.y = 0.78;
  rolledRim.castShadow = true;
  potGroup.add(rolledRim);

  // Curved Brass Dragon-Ring Side Handles with Decorative Rivet Medallions
  for (const sx of [-1, 1]) {
    const hMount = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.48), mBrass);
    hMount.position.set(sx * (POT_RADIUS + 0.23), 0.58, 0);
    potGroup.add(hMount);
    for (const rz of [-0.15, 0.15]) {
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mCopper);
      rivet.position.set(sx * (POT_RADIUS + 0.34), 0.58, rz);
      potGroup.add(rivet);
    }
    const hLoop = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.072, 10, 20), mBrass);
    hLoop.rotation.y = Math.PI * 0.5;
    hLoop.rotation.x = 0.38;
    hLoop.position.set(sx * (POT_RADIUS + 0.45), 0.49, 0);
    hLoop.castShadow = true;
    potGroup.add(hLoop);
  }

  // Sculpted S-Curve Brass Yin-Yang Divider
  const divider = new THREE.Mesh(makeYinYangDividerGeo(POT_RADIUS, 0.42), mBrass);
  divider.position.y = 0.46;
  divider.castShadow = true;
  potGroup.add(divider);

  // ANIMATED GLSL SIMMERING YIN-YANG BROTH (Deep Ruby Sichuan Chili Oil LEFT + Velvety Golden Tonkotsu RIGHT!)
  const brothUniforms = {
    uTime: { value: 0 },
    uSwirl: { value: 0 },
    uFever: { value: 0 },
  };
  const brothMat = new THREE.ShaderMaterial({
    uniforms: brothUniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uSwirl;
      varying vec2 vLocal;
      void main() {
        vLocal = position.xz;
        vec3 p = position;
        float r = length(p.xz);
        float sim = sin(p.x * 3.8 + uTime * 4.5) * cos(p.z * 3.6 - uTime * 3.9) * 0.025;
        float whirl = sin(atan(p.z, p.x) * 4.0 + r * 3.5 - uTime * 9.0) * 0.045 * uSwirl;
        p.y += sim + whirl;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSwirl;
      uniform float uFever;
      varying vec2 vLocal;

      float ringWave(vec2 p, vec2 c, float t, float freq) {
        float d = length(p - c);
        float w = fract(t * freq - d * 0.85);
        return smoothstep(0.18, 0.0, abs(w - 0.5)) * smoothstep(1.2, 0.1, d);
      }

      void main() {
        float R = 2.75;
        float zNorm = clamp(vLocal.y / R, -1.0, 1.0);
        float sCurve = sin((zNorm * 0.5 + 0.5) * 6.28318) * (R * 0.24);
        float isGoldenSide = smoothstep(-0.04, 0.04, vLocal.x - sCurve);

        float ang = uTime * (0.25 + uSwirl * 2.2);
        vec2 rp = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * vLocal;

        // Left Broth (True Linear HDR): Deep Glossy Sichuan Ruby Chili Oil with fiery crimson swirls!
        float chiliSwirl = sin(rp.x * 2.6 + uTime * 2.2) * cos(rp.y * 2.4 - uTime * 1.9) * 0.5 + 0.5;
        vec3 redCol = mix(vec3(0.30, 0.016, 0.008), vec3(0.66, 0.068, 0.014), chiliSwirl);
        float redBub = ringWave(vLocal, vec2(-1.1, -0.7), uTime, 0.65)
                     + ringWave(vLocal, vec2(-1.3, 0.9), uTime + 0.4, 0.72)
                     + ringWave(vLocal, vec2(-0.5, -1.4), uTime + 0.8, 0.60);
        redCol += vec3(0.95, 0.28, 0.05) * redBub * 0.36;

        // Right Broth (True Linear HDR): Rich Velvety Golden Miso-Tonkotsu Ivory (high food contrast, ZERO whiteout!)
        float boneSwirl = sin(rp.x * 2.2 - uTime * 1.8) * cos(rp.y * 2.6 + uTime * 1.5) * 0.5 + 0.5;
        vec3 goldCol = mix(vec3(0.38, 0.23, 0.072), vec3(0.58, 0.40, 0.16), boneSwirl);
        float goldBub = ringWave(vLocal, vec2(1.1, 0.6), uTime + 0.2, 0.62)
                      + ringWave(vLocal, vec2(1.2, -1.0), uTime + 0.6, 0.68)
                      + ringWave(vLocal, vec2(0.5, 1.3), uTime + 0.9, 0.58);
        goldCol += vec3(0.82, 0.64, 0.32) * goldBub * 0.26;

        vec3 col = mix(redCol, goldCol, isGoldenSide);

        float feverGlow = (sin(length(vLocal) * 6.0 - uTime * 8.0) * 0.5 + 0.5) * uFever;
        col = mix(col, vec3(0.95, 0.62, 0.14), feverGlow * 0.32);

        float rimAO = smoothstep(R * 0.68, R, length(vLocal));
        col *= (1.0 - rimAO * 0.34);
        float spec = pow(max(0.0, 1.0 - length(vLocal - vec2(0.55, -0.75)) * 0.55), 5.0);
        col += vec3(0.75, 0.62, 0.42) * spec * 0.18;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const brothGeo = new THREE.CircleGeometry(POT_RADIUS, 44);
  brothGeo.rotateX(-Math.PI * 0.5);
  const brothMesh = new THREE.Mesh(brothGeo, brothMat);
  brothMesh.position.y = BROTH_Y;
  potGroup.add(brothMesh);

  // Culinary Broth Aromatics (Bok Choy, Lotus Wheels, Goji Berries, Star Anise) — strictly confined to their OWN broth half (ZERO divider clipping!)
  const aromatics = [];
  const bokMat = new THREE.MeshStandardMaterial({ color: 0x2d7a42, roughness: 0.45 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf7e6c4, roughness: 0.42 });
  const gojiMat = new THREE.MeshPhysicalMaterial({ color: 0xd92626, roughness: 0.22, clearcoat: 0.85 });
  const aniseMat = new THREE.MeshStandardMaterial({ color: 0x5c2b14, roughness: 0.5 });
  for (let i = 0; i < 12; i++) {
    let m;
    if (i % 4 === 0) {
      m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bokMat);
      m.scale.set(1.35, 0.14, 0.72);
    } else if (i % 4 === 1) {
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), lotusMat);
    } else if (i % 4 === 2) {
      m = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.085, 5, 8), gojiMat);
      m.rotation.z = Math.PI * 0.5;
    } else {
      m = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), aniseMat);
      m.scale.set(1.2, 0.42, 1.2);
    }
    const side = i < 6 ? -1 : 1;
    const ph = ((i % 6) / 6) * Math.PI * 2;
    potGroup.add(m);
    aromatics.push({ mesh: m, side, ph, spd: side * (0.28 + (i % 3) * 0.08), rx: 0.58 + (i % 3) * 0.20, rz: 1.05 + (i % 2) * 0.58 });
  }

  // Dynamic 3D Stretchy Melted Cheese Strand
  const cheeseStrand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.085, 1.0, 10),
    models.mats.mMeltedCheese
  );
  cheeseStrand.visible = false;
  root.add(cheeseStrand);

  function setCheesePull(active, fromPos, toPos) {
    if (!active) {
      cheeseStrand.visible = false;
      return;
    }
    cheeseStrand.visible = true;
    const mid = fromPos.clone().add(toPos).multiplyScalar(0.5);
    const len = fromPos.distanceTo(toPos);
    cheeseStrand.position.copy(mid);
    cheeseStrand.scale.set(Math.max(0.45, 1.2 - len * 0.22), Math.max(0.1, len), Math.max(0.45, 1.2 - len * 0.22));
    cheeseStrand.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      toPos.clone().sub(fromPos).normalize()
    );
  }

  // Hop-Over Brass Slotted Stirring Ladle (gracefully hops OVER the S-curve divider — ZERO metal-through-metal clipping!)
  const ladlePivot = new THREE.Group();
  ladlePivot.position.set(0, BROTH_Y + 0.22, -0.15);
  const ladleStick = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 3.2, 10), mBrass);
  ladleStick.position.set(1.42, 1.22, 0);
  ladleStick.rotation.z = -0.52;
  ladlePivot.add(ladleStick);
  const ladleCup = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mBrass);
  ladleCup.position.set(0.70, 0.14, 0);
  ladlePivot.add(ladleCup);
  ladlePivot.visible = false;
  root.add(ladlePivot);

  // 5. HANDCRAFTED TABLETOP CORNER PROPS (Hollow Steamer, Curved Lathe Teapot, Outer Lanterns & Cruets!)
  // A. Top-Left Hollow Two-Tier Woven Bamboo Dim-Sum Steamer + Pinched Xiaolongbao Buns (ZERO Lid-Bun Clipping!)
  const steamer = new THREE.Group();
  const stSh = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false }));
  stSh.rotation.x = -Math.PI * 0.5;
  stSh.position.y = 0.02;
  steamer.add(stSh);
  const stTier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.90, 0.54, 24), mBamboo);
  stTier1.position.y = 0.27;
  stTier1.castShadow = true;
  steamer.add(stTier1);
  // Hollow upper bamboo basket wall + recessed dark bamboo slat floor
  const stTier2Wall = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.90, 0.52, 24, 1, true), mBamboo);
  stTier2Wall.material = mBamboo.clone();
  stTier2Wall.material.side = THREE.DoubleSide;
  stTier2Wall.position.y = 0.80;
  stTier2Wall.castShadow = true;
  steamer.add(stTier2Wall);
  const stRim = new THREE.Mesh(new THREE.TorusGeometry(0.89, 0.045, 8, 24), mBamboo);
  stRim.rotation.x = Math.PI * 0.5;
  stRim.position.y = 1.06;
  steamer.add(stRim);
  const stFloor = new THREE.Mesh(new THREE.CircleGeometry(0.86, 20), mBambooDark);
  stFloor.rotation.x = -Math.PI * 0.5;
  stFloor.position.y = 0.78;
  steamer.add(stFloor);
  // 3 Sculpted Pinched-Top Xiaolongbao Soup Dumplings sitting cleanly inside hollow basket!
  for (const [bx, bz] of [[0.24, -0.22], [0.34, 0.22], [-0.14, 0.26]]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), models.mats.mWhite);
    bun.scale.set(1.0, 0.74, 1.0);
    bun.position.set(bx, 0.94, bz);
    bun.castShadow = true;
    steamer.add(bun);
    const pinch = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.11, 8), models.mats.mWhite);
    pinch.position.set(bx, 1.13, bz);
    steamer.add(pinch);
  }
  // Propped bamboo lid resting cleanly on outer left rim (ZERO bun clipping!)
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 24), mBamboo);
  lid.position.set(-0.84, 1.24, -0.20);
  lid.rotation.z = 0.72;
  lid.castShadow = true;
  steamer.add(lid);
  const lidHandle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 12, Math.PI), mBambooDark);
  lidHandle.position.set(-0.89, 1.31, -0.20);
  lidHandle.rotation.z = 0.72;
  steamer.add(lidHandle);
  steamer.position.set(-3.55, 0, -4.85);
  root.add(steamer);

  // B. Top-Right Curved LatheGeometry Ceramic Oolong Teapot + S-Curve Spout + 2 Teacups!
  const teaSet = new THREE.Group();
  const potSh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, opacity: 0.78, depthWrite: false }));
  potSh.rotation.x = -Math.PI * 0.5;
  potSh.position.y = 0.02;
  teaSet.add(potSh);
  const tpBody = new THREE.Mesh(makeTeapotBodyGeo(), models.mats.mPorcelain);
  tpBody.castShadow = true;
  teaSet.add(tpBody);
  const tpKnob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mBrass);
  tpKnob.position.y = 1.02;
  teaSet.add(tpKnob);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 0.36, 0.06),
    new THREE.Vector3(-0.76, 0.54, 0.10),
    new THREE.Vector3(-0.86, 0.80, 0.14),
  ]);
  const tpSpout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.082, 10, false), models.mats.mPorcelain);
  tpSpout.castShadow = true;
  teaSet.add(tpSpout);
  const tpArch = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.042, 8, 18, Math.PI), mBrass);
  tpArch.position.y = 0.86;
  teaSet.add(tpArch);
  for (const [cx, cz] of [[-0.68, 0.74], [0.22, 0.86]]) {
    const tc = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.26, 16), models.mats.mPorcelain);
    tc.position.set(cx, 0.13, cz);
    tc.castShadow = true;
    teaSet.add(tc);
    const teaTop = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), new THREE.MeshStandardMaterial({ color: 0xb8892a, roughness: 0.15 }));
    teaTop.rotation.x = -Math.PI * 0.5;
    teaTop.position.set(cx, 0.262, cz);
    teaSet.add(teaTop);
  }
  teaSet.position.set(3.55, 0, -4.75);
  root.add(teaSet);

  // C. Outer Corner Paper Chochin Tabletop Lanterns (cleanly outside all bowl stacks — ZERO collision!)
  for (const [lx, lz] of [[-4.38, -3.18], [4.38, -3.18], [-4.38, 3.75], [4.38, 3.75]]) {
    const lan = makePaperLantern(tex);
    lan.position.set(lx, 0, lz);
    root.add(lan);
  }

  // D. Foreground Soy-Sauce & Chili-Oil Lacquer Cruets
  for (const [cx, cz, mat] of [[-3.18, 5.25, mLacquerRed], [3.18, 5.25, mIron]]) {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.66, 14), mat);
    bottle.position.set(cx, 0.33, cz);
    bottle.castShadow = true;
    root.add(bottle);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.12, 12), mBrass);
    neck.position.set(cx, 0.70, cz);
    root.add(neck);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mBrass);
    cap.position.set(cx, 0.80, cz);
    root.add(cap);
  }

  // 6. DYNAMIC 3D STEAM PUFFS, BROTH SPLASHES, BOWL STAR BURSTS & PARRY SHOCKWAVES!
  const steamPool = [];
  for (let i = 0; i < 20; i++) {
    const mat = new THREE.SpriteMaterial({ map: tex.steamPuff, transparent: true, opacity: 0, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    root.add(sp);
    steamPool.push({
      sprite: sp,
      mat,
      life: Math.random() * 2.4,
      maxLife: 2.2 + Math.random() * 1.1,
      x: (Math.random() - 0.5) * 3.8,
      z: -0.15 + (Math.random() - 0.5) * 3.8,
      s0: 0.7 + Math.random() * 0.6,
    });
  }

  const dropPool = [];
  const dropGeo = new THREE.SphereGeometry(0.072, 8, 6);
  const starGeo = new THREE.OctahedronGeometry(0.095, 0);
  const dropRedMat = new THREE.MeshPhysicalMaterial({ color: 0xf04824, roughness: 0.12, clearcoat: 1.0, transparent: true, opacity: 0.82 });
  const dropGoldMat = new THREE.MeshPhysicalMaterial({ color: 0xfff0be, roughness: 0.14, clearcoat: 0.95, transparent: true, opacity: 0.78 });
  const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.38, 0.52) });
  const parryMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.65, 1.85) });
  for (let i = 0; i < 84; i++) {
    const m = new THREE.Mesh(dropGeo, dropGoldMat);
    m.visible = false;
    root.add(m);
    dropPool.push({ mesh: m, active: false, life: 0, maxLife: 0.36, vx: 0, vy: 0, vz: 0, s0: 1, spin: 0 });
  }

  const ringPool = [];
  const ringGeo = new THREE.PlaneGeometry(1.9, 1.9);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: tex.goldHalo,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.rotation.x = -Math.PI * 0.5;
    m.visible = false;
    root.add(m);
    ringPool.push({ mesh: m, mat, active: false, life: 0, maxLife: 0.45, maxScale: 2.2 });
  }

  function emitParticles(x, y, z, count, mat, useStar, speedLo, speedHi, vyLo, vyHi) {
    let n = 0;
    for (const d of dropPool) {
      if (d.active) continue;
      d.active = true;
      d.life = 0;
      d.maxLife = 0.28 + Math.random() * 0.22;
      d.mesh.geometry = useStar ? starGeo : dropGeo;
      d.mesh.material = mat;
      d.mesh.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = speedLo + Math.random() * (speedHi - speedLo);
      d.vx = Math.cos(a) * spd;
      d.vz = Math.sin(a) * spd;
      d.vy = vyLo + Math.random() * (vyHi - vyLo);
      d.s0 = (useStar ? 0.85 : 0.60) + Math.random() * 0.48;
      d.spin = useStar ? (Math.random() - 0.5) * 14 : 0;
      d.mesh.scale.setScalar(d.s0);
      d.mesh.visible = true;
      if (++n >= count) break;
    }
  }

  function spawnSplash(x, z, count = 6, forceGold = false) {
    const isRed = !forceGold && x < dividerXAtZ(z + 0.15);
    const mat = forceGold ? sparkMat : isRed ? dropRedMat : dropGoldMat;
    const capped = Math.min(forceGold ? 14 : 8, count);
    emitParticles(x, BROTH_Y + 0.10, z, capped, mat, forceGold, 1.4, 3.8, 2.8, 5.4);
    spawnRing(x, z, forceGold ? 0xffe46b : isRed ? 0xff7b42 : 0xfff0be, forceGold ? 2.4 : 1.45, BROTH_Y + 0.05);
  }

  function spawnBowlBurst(x, y, z, isGold = false) {
    emitParticles(x, y, z, isGold ? 12 : 7, sparkMat, true, 1.1, 2.6, 2.4, 4.4);
    spawnRing(x, z, isGold ? 0xffe878 : 0x2ec492, isGold ? 1.85 : 1.25, y - 0.08);
  }

  function spawnParryBurst(x, y, z) {
    emitParticles(x, y, z, 12, parryMat, true, 2.2, 4.8, 2.6, 5.2);
    emitParticles(x, y, z, 6, sparkMat, true, 1.6, 3.4, 3.0, 5.0);
    spawnRing(x, z, 0x4de8ff, 2.6, y);
  }

  function spawnRing(x, z, col = 0xffe46b, maxScale = 2.0, y = BROTH_Y + 0.05) {
    for (const r of ringPool) {
      if (r.active) continue;
      r.active = true;
      r.life = 0;
      r.maxLife = 0.42;
      r.maxScale = maxScale;
      r.mat.color.setHex(col);
      r.mat.opacity = 0.96;
      r.mesh.position.set(x, y, z);
      r.mesh.scale.setScalar(0.28);
      r.mesh.visible = true;
      break;
    }
  }

  function update(dt, elapsed, swirlAmt = 0, feverMode = false) {
    brothUniforms.uTime.value = elapsed;
    brothUniforms.uSwirl.value = swirlAmt;
    brothUniforms.uFever.value = feverMode ? 1.0 : 0.0;

    // Pulsing induction hearth glow (blazes hotter during 2x Fever!)
    burnerMat.opacity = (feverMode ? 0.85 : 0.56) + Math.sin(elapsed * (feverMode ? 10 : 4)) * 0.14;

    for (const fb of fairyBulbs) {
      fb.mesh.scale.setScalar(0.86 + Math.sin(elapsed * (feverMode ? 12 : 4.2) + fb.ph) * 0.22);
    }

    // Gently circulating broth aromatics strictly confined to their OWN half (ZERO brass divider clipping!)
    for (const ar of aromatics) {
      ar.ph += ar.spd * (1 + swirlAmt * 5.2) * dt;
      const lz = Math.sin(ar.ph) * ar.rz;
      const divX = dividerXAtZ(lz);
      let lx = ar.side * 1.25 + Math.cos(ar.ph) * ar.rx;
      if (ar.side < 0) lx = Math.min(lx, divX - 0.28);
      else lx = Math.max(lx, divX + 0.28);
      const dist = Math.hypot(lx, lz);
      if (dist > POT_RADIUS - 0.26) {
        const s = (POT_RADIUS - 0.26) / dist;
        lx *= s;
      }
      ar.mesh.position.set(lx, BROTH_Y + 0.018 + Math.sin(elapsed * 3.8 + ar.ph * 2) * 0.014, lz);
      ar.mesh.rotation.y += dt * 0.5;
    }

    // Hop-Over Brass Ladle Sweep during Broth Whirlpool (smoothly arcs OVER the S-curve divider!)
    if (swirlAmt > 0.05) {
      ladlePivot.visible = true;
      ladlePivot.rotation.y += dt * 5.4;
      const th = ladlePivot.rotation.y;
      const cupX = Math.cos(th) * 0.70;
      const cupZ = -Math.sin(th) * 0.70;
      const distToDiv = Math.abs(cupX - dividerXAtZ(cupZ));
      const hop = Math.pow(Math.max(0, 1 - distToDiv / 0.90), 2) * 0.58;
      ladlePivot.position.y = BROTH_Y + 0.24 + hop + (1 - swirlAmt) * 2.2;
    } else {
      ladlePivot.visible = false;
    }

    // Gentle Translucent Rising Hot-Pot Steam Puffs
    for (const s of steamPool) {
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.life = 0;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * (POT_RADIUS * 0.8);
        s.x = Math.cos(a) * r;
        s.z = -0.15 + Math.sin(a) * r;
      }
      const u = s.life / s.maxLife;
      s.sprite.position.set(s.x + Math.sin(elapsed * 1.4 + s.s0 * 6) * 0.25, BROTH_Y + 0.35 + u * 2.2, s.z);
      s.sprite.scale.setScalar(s.s0 * (0.65 + u * 1.3));
      s.mat.opacity = Math.sin(u * Math.PI) * 0.30;
    }

    for (const d of dropPool) {
      if (!d.active) continue;
      d.life += dt;
      if (d.life >= d.maxLife) { d.active = false; d.mesh.visible = false; continue; }
      const u = d.life / d.maxLife;
      d.vy -= 16 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      if (d.spin) {
        d.mesh.rotation.x += d.spin * dt;
        d.mesh.rotation.y += d.spin * 0.8 * dt;
      }
      d.mesh.scale.setScalar(d.s0 * (1 - u * u));
    }

    for (const r of ringPool) {
      if (!r.active) continue;
      r.life += dt;
      if (r.life >= r.maxLife) { r.active = false; r.mesh.visible = false; continue; }
      const u = r.life / r.maxLife;
      r.mesh.scale.setScalar(0.28 + u * r.maxScale);
      r.mat.opacity = 1 - u;
    }
  }

  return {
    root,
    spawnSplash,
    spawnBowlBurst,
    spawnParryBurst,
    spawnRing,
    setCheesePull,
    update,
  };
}
