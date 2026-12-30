import * as THREE from '../vendor/three.module.min.js';
import { createHotpotEnvMap, createHotpotTextures } from './textures.js';
import { DINER_ROSTER, createHotpotModels } from './food.js';
import { createHotpotTable, POT_RADIUS, BROTH_Y, dividerXAtZ } from './table.js';
import { IzakayaPostFX } from './postfx.js';
import { HotpotAudio } from './audio.js';

// ==================== DOM REFS ====================
const shell = document.getElementById('game-shell');
const glCanvas = document.getElementById('gl-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

const scorePillEl = document.getElementById('score-pill');
const playerScoreEl = document.getElementById('player-score');
const playerRankEl = document.getElementById('player-rank');
const frenzyFillEl = document.getElementById('frenzy-fill');
const timerPillEl = document.getElementById('timer-pill');
const phaseTagEl = document.getElementById('phase-tag');
const timerValEl = document.getElementById('timer-value');

const muteBtn = document.getElementById('mute-btn');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');

const tugOverlayEl = document.getElementById('tug-overlay');
const tugFillEl = document.getElementById('tug-fill');
const tugKnotEl = document.getElementById('tug-knot');
const tugRivalNameEl = document.getElementById('tug-rival-name');

const bottomBannerEl = document.getElementById('bottom-banner');
const bannerIcoEl = document.getElementById('banner-ico');
const bannerTextEl = document.getElementById('banner-text');

const resultPanelEl = document.getElementById('result-panel');
const resPlaceEl = document.getElementById('res-place');
const resKickerEl = document.getElementById('res-kicker');
const resHeadlineEl = document.getElementById('res-headline');
const podiumListEl = document.getElementById('podium-list');
const btnReplay = document.getElementById('btn-replay');

// ==================== RENDERER & WARM IZAKAYA LIGHTING ====================
const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x220e08);
scene.environment = createHotpotEnvMap(renderer);
scene.environmentIntensity = 0.62;

const camera = new THREE.PerspectiveCamera(50, 9 / 16, 0.25, 90);
const postFX = new IzakayaPostFX(renderer, 390, 844);
const fx = { fever: 0, hit: 0, tug: 0 };

const hemiLight = new THREE.HemisphereLight(0xffeacc, 0x4a291a, 0.78);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffe8c2, 1.55);
keyLight.position.set(5.2, 18.5, 7.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 42;
keyLight.shadow.camera.left = -9.0;
keyLight.shadow.camera.right = 9.0;
keyLight.shadow.camera.top = 10.5;
keyLight.shadow.camera.bottom = -10.5;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const lanternWarmA = new THREE.PointLight(0xffb84d, 1.85, 11, 1.6);
lanternWarmA.position.set(-3.8, 1.8, 0.2);
scene.add(lanternWarmA);

const lanternWarmB = new THREE.PointLight(0xffb84d, 1.85, 11, 1.6);
lanternWarmB.position.set(3.8, 1.8, 0.2);
scene.add(lanternWarmB);

const tex = createHotpotTextures();
const models = createHotpotModels(tex);
const table = createHotpotTable(scene, tex, models);
const audio = new HotpotAudio();

// ==================== DINERS, FOODS & TUG-OF-WAR STATE ====================
const foodsGroup = new THREE.Group();
scene.add(foodsGroup);

const diners = [];
let player = null;

function createDiners() {
  DINER_ROSTER.forEach((spec, idx) => {
    const visual = models.buildDiner(spec);
    visual.root.position.set(spec.seatPos[0], 0, spec.seatPos[1]);
    visual.root.rotation.y = spec.facing;
    scene.add(visual.root);

    visual.bowlStack.position.set(spec.bowlPos[0], 0, spec.bowlPos[1]);
    scene.add(visual.bowlStack);
    scene.add(visual.chopRoot);

    const restPos = new THREE.Vector3(spec.restTip[0], spec.restTip[1], spec.restTip[2]);
    const pawPos = new THREE.Vector3(spec.pawPos[0], spec.pawPos[1], spec.pawPos[2]);

    const d = {
      spec,
      visual,
      score: 0,
      bowls: 1,
      bowlBounce: 0,
      eaten: 0,
      steals: 0,
      stunTimer: 0,
      dizzyTimer: 0,
      happyTimer: 0,
      restPos,
      pawPos,
      handPos: restPos.clone(),
      reachStartPos: restPos.clone(),
      reachDur: 0.12,
      liftStartPos: restPos.clone(),
      liftProgress: 0,
      targetPos: restPos.clone(),
      chopState: 'idle',
      chopTimer: 0,
      pinch: 0,
      grabbedFood: null,
      aimFood: null,
      aiCd: 1.15 + idx * 0.42,
    };
    diners.push(d);
    if (spec.isPlayer) player = d;
  });
}
createDiners();

const ROUND_TIME = 45.0;
const POT_CENTER_Z = -0.15;

let foods = [];

const tug = {
  active: false,
  food: null,
  rival: null,
  progress: 0.5,
  timer: 0,
  anchorPos: new THREE.Vector3(),
};

const state = {
  phase: 'ready',
  timeLeft: ROUND_TIME,
  finaleTimer: 0,
  swirlTimer: 0,
  wagyuRainDone: false,
  nextSwirlAt: 22.0,
  nextLobsterAt: 29.0,
  fever: false,
  frenzyMeter: 0,
  frenzyTimer: 0,
  hitStop: 0,
  hitFlash: 0,
  speedLines: 0,
  shake: 0,
  bannerTimer: 0,
  combo: 0,
  comboTimer: 0,
  displayedScore: 0,
  scorePopTimer: 0,
  tugKnotPop: 0,
  winner: null,
};

const flyingPeppers = [];
const popups2D = [];
const tapRipples2D = [];
const confetti2D = [];

// ==================== ZERO-CLIPPING BROTH HALF-SPACE CLAMPING ====================
function clampFoodToHalf(x, z, radius, side) {
  let lx = x;
  let lz = z - POT_CENTER_Z;
  const maxR = POT_RADIUS - radius - 0.12;
  const r = Math.hypot(lx, lz);
  if (r > maxR && r > 0.0001) {
    const s = maxR / r;
    lx *= s;
    lz *= s;
  }
  const divX = dividerXAtZ(lz);
  const pad = radius + 0.14;
  if (side < 0) {
    if (lx > divX - pad) lx = divX - pad;
  } else {
    if (lx < divX + pad) lx = divX + pad;
  }
  // Re-enforce outer copper wall in case S-curve pushed near top/bottom pinch
  const r2 = Math.hypot(lx, lz);
  if (r2 > maxR && r2 > 0.0001) {
    lz *= 0.86;
    const div2 = dividerXAtZ(lz);
    lx = side < 0 ? Math.min(lx, div2 - pad) : Math.max(lx, div2 + pad);
    const r3 = Math.hypot(lx, lz);
    if (r3 > maxR) {
      const s3 = maxR / r3;
      lx *= s3;
      lz *= s3;
    }
  }
  return { x: lx, z: lz + POT_CENTER_Z };
}

function pickBalancedSide(kind) {
  if (kind === 'cheese') return 1; // Cheese Mochi loves Creamy Golden Tonkotsu!
  if (kind === 'pepper') return -1; // Ghost Pepper loves Spicy Red Sichuan Oil!
  let leftN = 0;
  let rightN = 0;
  for (const f of foods) {
    if (f.removed || f.owner) continue;
    if (f.side < 0) leftN++;
    else rightN++;
  }
  if (leftN < rightN) return -1;
  if (rightN < leftN) return 1;
  return Math.random() < 0.5 ? -1 : 1;
}

function pickClearSpotInHalf(side, radius) {
  let best = null;
  let bestMinD = -1;
  for (let tries = 0; tries < 18; tries++) {
    const lz = (Math.random() * 2 - 1) * (POT_RADIUS - radius - 0.55);
    const divX = dividerXAtZ(lz);
    const halfSpan = Math.sqrt(Math.max(0.05, (POT_RADIUS - radius - 0.16) ** 2 - lz * lz));
    const lo = side < 0 ? -halfSpan : divX + radius + 0.16;
    const hi = side < 0 ? divX - radius - 0.16 : halfSpan;
    if (hi <= lo) continue;
    const candX = lo + Math.random() * (hi - lo);
    const cand = clampFoodToHalf(candX, lz + POT_CENTER_Z, radius, side);
    let minD = 99;
    for (const o of foods) {
      if (o.removed || o.owner) continue;
      const d = Math.hypot(o.x - cand.x, o.z - cand.z) - (o.radius + radius);
      if (d < minD) minD = d;
    }
    if (minD > bestMinD) {
      bestMinD = minD;
      best = cand;
    }
  }
  return best || clampFoodToHalf(side * 1.25, POT_CENTER_Z, radius, side);
}

// ==================== FOOD SPAWNER & NESTED LATHE DONBURI BOWL STACK ====================
function addEatenBowl(diner, isGold = false) {
  diner.eaten++;
  diner.bowlBounce = 0.42;
  const desiredBowls = Math.min(8, 1 + Math.floor(diner.eaten / 2));
  while (diner.bowls < desiredBowls) {
    const b = diner.visual.makeSingleBowlMesh();
    b.position.y = diner.bowls * 0.155; // Authentic nested Donburi ceramic spacing (zero obstruction!)
    b.position.x = (Math.random() - 0.5) * 0.03;
    b.position.z = (Math.random() - 0.5) * 0.03;
    b.rotation.y = Math.random() * Math.PI * 2;
    diner.visual.bowlStack.add(b);
    diner.bowls++;
  }
  const topY = 0.36 + (diner.bowls - 1) * 0.155;
  table.spawnBowlBurst(diner.spec.bowlPos[0], topY, diner.spec.bowlPos[1], isGold);
}

function resetBowlStack(diner) {
  while (diner.visual.bowlStack.children.length > 1) {
    diner.visual.bowlStack.remove(diner.visual.bowlStack.children[diner.visual.bowlStack.children.length - 1]);
  }
  diner.bowls = 1;
  diner.bowlBounce = 0;
  diner.visual.bowlStack.scale.set(1, 1, 1);
}

function spawnFood(kind, opts = {}) {
  const f = models.buildFood(kind);
  const side = opts.side !== undefined ? opts.side : pickBalancedSide(kind);
  let targetPos;
  if (opts.tx !== undefined && opts.tz !== undefined) {
    targetPos = clampFoodToHalf(opts.tx, opts.tz, f.radius, side);
  } else {
    targetPos = pickClearSpotInHalf(side, f.radius);
  }

  const startX = opts.startX !== undefined ? opts.startX : targetPos.x;
  const startZ = opts.startZ !== undefined ? opts.startZ : targetPos.z;

  const item = {
    ...f,
    side,
    x: startX,
    z: startZ,
    y: opts.dropFromSky ? 4.4 : opts.arcFromSteamer ? 1.85 : BROTH_Y + 0.05,
    vy: opts.dropFromSky ? -2.0 : opts.arcFromSteamer ? 5.6 : 0,
    arcVx: opts.arcFromSteamer ? (targetPos.x - startX) * 1.15 : 0,
    arcVz: opts.arcFromSteamer ? (targetPos.z - startZ) * 1.15 : 0,
    vx: 0,
    vz: 0,
    eddyDir: side * -1,
    cook: opts.preCooked ? 0.82 : 0.14 + Math.random() * 0.28,
    perfect: !!opts.preCooked,
    fromSpicySide: side < 0,
    bouncedOnce: false,
    grabPop: 0,
    owner: null,
    removed: false,
    bobPhase: Math.random() * 6.28,
    life: kind === 'lobster' ? 14 : 22,
  };
  item.group.position.set(item.x, item.y, item.z);
  item.group.rotation.y = Math.random() * 6.28;
  foodsGroup.add(item.group);
  foods.push(item);
  return item;
}

function populateInitialPot() {
  for (const f of foods) if (f.group.parent) foodsGroup.remove(f.group);
  foods = [];

  // Michelin-Star Studio Showcase Layout (4 cleanly separated Spicy Red Left + 5 Creamy Gold Right — ZERO Clipping!)
  spawnFood('wagyu', { side: -1, tx: -1.22, tz: 0.96, preCooked: true });    // Hero Tap Target!
  spawnFood('shrimp', { side: -1, tx: -1.68, tz: -0.96, preCooked: true });
  spawnFood('naruto', { side: -1, tx: -0.78, tz: -1.86, preCooked: false });
  spawnFood('pepper', { side: -1, tx: -1.96, tz: 0.10, preCooked: false });

  spawnFood('cheese', { side: 1, tx: 1.25, tz: 0.95, preCooked: true });
  spawnFood('dumpling', { side: 1, tx: 1.66, tz: -0.48, preCooked: true });
  spawnFood('meatball', { side: 1, tx: 1.08, tz: -1.72, preCooked: true });
  spawnFood('wagyu', { side: 1, tx: 1.92, tz: 0.36, preCooked: false });
  spawnFood('shrimp', { side: 1, tx: 0.92, tz: 1.84, preCooked: false });
}

// ==================== INPUT (ZERO-LATENCY RAYCAST SNATCH + PEPPER FLICK SABOTAGE + RAPID-TAP TUG-OF-WAR!) ====================
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const brothPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -BROTH_Y);
const _hitPt = new THREE.Vector3();

const pepperDrag = {
  active: false,
  id: null,
  food: null,
  startX: 0,
  startY: 0,
  currX: 0,
  currY: 0,
};

function spawnTapRipple(clientX, clientY, col = '#ffe58a') {
  const rect = glCanvas.getBoundingClientRect();
  tapRipples2D.push({
    x: clientX - rect.left,
    y: clientY - rect.top,
    col,
    life: 0,
    maxLife: 0.32,
  });
}

function startIfReady() {
  audio.ensure();
  audio.startMusic();
  if (state.phase === 'ready') {
    state.phase = 'playing';
  }
}

function findFoodAtScreen(clientX, clientY) {
  const rect = glCanvas.getBoundingClientRect();
  ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  if (!raycaster.ray.intersectPlane(brothPlane, _hitPt)) return { food: null, hit: null };

  const potDist = Math.hypot(_hitPt.x, _hitPt.z - POT_CENTER_Z);
  if (potDist > POT_RADIUS + 1.35) return { food: null, hit: null };

  let best = null;
  let bestD = 1.48;
  for (const f of foods) {
    if (f.removed || f.y > BROTH_Y + 1.7) continue;
    if (f.owner && f.owner === player) continue;
    const d = Math.hypot(f.x - _hitPt.x, f.z - _hitPt.z);
    if (d < bestD) {
      bestD = d;
      best = f;
    }
  }
  return { food: best, hit: _hitPt.clone() };
}

function pickFlickTarget(food, dx, dy) {
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const nz = dy / dist;
  let bestRival = diners[1];
  let bestDot = -2;
  for (const d of diners) {
    if (d.spec.isPlayer) continue;
    const rx = d.spec.seatPos[0] - food.x;
    const rz = d.spec.seatPos[1] - food.z;
    const rl = Math.hypot(rx, rz) || 1;
    const dot = (rx / rl) * nx + (rz / rl) * nz;
    if (dot > bestDot) { bestDot = dot; bestRival = d; }
  }
  return bestRival;
}

function executeGrabFood(best, hitPt) {
  if (player.chopState === 'retract' && player.grabbedFood) {
    completeFoodDelivery(player, player.grabbedFood);
    player.grabbedFood = null;
    player.chopState = 'idle';
  }
  audio.chopClack();
  if (best) {
    launchChopstickGrab(player, best);
  } else if (hitPt) {
    player.chopState = 'reach';
    player.reachDur = 0.14;
    player.chopTimer = 0.14;
    player.reachStartPos.copy(player.handPos);
    player.aimFood = null;
    player.targetPos.set(
      Math.max(-POT_RADIUS + 0.35, Math.min(POT_RADIUS - 0.35, hitPt.x)),
      BROTH_Y + 0.14,
      Math.max(POT_CENTER_Z - POT_RADIUS + 0.35, Math.min(POT_CENTER_Z + POT_RADIUS - 0.35, hitPt.z))
    );
    table.spawnSplash(player.targetPos.x, player.targetPos.z, 5, false);
    audio.brothSplash(false);
  }
}

function handleTapAt(clientX, clientY, pointerId = null) {
  if (state.phase === 'finale') return;
  startIfReady();

  if (tug.active) {
    tug.progress = Math.min(1.0, tug.progress + 0.17);
    state.tugKnotPop = 0.14;
    audio.tugClack(tug.progress);
    table.spawnSplash(tug.anchorPos.x, tug.anchorPos.z, 6, true);
    spawnTapRipple(clientX, clientY, '#ffe878');
    state.shake = Math.max(state.shake, 0.20);
    if (tug.progress >= 1.0) resolveTug(true);
    return;
  }

  const { food: best, hit } = findFoodAtScreen(clientX, clientY);
  spawnTapRipple(clientX, clientY, best ? (best.isTrap ? '#ff4d5a' : '#ffe878') : '#fffaf0');

  if (player.stunTimer > 0) {
    if (best && !best.isTrap && best.side > 0) {
      player.stunTimer = 0;
      table.spawnRing(best.x, best.z, 0x7cf0ff, 2.5);
      showBottomBanner('🥛', 'CREAMY BROTH SOOTHED THE HEAT!!', 1.8);
      spawnPopup(new THREE.Vector3(best.x, 1.7, best.z), 'COOLED!!', '#7cf0ff', true);
    } else {
      return;
    }
  }
  if (player.chopState !== 'idle' && player.chopState !== 'retract') return;

  if (best && best.isTrap && pointerId !== null) {
    pepperDrag.active = true;
    pepperDrag.id = pointerId;
    pepperDrag.food = best;
    pepperDrag.startX = clientX;
    pepperDrag.startY = clientY;
    pepperDrag.currX = clientX;
    pepperDrag.currY = clientY;
    try { glCanvas.setPointerCapture(pointerId); } catch (_) {}
    return;
  }

  executeGrabFood(best, hit);
}

glCanvas.addEventListener('pointerdown', (e) => {
  handleTapAt(e.clientX, e.clientY, e.pointerId);
});

glCanvas.addEventListener('pointermove', (e) => {
  if (!pepperDrag.active || e.pointerId !== pepperDrag.id) return;
  pepperDrag.currX = e.clientX;
  pepperDrag.currY = e.clientY;
});

glCanvas.addEventListener('pointerup', (e) => {
  if (!pepperDrag.active || e.pointerId !== pepperDrag.id) return;
  const f = pepperDrag.food;
  const dx = e.clientX - pepperDrag.startX;
  const dy = e.clientY - pepperDrag.startY;
  pepperDrag.active = false;
  pepperDrag.id = null;
  pepperDrag.food = null;

  if (!f || f.removed || state.phase !== 'playing') return;

  const dist = Math.hypot(dx, dy);
  if (dist > 28) {
    const bestRival = pickFlickTarget(f, dx, dy);
    f.owner = 'flicked';
    flyingPeppers.push({
      food: f,
      target: bestRival,
      startX: f.x,
      startZ: f.z,
      t: 0,
    });
    audio.chopClack();
    audio.brothSplash(false);
    table.spawnSplash(f.x, f.z, 7, false);
  } else {
    executeGrabFood(f, null);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' && !e.repeat) {
    e.preventDefault();
    if (state.phase === 'finale') return;
    startIfReady();
    if (tug.active) {
      handleTapAt(viewW * 0.5, viewH * 0.5);
    } else if (player.stunTimer <= 0 && player.chopState === 'idle') {
      const target = pickBestSafeFood();
      if (target) {
        audio.chopClack();
        launchChopstickGrab(player, target);
      }
    }
  }
});

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.ensure();
  const muted = audio.toggleMute();
  iconSoundOn.toggleAttribute('hidden', muted);
  iconSoundOff.toggleAttribute('hidden', !muted);
});

btnReplay.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.ensure();
  resetGame();
});

// ==================== GRAB, BOUNCY MEATBALL & LIVE TUG-OF-WAR LOGIC ====================
function pickBestSafeFood() {
  let best = null;
  let bestScore = -999;
  for (const f of foods) {
    if (f.removed || f.isTrap || f.y > BROTH_Y + 1.2) continue;
    if (f.owner && f.owner === player) continue;
    const sc = (f.isJackpot ? 500 : f.pts) * (f.perfect ? 1.8 : 1.0);
    if (sc > bestScore) { bestScore = sc; best = f; }
  }
  return best;
}

function launchChopstickGrab(diner, food) {
  diner.aimFood = food;
  diner.chopState = 'reach';
  const isFrenzy = diner.spec.isPlayer && state.frenzyTimer > 0;
  diner.reachDur = isFrenzy ? 0.095 : 0.125;
  diner.chopTimer = diner.reachDur;
  diner.reachStartPos.copy(diner.handPos);
  diner.targetPos.set(food.x, BROTH_Y + 0.18, food.z);
}

function startTugOfWar(food, rival) {
  tug.active = true;
  tug.food = food;
  tug.rival = rival;
  tug.progress = 0.46;
  tug.timer = 2.6;
  tug.anchorPos.set(food.x, BROTH_Y + 1.08, food.z);

  player.chopState = 'tug';
  player.grabbedFood = food;
  rival.chopState = 'tug';
  rival.grabbedFood = food;
  food.owner = 'tug';

  tugRivalNameEl.textContent = rival.spec.name;
  tugOverlayEl.classList.remove('hidden');
  audio.tugClack(0.5);
  table.spawnSplash(food.x, food.z, 14, true);
  state.shake = 0.35;
  spawnPopup(new THREE.Vector3(food.x, 1.8, food.z), 'TUG-OF-WAR!!', '#ffe58a', true);
}

function resolveTug(playerWon) {
  const food = tug.food;
  const rival = tug.rival;
  tug.active = false;
  tug.food = null;
  tug.rival = null;
  tugOverlayEl.classList.add('hidden');

  if (!food || food.removed) {
    player.chopState = 'retract';
    if (rival) rival.chopState = 'retract';
    return;
  }

  if (playerWon) {
    player.steals++;
    player.chopState = 'retract';
    player.grabbedFood = food;
    food.owner = player;
    food.tugBonus = true;
    food.grabPop = 1.0;
    rival.chopState = 'recoil';
    rival.chopTimer = 0.60;
    rival.grabbedFood = null;
    rival.dizzyTimer = 1.8;
    state.hitStop = 0.065;
    state.hitFlash = 0.68;
    state.speedLines = 0.55;
    if (state.frenzyTimer <= 0) state.frenzyMeter = Math.min(100, state.frenzyMeter + 52);
    player.liftStartPos.copy(player.handPos);
    player.liftProgress = 0;
    audio.tugWin();
    table.spawnParryBurst(tug.anchorPos.x, tug.anchorPos.y, tug.anchorPos.z);
    spawnConfetti(26);
    state.shake = 0.50;
    showBottomBanner('⚡', `STOLEN FROM ${rival.spec.name}!! 2×`, 2.0);
    spawnPopup(new THREE.Vector3(food.x, 1.9, food.z), 'TUG STEAL!!', '#2ec492', true);
  } else {
    rival.steals++;
    rival.chopState = 'retract';
    rival.grabbedFood = food;
    rival.liftStartPos.copy(rival.handPos);
    rival.liftProgress = 0;
    food.owner = rival;
    player.chopState = 'recoil';
    player.chopTimer = 0.45;
    player.grabbedFood = null;
    audio.meatballBoing();
    state.shake = 0.30;
    showBottomBanner('😅', `${rival.spec.name} YANKED IT AWAY!`, 1.8);
    spawnPopup(new THREE.Vector3(food.x, 1.8, food.z), 'YOINKED!', '#ff4d5a', true);
  }
}

function completeFoodDelivery(diner, food) {
  if (!food || food.removed) return;
  food.removed = true;
  if (food.group.parent) foodsGroup.remove(food.group);
  if (state.phase !== 'playing') return;

  if (food.isTrap) {
    diner.stunTimer = 1.55;
    diner.score = Math.max(0, diner.score - 30);
    if (diner.spec.isPlayer) {
      state.combo = 0;
      state.displayedScore = diner.score;
      audio.spicyWhistle();
      state.shake = 0.40;
      showBottomBanner('🌶', 'SCORCHING GHOST PEPPER!!', 1.8);
      spawnPopup(new THREE.Vector3(diner.spec.seatPos[0], 1.7, diner.spec.seatPos[1] - 0.8), 'TOO SPICY!!', '#ff4d5a', true);
    }
    return;
  }

  let pts = food.pts;
  const isSpicy = food.fromSpicySide;
  if (isSpicy) pts = Math.round(pts * 1.4);
  if (food.perfect) pts = Math.round(pts * 1.5);
  if (food.tugBonus) pts = Math.round(pts * 1.8);
  if (diner.spec.isPlayer && state.frenzyTimer > 0) pts = Math.round(pts * 1.5);
  if (state.fever) pts *= 2;

  diner.score += pts;
  diner.happyTimer = 0.58;
  addEatenBowl(diner, food.isJackpot || food.perfect);

  if (diner.spec.isPlayer) {
    state.combo++;
    state.comboTimer = food.isCheese ? 5.2 : 3.4;
    state.scorePopTimer = 0.16;
    audio.bowlClink(state.combo);

    if (state.frenzyTimer <= 0) {
      const heatGain = (food.perfect ? 24 : 15) * (isSpicy ? 1.45 : 1.0);
      state.frenzyMeter = Math.min(100, state.frenzyMeter + heatGain);
      if (state.frenzyMeter >= 100) {
        state.frenzyMeter = 0;
        state.frenzyTimer = 5.8;
        state.hitFlash = 0.72;
        state.speedLines = 0.52;
        audio.grabYum(true, true, state.combo);
        showBottomBanner('✨', 'GOLDEN CHOPSTICK FRENZY!!', 2.4);
        table.spawnSplash(0, POT_CENTER_Z, 14, true);
      }
    }
    audio.grabYum(food.perfect, food.isJackpot, state.combo);
    const tag = food.isJackpot
      ? `+${pts} KING LOBSTER!!`
      : food.isCheese
        ? `+${pts} CHEESE PULL!!`
        : isSpicy && food.perfect
          ? `+${pts} SPICY PERFECT!`
          : food.perfect
            ? `+${pts} PERFECT!`
            : `+${pts} ${food.label}`;
    spawnPopup(
      new THREE.Vector3(diner.spec.bowlPos[0], 1.45, diner.spec.bowlPos[1] - 0.35),
      tag,
      food.isJackpot ? '#ffe58a' : isSpicy ? '#ff8b4d' : food.perfect ? '#2ec492' : '#fffaf0',
      food.isJackpot || food.perfect || food.isCheese
    );
    if (food.isJackpot) {
      showBottomBanner('🦞', 'GOLDEN KING LOBSTER FEAST!!', 2.2);
      state.shake = 0.42;
      state.hitFlash = 0.58;
      state.speedLines = 0.55;
      spawnConfetti(28);
    }
  }
}

// ==================== HUD & JUICE HELPERS ====================
function showBottomBanner(ico, text, dur = 2.0) {
  bannerIcoEl.textContent = ico;
  bannerTextEl.textContent = text;
  bottomBannerEl.classList.remove('hidden');
  state.bannerTimer = dur;
}

function spawnPopup(worldPos, text, color = '#ffe58a', big = false) {
  const p = worldPos.clone().project(camera);
  if (p.z > 1) return;
  const sx = (p.x * 0.5 + 0.5) * viewW;
  const sy = (-p.y * 0.5 + 0.5) * viewH;
  for (const prev of popups2D) prev.y -= 28;
  if (popups2D.length >= 2) popups2D.shift();
  popups2D.push({
    x: Math.max(88, Math.min(viewW - 88, sx)),
    y: Math.max(124, Math.min(viewH - 118, sy)),
    text,
    color,
    big,
    life: 0,
    maxLife: big ? 0.96 : 0.72,
  });
}

function spawnConfetti(count = 76) {
  const cols = ['#ffe58a', '#ff4d5a', '#2ec492', '#f29f4b', '#fffaf0', '#63c5ff'];
  for (let i = 0; i < count; i++) {
    confetti2D.push({
      x: Math.random() * viewW,
      y: -14 - Math.random() * 120,
      vx: (Math.random() - 0.5) * 68,
      vy: 90 + Math.random() * 150,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      ang: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 9,
      col: cols[i % cols.length],
    });
  }
}

function getSortedDiners() {
  return [...diners].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.spec.isPlayer ? -1 : 1;
  });
}

function updateHUD(dt = 0) {
  const sorted = getSortedDiners();
  const rank = sorted.indexOf(player) + 1;

  // Smooth arcade rolling odometer during gameplay, exact lock on ready/finale!
  if (state.phase === 'playing' && dt > 0) {
    const diff = player.score - state.displayedScore;
    if (Math.abs(diff) <= 3) state.displayedScore = player.score;
    else state.displayedScore += Math.sign(diff) * Math.max(3, Math.ceil(Math.abs(diff) * Math.min(1, dt * 18)));
  } else {
    state.displayedScore = player.score;
  }

  playerScoreEl.textContent = `${state.displayedScore}`;
  playerRankEl.textContent = `#${rank}`;
  scorePillEl.classList.toggle('pop', state.scorePopTimer > 0);
  tugKnotEl.classList.toggle('hit', state.tugKnotPop > 0);

  const fPct = state.frenzyTimer > 0 ? (state.frenzyTimer / 5.8) * 100 : state.frenzyMeter;
  frenzyFillEl.style.width = `${Math.max(0, Math.min(100, fPct)).toFixed(1)}%`;

  const secs = Math.max(0, Math.ceil(state.timeLeft));
  timerValEl.textContent = `00:${String(secs).padStart(2, '0')}`;
  phaseTagEl.textContent = state.fever ? '2× FEVER' : 'FEAST';
  timerPillEl.classList.toggle('urgent', state.phase === 'playing' && state.timeLeft <= 10.0);

  if (tug.active) {
    const pct = Math.max(4, Math.min(96, tug.progress * 100));
    tugFillEl.style.width = `${pct.toFixed(1)}%`;
    tugKnotEl.style.left = `${pct.toFixed(1)}%`;
  }
}

function triggerFinale() {
  if (state.phase === 'finale') return;
  if (tug.active) {
    tug.active = false;
    tugOverlayEl.classList.add('hidden');
  }
  state.phase = 'finale';
  state.timeLeft = 0;
  state.finaleTimer = 0;
  state.displayedScore = player.score;
  audio.setFever(false);

  const sorted = getSortedDiners();
  state.winner = sorted[0];
  const playerWon = state.winner === player;
  for (const d of diners) d.visual.crown.visible = (d === state.winner);

  audio.finaleGong(playerWon);
  spawnConfetti(84);
  showBottomBanner('👑', playerWon ? 'YOU ARE THE HOT-POT KING!!' : `${state.winner.spec.name} WINS THE FEAST!`, 2.6);

  const myPlace = sorted.indexOf(player) + 1;
  resPlaceEl.textContent = ['1ST', '2ND', '3RD', '4TH'][myPlace - 1] || '4TH';
  resKickerEl.textContent = playerWon ? 'HOT-POT CHAMPION!' : 'DELICIOUS SHOWDOWN!';
  resHeadlineEl.textContent = playerWon
    ? 'BAO RULES THE TABLE!'
    : `${state.winner.spec.name} TAKES THE CROWN!`;

  podiumListEl.innerHTML = sorted
    .map((d, i) => `
      <div class="standing-row ${d.spec.isPlayer ? 'is-me' : ''}">
        <span class="standing-left">
          <span>#${i + 1}</span>
          <span class="standing-dot" style="background:${d.spec.hex}"></span>
          <span>${d.spec.name}${d.spec.isPlayer ? ' (YOU)' : ''} · ${d.eaten} 🍜</span>
        </span>
        <span class="standing-pts">${d.score}</span>
      </div>
    `)
    .join('');

  updateHUD(0);
}

function resetGame() {
  tug.active = false;
  tug.food = null;
  tug.rival = null;
  tugOverlayEl.classList.add('hidden');

  populateInitialPot();

  diners.forEach((d, idx) => {
    d.score = 0;
    d.eaten = 0;
    d.steals = 0;
    d.stunTimer = 0;
    d.dizzyTimer = 0;
    d.happyTimer = 0;
    d.chopState = 'idle';
    d.chopTimer = 0;
    d.pinch = 0;
    d.grabbedFood = null;
    d.aimFood = null;
    d.aiCd = 1.15 + idx * 0.45;
    d.handPos.copy(d.restPos);
    d.targetPos.copy(d.restPos);
    d.visual.root.position.set(d.spec.seatPos[0], 0, d.spec.seatPos[1]);
    d.visual.root.rotation.y = d.spec.facing;
    d.visual.root.scale.setScalar(1);
    d.visual.crown.visible = false;
    d.visual.spicyGlow.visible = false;
    d.visual.dizzyRing.visible = false;
    d.visual.happyMouth.visible = false;
    d.visual.chopRoot.visible = true;
    d.visual.stickMeshes.forEach((sm) => { sm.material = d.visual.chopMat; });
    resetBowlStack(d);
  });

  state.phase = 'ready';
  state.timeLeft = ROUND_TIME;
  state.finaleTimer = 0;
  state.swirlTimer = 0;
  state.wagyuRainDone = false;
  state.nextSwirlAt = 22.0;
  state.nextLobsterAt = 29.0;
  state.fever = false;
  state.frenzyMeter = 0;
  state.frenzyTimer = 0;
  state.hitStop = 0;
  state.hitFlash = 0;
  state.speedLines = 0;
  state.shake = 0;
  state.bannerTimer = 0;
  state.combo = 0;
  state.comboTimer = 0;
  state.displayedScore = 0;
  state.scorePopTimer = 0;
  state.tugKnotPop = 0;
  state.winner = null;
  flyingPeppers.length = 0;
  tapRipples2D.length = 0;
  table.setCheesePull(false);

  audio.setFever(false);
  popups2D.length = 0;
  confetti2D.length = 0;
  bottomBannerEl.classList.add('hidden');
  resultPanelEl.classList.add('hidden');
  scorePillEl.classList.remove('pop');

  frenzyFillEl.style.transition = 'none';
  frenzyFillEl.style.width = '0%';
  void frenzyFillEl.offsetWidth;
  frenzyFillEl.style.transition = '';

  camera.position.set(0, 12.9, 11.7);
  camera.lookAt(0, 0.45, -0.35);
  updateHUD(0);
}

// ==================== SIMULATION LOOP ====================
function stepSimulation(dt, elapsed) {
  if (state.phase === 'playing') {
    state.timeLeft -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    if (state.frenzyTimer > 0) {
      state.frenzyTimer = Math.max(0, state.frenzyTimer - dt);
      player.visual.stickMeshes.forEach((sm) => { sm.material = player.visual.chopGoldMat; });
    } else {
      player.visual.stickMeshes.forEach((sm) => { sm.material = player.visual.chopMat; });
    }

    // Update Flying Sabotage Ghost Peppers flicked onto rivals!
    for (let i = flyingPeppers.length - 1; i >= 0; i--) {
      const fp = flyingPeppers[i];
      fp.t += dt * 2.4;
      const u = Math.min(1, fp.t);
      const tx = fp.target.spec.seatPos[0];
      const tz = fp.target.spec.seatPos[1];
      fp.food.x = fp.startX + (tx - fp.startX) * u;
      fp.food.z = fp.startZ + (tz - fp.startZ) * u;
      fp.food.y = BROTH_Y + Math.sin(u * Math.PI) * 3.1 + 0.30;
      fp.food.group.position.set(fp.food.x, fp.food.y, fp.food.z);
      fp.food.group.rotation.x += 12 * dt;
      fp.food.group.rotation.y += 14 * dt;
      if (u >= 1) {
        fp.food.removed = true;
        if (fp.food.group.parent) foodsGroup.remove(fp.food.group);
        fp.target.stunTimer = 3.0;
        fp.target.dizzyTimer = 2.6;
        fp.target.chopState = 'recoil';
        fp.target.chopTimer = 0.6;
        fp.target.aimFood = null;
        audio.spicyWhistle();
        table.spawnParryBurst(tx, 1.35, tz);
        state.shake = Math.max(state.shake, 0.32);
        showBottomBanner('🌶', `SPICY PRANK ON ${fp.target.spec.name}!!`, 2.0);
        spawnPopup(new THREE.Vector3(tx, 1.8, tz), 'SPICY PRANK!!', '#ff5263', true);
        flyingPeppers.splice(i, 1);
      }
    }

    // Wave 1 Event (9s in): CHEF'S WAGYU STEAMER RAIN launching cleanly into BOTH halves!
    if (!state.wagyuRainDone && state.timeLeft <= 36.0) {
      state.wagyuRainDone = true;
      audio.grabYum(true, true, 4);
      state.speedLines = 0.38;
      showBottomBanner('🥩', "CHEF'S WAGYU STEAMER RAIN!!", 2.3);
      const targets = [
        [-1, -1.45, -0.85],
        [-1, -1.25, 0.85],
        [1, 1.25, -0.95],
        [1, 1.45, 0.90],
      ];
      for (const [side, tx, tz] of targets) {
        spawnFood('wagyu', {
          side,
          tx,
          tz,
          preCooked: true,
          arcFromSteamer: true,
          startX: -3.55,
          startZ: -4.85,
        });
      }
    }

    // Wave 2 Event: Periodic Hop-Over Brass Ladle Whirlpool Stir!
    if (state.timeLeft <= state.nextSwirlAt && state.nextSwirlAt > 5) {
      state.swirlTimer = 3.2;
      state.nextSwirlAt -= 15.0;
      audio.whirlpoolStir();
      showBottomBanner('🥄', 'BROTH WHIRLPOOL STIR!!', 2.2);
    }
    if (state.swirlTimer > 0) state.swirlTimer = Math.max(0, state.swirlTimer - dt);

    // Dramatic Golden King Lobster Drops!
    if (state.timeLeft <= state.nextLobsterAt && state.nextLobsterAt > 1) {
      state.nextLobsterAt -= 14.0;
      const side = Math.random() < 0.5 ? -1 : 1;
      const lob = spawnFood('lobster', { side, preCooked: true, dropFromSky: true });
      table.spawnSplash(lob.x, lob.z, 12, true);
      audio.brothSplash(true);
      showBottomBanner('🦞', 'KING LOBSTER DROPPED IN!!', 2.2);
    }

    // Final 10-Second Imperial Golden Banquet Fever!
    if (!state.fever && state.timeLeft <= 10.0) {
      state.fever = true;
      state.speedLines = 0.48;
      audio.setFever(true);
      showBottomBanner('🔥', 'FINAL 10s · IMPERIAL 2× FEVER!!', 2.4);
      spawnFood('lobster', { side: -1, preCooked: true, dropFromSky: true });
      spawnFood('cheese', { side: 1, preCooked: true, dropFromSky: true });
    }

    if (state.timeLeft <= 0) {
      triggerFinale();
      return;
    }

    const activeCount = foods.filter((f) => !f.removed).length;
    if (activeCount < 9) {
      const pool = ['wagyu', 'shrimp', 'dumpling', 'naruto', 'cheese', 'meatball', 'wagyu', 'shrimp', 'pepper'];
      const kind = pool[Math.floor(Math.random() * pool.length)];
      spawnFood(kind, { dropFromSky: true });
    }
  }

  // Update Live Tug-of-War Tension!
  if (tug.active) {
    tug.timer -= dt;
    const rivalPull = state.fever ? 0.34 : 0.28;
    tug.progress = Math.max(0, tug.progress - rivalPull * dt);
    if (tug.food) {
      const pullOff = (tug.progress - 0.5) * 0.95;
      tug.food.x = tug.anchorPos.x + (Math.random() - 0.5) * 0.08;
      tug.food.z = tug.anchorPos.z + pullOff + (Math.random() - 0.5) * 0.08;
      tug.food.y = tug.anchorPos.y + Math.sin(elapsed * 28) * 0.06;
      tug.food.group.position.set(tug.food.x, tug.food.y, tug.food.z);
    }
    if (tug.progress <= 0 || tug.timer <= 0) {
      resolveTug(tug.progress >= 0.5);
    }
  }

  // 1. Update Floating, Dropping & Cooking 3D Ingredients with ZERO-CLIPPING Kidney-Eddy Circulation!
  const eddySpd = state.swirlTimer > 0 ? 1.85 : 0.36;
  const floating = [];
  for (let i = foods.length - 1; i >= 0; i--) {
    const f = foods[i];
    if (f.removed) {
      if (f.group.parent) foodsGroup.remove(f.group);
      foods.splice(i, 1);
      continue;
    }

    // Springy jelly squash-and-stretch pop on grab or cook-finish!
    if (f.grabPop > 0.01) {
      f.grabPop = Math.max(0, f.grabPop - dt * 5.2);
      const s = 1 + Math.sin(f.grabPop * Math.PI) * 0.30;
      f.group.scale.set(s, 1 / Math.sqrt(s), s);
    } else {
      f.group.scale.set(1, 1, 1);
    }

    if (f.owner) continue;

    if (f.y > BROTH_Y + 0.06 || f.vy !== 0) {
      f.vy -= 16 * dt;
      f.y += f.vy * dt;
      f.x += (f.arcVx || 0) * dt;
      f.z += (f.arcVz || 0) * dt;
      if (f.y <= BROTH_Y + 0.06) {
        f.y = BROTH_Y + 0.06;
        f.vy = 0;
        f.arcVx = 0;
        f.arcVz = 0;
        const c = clampFoodToHalf(f.x, f.z, f.radius, f.side);
        f.x = c.x;
        f.z = c.z;
        f.grabPop = 0.72;
        table.spawnSplash(f.x, f.z, f.isJackpot ? 10 : 6, f.isJackpot);
        if (state.phase === 'playing') audio.brothSplash(f.isJackpot);
      }
    } else {
      // Smooth convection circulation INSIDE each food's own broth half!
      const cx = f.side * 1.18;
      const cz = POT_CENTER_Z;
      const dx = f.x - cx;
      const dz = f.z - cz;
      const dist = Math.hypot(dx, dz) || 0.01;
      const tx = -dz / dist * f.eddyDir;
      const tz = dx / dist * f.eddyDir;
      f.x += tx * eddySpd * dt;
      f.z += tz * eddySpd * dt;
      f.y = BROTH_Y + 0.05 + Math.sin(elapsed * 4.2 + f.bobPhase) * 0.042;
      f.group.rotation.y += dt * (f.isJackpot ? 2.4 : 0.75);
      floating.push(f);
    }

    // Spicy Red Side cooks 35% faster!
    if (!f.isTrap && !f.perfect && state.phase === 'playing') {
      f.cook += dt * (f.fromSpicySide ? 0.19 : 0.14);
      if (f.cook >= 0.65) {
        f.perfect = true;
        f.grabPop = 0.65;
        table.spawnRing(f.x, f.z, 0xffe875, 1.45);
        if (f.kind === 'wagyu' && f.mainMat) {
          f.mainMat.color.setHex(0xe8a46e);
          f.mainMat.clearcoat = 0.92;
        }
      }
    }
    if (f.readyHalo) {
      if (f.isJackpot || f.perfect) {
        f.readyHalo.material.opacity = 0.65 + Math.sin(elapsed * 7 + f.bobPhase) * 0.25;
        f.readyHalo.scale.setScalar(1 + Math.sin(elapsed * 7 + f.bobPhase) * 0.08);
      } else if (f.isTrap) {
        f.readyHalo.material.opacity = 0.35 + Math.sin(elapsed * 6) * 0.18;
      } else {
        f.readyHalo.material.opacity = 0;
      }
    }
  }

  // 2. Pairwise Circle-Circle Soft Repulsion + Exact S-Curve Divider & Basin Wall Enforcement (ZERO CLIPPING!)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < floating.length; i++) {
      const a = floating[i];
      for (let j = i + 1; j < floating.length; j++) {
        const b = floating[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        const minD = a.radius + b.radius + 0.14;
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : Math.cos(i + j);
          const nz = d > 0.001 ? dz / d : Math.sin(i + j);
          const push = (minD - d) * 0.52;
          a.x -= nx * push;
          a.z -= nz * push;
          b.x += nx * push;
          b.z += nz * push;
        }
      }
    }
    for (const f of floating) {
      const c = clampFoodToHalf(f.x, f.z, f.radius, f.side);
      f.x = c.x;
      f.z = c.z;
      f.fromSpicySide = f.side < 0;
    }
  }
  for (const f of foods) {
    if (!f.owner && !f.removed) f.group.position.set(f.x, f.y, f.z);
  }

  // 3. Update 4 Expressive Toy Diners + Over-the-Rim Articulated 3D Chopsticks!
  for (const d of diners) {
    if (d.stunTimer > 0) d.stunTimer = Math.max(0, d.stunTimer - dt);
    if (d.dizzyTimer > 0) d.dizzyTimer = Math.max(0, d.dizzyTimer - dt);
    if (d.happyTimer > 0) d.happyTimer = Math.max(0, d.happyTimer - dt);

    if (!d.spec.isPlayer && state.phase === 'playing' && !tug.active && d.stunTimer <= 0 && d.dizzyTimer <= 0) {
      if (d.chopState === 'idle') {
        d.aiCd -= dt;
        if (d.aiCd <= 0) {
          const candidates = foods.filter((f) => !f.removed && !f.owner && f.y <= BROTH_Y + 0.35);
          if (candidates.length > 0) {
            candidates.sort((a, b) => ((b.isJackpot ? 400 : b.pts) * (b.perfect ? 1.6 : 1)) - ((a.isJackpot ? 400 : a.pts) * (a.perfect ? 1.6 : 1)));
            const pick = Math.random() < 0.10
              ? candidates[candidates.length - 1]
              : candidates[Math.min(candidates.length - 1, Math.floor(Math.random() * 3))];
            d.aimFood = pick;
            d.chopState = 'telegraph';
            d.chopTimer = pick.isJackpot ? 0.55 : 0.68;
          }
          d.aiCd = (state.fever ? 1.05 : 1.48) + Math.random() * 0.85;
        }
      } else if (d.chopState === 'telegraph') {
        d.chopTimer -= dt;
        if (!d.aimFood || d.aimFood.removed || (d.aimFood.owner && d.aimFood.owner !== d && d.aimFood.owner !== player)) {
          d.chopState = 'idle';
          d.aimFood = null;
        } else {
          d.targetPos.set(d.aimFood.x, BROTH_Y + 1.25, d.aimFood.z);
          d.handPos.lerp(d.targetPos, Math.min(1, 9 * dt));
          if (d.chopTimer <= 0) {
            launchChopstickGrab(d, d.aimFood);
          }
        }
      }
    }

    // Over-the-Rim Chopstick State Machine (ZERO brass-rim clipping!)
    if (d.chopState === 'reach') {
      d.chopTimer -= dt;
      if (d.aimFood && !d.aimFood.removed) {
        d.targetPos.set(d.aimFood.x, BROTH_Y + 0.18, d.aimFood.z);
      }
      const u = 1 - Math.max(0, d.chopTimer / Math.max(0.01, d.reachDur));
      d.handPos.lerpVectors(d.reachStartPos, d.targetPos, u);
      d.handPos.y += Math.sin(u * Math.PI) * 0.68; // Swoops cleanly OVER the rolled brass pot rim!
      d.pinch = 0.25;

      if (d.chopTimer <= 0) {
        const f = d.aimFood;
        if (f && !f.removed) {
          if (f.owner && f.owner !== d && f.owner !== 'tug') {
            if (!tug.active && (d.spec.isPlayer || f.owner.spec.isPlayer) && !f.isTrap) {
              const rival = d.spec.isPlayer ? f.owner : d;
              startTugOfWar(f, rival);
              continue;
            }
          }
          const contestingRival = d.spec.isPlayer && !tug.active && !f.isTrap
            ? diners.find((o) => !o.spec.isPlayer && o.aimFood === f && (o.chopState === 'telegraph' || o.chopState === 'reach'))
            : null;
          if (contestingRival) {
            if (f.isJackpot || f.kind === 'wagyu' || f.kind === 'shrimp') {
              startTugOfWar(f, contestingRival);
              continue;
            } else {
              contestingRival.chopState = 'recoil';
              contestingRival.chopTimer = 0.60;
              contestingRival.aimFood = null;
              contestingRival.dizzyTimer = 1.5;
              player.score += 80;
              state.scorePopTimer = 0.16;
              state.hitStop = 0.035;
              state.hitFlash = 0.45;
              audio.parryClang();
              table.spawnParryBurst(f.x, BROTH_Y + 0.45, f.z);
              spawnPopup(new THREE.Vector3(f.x, 1.85, f.z), 'PARRY!! +80', '#3ce0ff', true);
            }
          }

          if (f.isBouncy && !f.bouncedOnce && d.spec.isPlayer && state.frenzyTimer <= 0) {
            f.bouncedOnce = true;
            f.vy = 5.4;
            const bounceSpot = pickClearSpotInHalf(f.side, f.radius);
            f.arcVx = (bounceSpot.x - f.x) * 1.4;
            f.arcVz = (bounceSpot.z - f.z) * 1.4;
            f.grabPop = 1.0;
            audio.meatballBoing();
            table.spawnSplash(f.x, f.z, 6, false);
            spawnPopup(new THREE.Vector3(f.x, 1.5, f.z), 'BOING! TAP AGAIN!', '#ffe58a', false);
            d.chopState = 'retract';
            d.liftStartPos.copy(d.handPos);
            d.liftProgress = 0;
            d.aimFood = null;
          } else if (!f.owner) {
            f.owner = d;
            f.grabPop = 1.0;
            f.grabOrigin = new THREE.Vector3(f.x, BROTH_Y + 0.06, f.z);
            d.grabbedFood = f;
            d.chopState = 'retract';
            d.liftStartPos.copy(d.handPos);
            d.liftProgress = 0;
            d.pinch = 1.0;
            if (d.spec.isPlayer && (f.perfect || f.isJackpot)) {
              state.hitStop = f.isJackpot ? 0.045 : 0.025;
            }
            if (d.spec.isPlayer && f.isCheese) audio.cheesePull();
            table.spawnSplash(f.x, f.z, f.isJackpot ? 12 : 6, f.isJackpot || (d.spec.isPlayer && state.frenzyTimer > 0));
            if (d.spec.isPlayer) audio.brothSplash(f.isJackpot);
          } else {
            d.chopState = 'retract';
            d.liftStartPos.copy(d.handPos);
            d.liftProgress = 0;
          }
        } else {
          d.chopState = 'retract';
          d.liftStartPos.copy(d.handPos);
          d.liftProgress = 0;
        }
        d.aimFood = null;
      }
    } else if (d.chopState === 'retract') {
      const bowlTarget = new THREE.Vector3(d.spec.bowlPos[0], 0.56 + (d.bowls - 1) * 0.155, d.spec.bowlPos[1]);
      const dest = d.grabbedFood ? bowlTarget : d.restPos;
      const speedMul = d.spec.isPlayer && state.frenzyTimer > 0 ? 4.6 : 3.5;
      d.liftProgress = Math.min(1, d.liftProgress + dt * speedMul);
      const u = d.liftProgress;
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      d.handPos.lerpVectors(d.liftStartPos, dest, ease);
      d.handPos.y += Math.sin(u * Math.PI) * (d.grabbedFood ? 1.88 : 0.72);

      if (d.grabbedFood && !d.grabbedFood.removed) {
        d.grabbedFood.group.position.copy(d.handPos).add(new THREE.Vector3(0, -0.06, 0));
        if (d.grabbedFood.isCheese && d.spec.isPlayer && u < 0.68 && d.grabbedFood.grabOrigin) {
          table.setCheesePull(true, d.grabbedFood.grabOrigin, d.grabbedFood.group.position);
        }
      }
      if (u >= 1) {
        if (d.grabbedFood && d.grabbedFood.isCheese && d.spec.isPlayer) table.setCheesePull(false);
        if (d.grabbedFood) {
          completeFoodDelivery(d, d.grabbedFood);
          d.grabbedFood = null;
        }
        d.chopState = 'idle';
        d.pinch = 0;
      }
    } else if (d.chopState === 'tug') {
      const offsetZ = d.spec.isPlayer ? 0.30 : -0.30;
      const goal = new THREE.Vector3(tug.anchorPos.x, tug.anchorPos.y + 0.06, tug.anchorPos.z + offsetZ);
      d.handPos.lerp(goal, Math.min(1, 20 * dt));
      d.pinch = 1.0;
    } else if (d.chopState === 'recoil') {
      d.chopTimer -= dt;
      const recoilGoal = d.restPos.clone().add(new THREE.Vector3(0, 0.88, 0));
      d.handPos.lerp(recoilGoal, Math.min(1, 12 * dt));
      if (d.chopTimer <= 0) d.chopState = 'idle';
    } else {
      const idleGoal = d.restPos.clone();
      idleGoal.y += Math.sin(elapsed * 3.2 + d.spec.facing) * 0.06;
      d.handPos.lerp(idleGoal, Math.min(1, 9 * dt));
      d.pinch = 0.08;
    }

    // Orient Precision Chopsticks cleanly from elevated Paw Anchor -> Hand Tip (hides champion's chopsticks during Victory Spotlight!)
    const ch = d.visual.chopRoot;
    ch.visible = !(state.phase === 'finale' && d === state.winner);
    ch.position.copy(d.handPos);
    ch.lookAt(d.pawPos);
    const spread = 0.075 - d.pinch * 0.045;
    d.visual.stickL.position.x = -spread;
    d.visual.stickR.position.x = spread;
    d.visual.stickL.rotation.y = (1 - d.pinch) * 0.065;
    d.visual.stickR.rotation.y = -(1 - d.pinch) * 0.065;

    // Springy Bowl-Stack Jelly Squash & Stretch Bounce!
    if (d.bowlBounce > 0.005) {
      d.bowlBounce *= Math.exp(-11 * dt);
      const sq = Math.sin(d.bowlBounce * 20) * d.bowlBounce * 0.52;
      d.visual.bowlStack.scale.set(1 + sq * 0.52, 1 - sq, 1 + sq * 0.52);
    } else {
      d.visual.bowlStack.scale.set(1, 1, 1);
    }

    // Expressive Toy-Diner Reactions, Articulated Paw Grip, Dizzy Stars & Champion Stage!
    const v = d.visual;
    v.spicyGlow.visible = d.stunTimer > 0;
    v.dizzyRing.visible = d.dizzyTimer > 0;
    if (d.dizzyTimer > 0) v.dizzyRing.rotation.y += dt * 7.5;
    v.happyMouth.visible = d.happyTimer > 0 || (state.phase === 'finale' && d === state.winner);

    const activeChop = d.chopState !== 'idle';
    if (d.stunTimer > 0) {
      v.head.rotation.z = Math.sin(elapsed * 28) * 0.22;
      v.head.rotation.x = 0;
      v.spicyGlow.scale.setScalar(0.85 + Math.sin(elapsed * 22) * 0.24);
      v.pawL.rotation.z = -1.7 + Math.sin(elapsed * 22) * 0.35;
      v.pawR.rotation.z = 1.7 - Math.sin(elapsed * 22) * 0.35;
    } else if (d.dizzyTimer > 0) {
      v.head.rotation.z = Math.sin(elapsed * 10) * 0.26;
      v.head.rotation.x = -0.14;
      v.pawL.rotation.z = -0.9;
      v.pawR.rotation.z = 0.9;
    } else if (state.phase === 'finale' && d === state.winner) {
      v.root.position.lerp(new THREE.Vector3(0, 1.78, -1.25), Math.min(1, 4.2 * dt));
      v.root.rotation.y += (0 - v.root.rotation.y) * Math.min(1, 6 * dt);
      v.root.scale.lerp(new THREE.Vector3(1.38, 1.38, 1.38), Math.min(1, 4.5 * dt));
      v.rig.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.42;
      v.head.rotation.z = Math.sin(elapsed * 7.5) * 0.14;
      v.head.rotation.x = 0;
      v.pawL.rotation.z = -2.1 + Math.sin(elapsed * 14) * 0.45;
      v.pawR.rotation.z = 2.1 - Math.sin(elapsed * 14) * 0.45;
    } else if (state.phase === 'finale') {
      // Gently step non-winning diners slightly outward so Champion owns center stage cleanly!
      const sx = d.spec.seatPos[0] * 1.07;
      const sz = d.spec.seatPos[1] * 1.06;
      v.root.position.lerp(new THREE.Vector3(sx, 0, sz), Math.min(1, 3 * dt));
      v.rig.position.y = Math.sin(elapsed * 3.0 + d.spec.facing) * 0.04;
      v.head.rotation.z = 0;
      v.head.rotation.x = 0;
    } else if (d.happyTimer > 0) {
      v.rig.position.y = Math.sin((d.happyTimer / 0.58) * Math.PI) * 0.30;
      v.head.rotation.z = 0;
      v.head.rotation.x = Math.sin(elapsed * 26) * 0.16; // Happy chomp nod!
      v.pawL.rotation.z = -1.65;
      v.pawR.rotation.z = 1.65;
    } else {
      v.rig.position.y = Math.sin(elapsed * 3.0 + d.spec.facing) * 0.04;
      v.head.rotation.z = 0;
      v.head.rotation.x = activeChop ? 0.14 : 0;
      v.pawL.rotation.z = -0.55 + Math.sin(elapsed * 3.5 + d.spec.facing) * 0.12;
      // Right paw dynamically reaches upward to wield the chopsticks during grabs & tugs!
      v.pawR.rotation.z = activeChop ? 1.38 : 0.62 - Math.sin(elapsed * 3.5 + d.spec.facing) * 0.10;
      v.pawR.rotation.x = activeChop ? -0.65 : -0.18;
    }
  }
}

// ==================== RESPONSIVE CAMERA & 2D FEEDBACK OVERLAY ====================
let viewW = 390;
let viewH = 844;

function resize() {
  viewW = shell.clientWidth || window.innerWidth;
  viewH = shell.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setSize(viewW, viewH, false);
  const aspect = viewW / viewH;
  camera.aspect = aspect;
  // Keeps ALL 4 diners (including YUZU & MISO full silhouettes + outer lanterns) 100% uncropped on 390x844 & 360x640!
  const targetHalfTanX = 0.332;
  const vFovRad = 2 * Math.atan(targetHalfTanX / Math.max(0.42, aspect));
  camera.fov = Math.max(44, Math.min(70, THREE.MathUtils.radToDeg(vFovRad)));
  camera.updateProjectionMatrix();
  postFX.resize(Math.floor(viewW * dpr), Math.floor(viewH * dpr));

  fxCanvas.width = Math.floor(viewW * dpr);
  fxCanvas.height = Math.floor(viewH * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function projectToScreen(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: (v.x * 0.5 + 0.5) * viewW, y: (-v.y * 0.5 + 0.5) * viewH, z: v.z };
}

function drawOverlay2D(dt, elapsed) {
  fxCtx.clearRect(0, 0, viewW, viewH);

  // 0. Radial Golden Anime Speed-Lines Flash on Epic Plays (Tug Win, Frenzy, King Lobster!)
  if (state.speedLines > 0.01) {
    fxCtx.save();
    fxCtx.globalAlpha = Math.min(0.62, state.speedLines * 1.1);
    const cx = viewW * 0.5;
    const cy = viewH * 0.48;
    const maxR = Math.hypot(viewW, viewH) * 0.62;
    fxCtx.strokeStyle = '#ffe878';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + elapsed * 2.5;
      const r1 = maxR * (0.58 + (i % 3) * 0.06);
      fxCtx.lineWidth = i % 2 === 0 ? 3.5 : 1.8;
      fxCtx.beginPath();
      fxCtx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      fxCtx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // 0b. Crisp Immediate Touch / Tap Feedback Ripples!
  for (let i = tapRipples2D.length - 1; i >= 0; i--) {
    const tr = tapRipples2D[i];
    tr.life += dt;
    if (tr.life >= tr.maxLife) { tapRipples2D.splice(i, 1); continue; }
    const u = tr.life / tr.maxLife;
    fxCtx.save();
    fxCtx.globalAlpha = (1 - u) * 0.85;
    fxCtx.strokeStyle = tr.col;
    fxCtx.lineWidth = 3 * (1 - u * 0.5);
    fxCtx.beginPath();
    fxCtx.arc(tr.x, tr.y, 10 + u * 34, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // 1. Live Rival Score Tags + Cook Doneness Arcs + Soothe Cure Hint + Pepper Flick Arrow + Tug Clash Sparks!
  if (state.phase === 'playing') {
    const leader = getSortedDiners()[0];
    for (const d of diners) {
      if (d.spec.isPlayer) continue;
      if (tug.active && d.spec.seatPos[1] < -2) continue;
      const p = projectToScreen(d.spec.seatPos[0], 1.98, d.spec.seatPos[1]);
      const tag = `${d === leader && d.score > 0 ? '♛ ' : ''}${d.spec.name} ${d.score}`;
      fxCtx.save();
      fxCtx.font = '900 10.5px "Arial Rounded MT Bold", sans-serif';
      const tw = fxCtx.measureText(tag).width;
      const pw = tw + 14;
      const bx = Math.max(pw * 0.5 + 6, Math.min(viewW - pw * 0.5 - 6, p.x));
      const by = Math.max(66, p.y - 6);
      fxCtx.fillStyle = 'rgba(46, 18, 16, 0.86)';
      fxCtx.strokeStyle = d === leader && d.score > 0 ? '#ffe58a' : d.spec.hex;
      fxCtx.lineWidth = 1.6;
      fxCtx.beginPath();
      fxCtx.roundRect(bx - pw * 0.5, by - 9, pw, 18, 9);
      fxCtx.fill();
      fxCtx.stroke();
      fxCtx.fillStyle = '#fffaf0';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      fxCtx.fillText(tag, bx, by + 0.5);
      fxCtx.restore();
    }

    // Visual Cure Cue when player is spicy-stunned -> guides tap to Creamy Right Broth!
    if (player.stunTimer > 0) {
      const rp = projectToScreen(1.35, BROTH_Y + 0.25, POT_CENTER_Z);
      const pulse = 0.5 + Math.sin(elapsed * 12) * 0.5;
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(124, 240, 255, ${0.45 + pulse * 0.5})`;
      fxCtx.lineWidth = 3.2;
      fxCtx.beginPath();
      fxCtx.arc(rp.x, rp.y, 26 + pulse * 10, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.font = '900 11px "Arial Rounded MT Bold", sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.lineWidth = 3.5;
      fxCtx.strokeStyle = '#1b2c38';
      fxCtx.strokeText('TAP RIGHT TO COOL!', rp.x, rp.y - 34);
      fxCtx.fillStyle = '#7cf0ff';
      fxCtx.fillText('TAP RIGHT TO COOL!', rp.x, rp.y - 34);
      fxCtx.restore();
    }

    // Interactive Ghost Pepper Flick Aiming Arrow!
    if (pepperDrag.active && pepperDrag.food && !pepperDrag.food.removed) {
      const dx = pepperDrag.currX - pepperDrag.startX;
      const dy = pepperDrag.currY - pepperDrag.startY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const target = pickFlickTarget(pepperDrag.food, dx, dy);
        const p0 = projectToScreen(pepperDrag.food.x, BROTH_Y + 0.3, pepperDrag.food.z);
        const p1 = projectToScreen(target.spec.seatPos[0], 1.1, target.spec.seatPos[1]);
        fxCtx.save();
        fxCtx.strokeStyle = '#ff4d5a';
        fxCtx.lineWidth = 4;
        fxCtx.setLineDash([8, 6]);
        fxCtx.beginPath();
        fxCtx.moveTo(p0.x, p0.y);
        fxCtx.lineTo(p1.x, p1.y);
        fxCtx.stroke();
        fxCtx.setLineDash([]);
        fxCtx.fillStyle = '#ffe58a';
        fxCtx.font = '900 12px "Arial Rounded MT Bold", sans-serif';
        fxCtx.textAlign = 'center';
        fxCtx.strokeStyle = '#2e1210';
        fxCtx.lineWidth = 3.5;
        fxCtx.strokeText(`PRANK ${target.spec.name}!`, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5 - 12);
        fxCtx.fillText(`PRANK ${target.spec.name}!`, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5 - 12);
        fxCtx.restore();
      }
    }

    // Subtle Radial Cooking Arcs & Sparkling Gold Glints on Perfect Food!
    for (const f of foods) {
      if (f.removed || f.owner || f.isTrap || f.y > BROTH_Y + 0.5) continue;
      const fp = projectToScreen(f.x, BROTH_Y + 0.25, f.z);
      if (f.perfect || f.isJackpot) {
        const pulse = 0.65 + Math.sin(elapsed * 9 + f.bobPhase) * 0.35;
        fxCtx.save();
        fxCtx.translate(fp.x + 12, fp.y - 12);
        fxCtx.scale(pulse, pulse);
        fxCtx.fillStyle = '#ffe875';
        fxCtx.strokeStyle = '#2e1210';
        fxCtx.lineWidth = 1.8;
        fxCtx.beginPath();
        fxCtx.moveTo(0, -7); fxCtx.lineTo(2, -2); fxCtx.lineTo(7, 0); fxCtx.lineTo(2, 2);
        fxCtx.lineTo(0, 7); fxCtx.lineTo(-2, 2); fxCtx.lineTo(-7, 0); fxCtx.lineTo(-2, -2);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.stroke();
        fxCtx.restore();
      } else if (f.cook > 0.25) {
        const frac = Math.min(1, (f.cook - 0.25) / 0.40);
        fxCtx.save();
        fxCtx.beginPath();
        fxCtx.arc(fp.x, fp.y, 17, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
        fxCtx.strokeStyle = 'rgba(255, 229, 138, 0.72)';
        fxCtx.lineWidth = 2.6;
        fxCtx.stroke();
        fxCtx.restore();
      }
    }

    // Electric Gold Clash Sparks during Active Tug-of-War!
    if (tug.active) {
      const cp = projectToScreen(tug.anchorPos.x, tug.anchorPos.y + 0.1, tug.anchorPos.z);
      fxCtx.save();
      fxCtx.translate(cp.x, cp.y);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + elapsed * 16;
        const r1 = 10 + Math.sin(elapsed * 30 + k) * 4;
        const r2 = 28 + Math.cos(elapsed * 26 + k) * 7;
        fxCtx.strokeStyle = k % 2 === 0 ? '#ffe58a' : '#ff5263';
        fxCtx.lineWidth = 3.2;
        fxCtx.beginPath();
        fxCtx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        fxCtx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }
  }

  if (state.phase === 'playing' && !tug.active) {
    for (const d of diners) {
      if (d.spec.isPlayer || d.chopState !== 'telegraph' || !d.aimFood) continue;
      const p = projectToScreen(d.aimFood.x, BROTH_Y + 0.25, d.aimFood.z);
      const r = 20 + Math.sin(elapsed * 20) * 4;
      fxCtx.save();
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
      fxCtx.strokeStyle = d.spec.hex;
      fxCtx.lineWidth = 3.5;
      fxCtx.setLineDash([6, 4]);
      fxCtx.stroke();
      fxCtx.setLineDash([]);
      fxCtx.restore();
    }
  }

  // 2. Open-and-Play Animated Gloved Pointer Hand Tapping the Hero Sizzling A5 Wagyu!
  if (state.phase === 'ready' && foods.length > 0) {
    const heroFood = foods[0];
    const pt = projectToScreen(heroFood.x, BROTH_Y + 0.25, heroFood.z);
    const bob = Math.abs(Math.sin(elapsed * 4.5));

    fxCtx.save();
    fxCtx.beginPath();
    fxCtx.arc(pt.x, pt.y, 18 + (1 - bob) * 14, 0, Math.PI * 2);
    fxCtx.strokeStyle = `rgba(255, 229, 138, ${0.35 + bob * 0.55})`;
    fxCtx.lineWidth = 3;
    fxCtx.stroke();

    fxCtx.translate(pt.x + 20, pt.y + 18 - bob * 10);
    fxCtx.rotate(-0.42);
    fxCtx.fillStyle = '#fffdf8';
    fxCtx.strokeStyle = '#2e1210';
    fxCtx.lineWidth = 2.6;
    fxCtx.beginPath();
    fxCtx.roundRect(-12, -4, 24, 22, 9);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.beginPath();
    fxCtx.roundRect(-5, -22, 10, 22, 5);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#b8222a';
    fxCtx.beginPath();
    fxCtx.roundRect(-13, 15, 26, 9, 4);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.restore();

    const pillY = viewH - 34;
    const msg = 'TAP SIZZLING FOOD TO SNATCH!';
    fxCtx.save();
    fxCtx.font = '900 14px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const tw = fxCtx.measureText(msg).width;
    const pw = tw + 30;
    fxCtx.fillStyle = 'rgba(46, 18, 16, 0.94)';
    fxCtx.strokeStyle = '#f2c96b';
    fxCtx.lineWidth = 2.2;
    fxCtx.beginPath();
    fxCtx.roundRect(viewW * 0.5 - pw * 0.5, pillY - 16, pw, 32, 16);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#ffe58a';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillText(msg, viewW * 0.5, pillY + 0.5);
    fxCtx.restore();
  }

  // 3. Sleek Combo Pill on Bottom Walnut Strip
  if (state.phase === 'playing' && state.bannerTimer <= 0 && state.combo >= 3) {
    const pillY = viewH - 28;
    const txt = `HOT STREAK ×${state.combo}`;
    fxCtx.save();
    fxCtx.font = '900 15px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const tw = fxCtx.measureText(txt).width;
    const pw = tw + 28;
    fxCtx.fillStyle = 'rgba(46, 18, 16, 0.94)';
    fxCtx.strokeStyle = '#f2c96b';
    fxCtx.lineWidth = 2.2;
    fxCtx.beginPath();
    fxCtx.roundRect(viewW * 0.5 - pw * 0.5, pillY - 15, pw, 30, 15);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle = '#ffe58a';
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillText(txt, viewW * 0.5, pillY + 0.5);
    fxCtx.restore();
  }

  // 4. Crisp Stacked Non-Overlapping Floating Popups
  for (let i = popups2D.length - 1; i >= 0; i--) {
    const p = popups2D[i];
    p.life += dt;
    if (p.life >= p.maxLife) { popups2D.splice(i, 1); continue; }
    const u = p.life / p.maxLife;
    const alpha = u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28;
    const sc = u < 0.16 ? 0.55 + (u / 0.16) * 0.62 : 1.17 - u * 0.17;

    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, alpha);
    fxCtx.font = p.big ? '900 20px "Arial Rounded MT Bold", "Arial Black", sans-serif' : '900 15px "Arial Rounded MT Bold", "Arial Black", sans-serif';
    const halfW = fxCtx.measureText(p.text).width * 0.5 * sc + 14;
    const clampedX = Math.max(halfW, Math.min(viewW - halfW, p.x));
    fxCtx.translate(clampedX, p.y - u * 44);
    fxCtx.scale(sc, sc);
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.lineWidth = p.big ? 5 : 4;
    fxCtx.strokeStyle = '#2e1210';
    fxCtx.strokeText(p.text, 0, 0);
    fxCtx.fillStyle = p.color;
    fxCtx.fillText(p.text, 0, 0);
    fxCtx.restore();
  }

  // 5. Celebration Confetti
  for (let i = confetti2D.length - 1; i >= 0; i--) {
    const c = confetti2D[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.ang += c.spin * dt;
    if (c.y > viewH + 20) {
      if (state.phase === 'finale') { c.y = -16; c.x = Math.random() * viewW; }
      else { confetti2D.splice(i, 1); continue; }
    }
    fxCtx.save();
    fxCtx.translate(c.x, c.y);
    fxCtx.rotate(c.ang);
    fxCtx.fillStyle = c.col;
    fxCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
    fxCtx.restore();
  }
}

// ==================== MAIN 60FPS LOOP ====================
let lastTs = performance.now();
let elapsed = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const wallDt = Math.min(0.25, Math.max(0.001, (now - lastTs) / 1000));
  const rawDt = Math.min(0.05, wallDt);
  lastTs = now;
  elapsed += rawDt;

  if (state.phase === 'playing') {
    const extraClock = Math.max(0, wallDt - rawDt);
    if (extraClock > 0) state.timeLeft = Math.max(0, state.timeLeft - extraClock);
  }

  if (state.bannerTimer > 0) {
    state.bannerTimer -= rawDt;
    if (state.bannerTimer <= 0) bottomBannerEl.classList.add('hidden');
  }
  if (state.scorePopTimer > 0) state.scorePopTimer = Math.max(0, state.scorePopTimer - rawDt);
  if (state.tugKnotPop > 0) state.tugKnotPop = Math.max(0, state.tugKnotPop - rawDt);
  state.shake *= Math.exp(-11 * rawDt);
  state.hitFlash *= Math.exp(-9 * rawDt);
  state.speedLines *= Math.exp(-4.5 * rawDt);

  if (state.phase === 'finale') {
    state.finaleTimer += rawDt;
    if (state.finaleTimer >= 0.95 && resultPanelEl.classList.contains('hidden')) {
      resultPanelEl.classList.remove('hidden');
    }
  }

  if (state.hitStop > 0) {
    state.hitStop -= rawDt;
  } else {
    stepSimulation(rawDt, elapsed);
  }
  const ladleSwirl = (!tug.active && state.swirlTimer > 0) ? Math.min(1, state.swirlTimer) : 0;
  table.update(rawDt, elapsed, ladleSwirl, state.fever);

  const sx = state.shake > 0.01 ? (Math.random() - 0.5) * state.shake * 0.44 : 0;
  const sy = state.shake > 0.01 ? (Math.random() - 0.5) * state.shake * 0.34 : 0;
  const wantY = tug.active ? 11.1 : state.phase === 'finale' ? 12.0 : 13.3;
  const wantZ = tug.active ? 9.9 : state.phase === 'finale' ? 10.8 : 12.1;
  const wantLookZ = state.phase === 'finale' ? -0.95 : -0.35;
  camera.position.x += (sx - camera.position.x) * Math.min(1, 8 * rawDt);
  camera.position.y += (wantY + sy - camera.position.y) * Math.min(1, 5.0 * rawDt);
  camera.position.z += (wantZ - camera.position.z) * Math.min(1, 5.0 * rawDt);
  camera.lookAt(0, 0.45, wantLookZ);

  fx.fever += (((state.fever || state.frenzyTimer > 0) ? 1.0 : 0.0) - fx.fever) * Math.min(1, 5 * rawDt);
  fx.tug += ((tug.active ? 1.0 : 0.0) - fx.tug) * Math.min(1, 8 * rawDt);
  fx.hit = state.hitFlash;

  updateHUD(rawDt);
  postFX.render(scene, camera, fx);
  drawOverlay2D(rawDt, elapsed);
}

window.__HOTPOT_STATE__ = () => ({
  phase: state.phase,
  timeLeft: Number(state.timeLeft.toFixed(1)),
  playerScore: player.score,
  playerEaten: player.eaten,
  playerBowls: player.bowls,
  tugActive: tug.active,
  foodsInPot: foods.filter((f) => !f.removed).length,
  winner: state.winner ? state.winner.spec.name : null,
});

resetGame();
requestAnimationFrame(tick);
