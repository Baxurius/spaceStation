
import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";


// DOM
const elInfo = document.getElementById("info");
const elInfoTitle = elInfo.querySelector(".title");
const elInfoBody = elInfo.querySelector(".body");
const elInfoMeta = elInfo.querySelector(".meta");
document.getElementById("btnClose").addEventListener("click", () => hideInfo());

const btnOrbit = document.getElementById("btnOrbit");
const btnFPV = document.getElementById("btnFPV");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnAuto = document.getElementById("btnAuto");
const chkBloom = document.getElementById("chkBloom");
const crosshair = document.getElementById("crosshair");

// Scene / Renderer
const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.getElementById("app").appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// Camera
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(28, 12, 28);

// Controls
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = 0.06;
orbit.minDistance = 10;
orbit.maxDistance = 120;
orbit.target.set(0, 0, 0);

const fpv = new PointerLockControls(camera, renderer.domElement);
let fpvEnabled = false;
const fpvState = { forward: false, back: false, left: false, right: false, up: false, down: false, speed: 16 };

function enableFPV(enabled) {
  fpvEnabled = enabled;

  btnOrbit.classList.toggle("primary", !enabled);
  btnFPV.classList.toggle("primary", enabled);

  if (enabled) {
    orbit.enabled = false;
    crosshair.classList.remove("hidden");
  } else {
    if (fpv.isLocked) fpv.unlock();
    orbit.enabled = true;
    crosshair.classList.add("hidden");
  }
}

// FPV lock/unlock
renderer.domElement.addEventListener("click", () => {
  if (!fpvEnabled) return;
  fpv.lock();
});
fpv.addEventListener("unlock", () => {});

// Keyboard for FPV
window.addEventListener("keydown", (e) => {
  if (!fpvEnabled) return;
  switch (e.code) {
    case "KeyW": fpvState.forward = true; break;
    case "KeyS": fpvState.back = true; break;
    case "KeyA": fpvState.left = true; break;
    case "KeyD": fpvState.right = true; break;
    case "Space": fpvState.up = true; break;
    case "ShiftLeft":
    case "ShiftRight": fpvState.down = true; break;
  }
});
window.addEventListener("keyup", (e) => {
  if (!fpvEnabled) return;
  switch (e.code) {
    case "KeyW": fpvState.forward = false; break;
    case "KeyS": fpvState.back = false; break;
    case "KeyA": fpvState.left = false; break;
    case "KeyD": fpvState.right = false; break;
    case "Space": fpvState.up = false; break;
    case "ShiftLeft":
    case "ShiftRight": fpvState.down = false; break;
  }
});

// UI events
btnOrbit.addEventListener("click", () => enableFPV(false));
btnFPV.addEventListener("click", () => enableFPV(true));

// Bloom
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.5, 0.85);
composer.addPass(bloomPass);
bloomPass.enabled = false;
chkBloom.checked = false;
chkBloom.addEventListener("change", () => {
  bloomPass.enabled = chkBloom.checked;
});

// Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.28);
scene.add(ambient);

// Direkciono svetlo = Sunce (jako, pod uglom)
const sun = new THREE.DirectionalLight(0xffffff, 3.2);
sun.position.set(80, 60, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 200;
sun.shadow.camera.left = -80;
sun.shadow.camera.right = 80;
sun.shadow.camera.top = 80;
sun.shadow.camera.bottom = -80;
scene.add(sun);

// Blago "fill" svetlo (bez senke) da se vide detalji sa tamnije strane
const rim = new THREE.DirectionalLight(0x9bb0ff, 0.35);
rim.position.set(-60, -10, -80);
scene.add(rim);

// Texture Loading
const texLoader = new THREE.TextureLoader();

function loadSRGB(url) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}
function loadLinear(url) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.NoColorSpace; 
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function loadPlanetSRGB(url) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1, 1);
  return t;
}
function loadPlanetLinear(url) {
  const t = texLoader.load(url);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1, 1);
  return t;
}

const textures = {
  metal: loadSRGB("/textures/metal_albedo.png"),
  metalN: loadLinear("/textures/metal_normal.png"),
  solar: loadSRGB("/textures/TCom_SolarCells_2K_albedo.tif"),
  solarN: loadLinear("/textures/solar_normal.png"),
  space: loadSRGB("/textures/space_bg.png"),
  earthN: loadPlanetLinear("/textures/earth_normal.png"),
  earthAtmos: loadPlanetSRGB("/textures/earth_atmos_2048.jpg"),
};

// Materials
const matMetal = new THREE.MeshStandardMaterial({
  map: textures.metal,
  normalMap: textures.metalN,
  roughness: 0.55,
  metalness: 0.85,
});
const matMetalDark = new THREE.MeshStandardMaterial({
  map: textures.metal,
  normalMap: textures.metalN,
  roughness: 0.68,
  metalness: 0.7,
  color: new THREE.Color(0.85, 0.88, 0.92),
});
const matSolar = new THREE.MeshStandardMaterial({
  map: textures.solar,
  normalMap: textures.solarN,
  roughness: 0.35,
  metalness: 0.2,
});
const matWindow = new THREE.MeshPhysicalMaterial({
  color: 0x0b1016,
  metalness: 0.0,
  roughness: 0.06,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  specularIntensity: 1.0,
  envMapIntensity: 1.4,
  transparent: false,
  transmission: 0.0,
  opacity: 1.0,
  side: THREE.DoubleSide,
});

// Background (Skydome + Earth)
function buildSpaceBackground() {
  const domeGeo = new THREE.SphereGeometry(900, 48, 32);
  const domeMat = new THREE.MeshBasicMaterial({ map: textures.space, side: THREE.BackSide });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  scene.add(dome);

  const earthGeo = new THREE.SphereGeometry(45, 64, 32);
  const earthMat = new THREE.MeshStandardMaterial({
    map: textures.earthAtmos,
    normalMap: textures.earthN,
    roughness: 0.85,
    metalness: 0.0
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.set(-260, -120, -540);
  earth.rotation.y = 0.6;
  earth.receiveShadow = false;
  scene.add(earth);

  const atmGeo = new THREE.SphereGeometry(46.5, 64, 32);
  const atmMat = new THREE.MeshBasicMaterial({ color: 0x6aa8ff, transparent: true, opacity: 0.08 });
  const atm = new THREE.Mesh(atmGeo, atmMat);
  atm.position.copy(earth.position);
  scene.add(atm);

  return { dome, earth, atm };
}
const bg = buildSpaceBackground();

// Station Modeling
const pickables = [];
const clock = new THREE.Clock();

function setInfo(mesh, title, body, meta) {
  mesh.userData.info = { title, body, meta };
  pickables.push(mesh);
}

function buildStation() {
  const stationGroup = new THREE.Group();
  stationGroup.name = "StationRoot";

  // Central hub
  const core = new THREE.Mesh(new THREE.CapsuleGeometry(3.1, 3.1, 8.2, 32), matMetal);
  core.rotation.z = Math.PI / 2;
  core.castShadow = true;
  core.receiveShadow = true;
  stationGroup.add(core);
  setInfo(core, "Centralni čvor", "Glavni spojni modul: distribucija energije, podataka i pristup svim segmentima.", "Status: nominalno");

  // Docking node
  const dock = new THREE.Mesh(new THREE.CapsuleGeometry(2.1, 2.1, 3.2, 24), matMetalDark);
  dock.position.set(5.7, 0, 0);
  dock.rotation.z = Math.PI / 2;
  dock.castShadow = true;
  dock.receiveShadow = true;
  stationGroup.add(dock);
  setInfo(dock, "Doking modul", "Pristajanje teretnih kapsula i servisnih brodova.", "Portovi: 2 (jedan slobodan)");

  // Airlock
  const airlock = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 1.6, 3.0, 20), matMetalDark);
  airlock.position.set(-6.0, -1.5, 0);
  airlock.rotation.z = Math.PI / 2;
  airlock.castShadow = true;
  airlock.receiveShadow = true;
  stationGroup.add(airlock);
  setInfo(airlock, "Airlock", "Izlaz za EVA i servisne operacije.", "EVA: spremno");

  // Laboratory module
  const lab = new THREE.Mesh(new THREE.CapsuleGeometry(2.4, 8.0, 8, 24), matMetal);
  lab.position.set(-9.5, 1.8, 0);
  lab.rotation.z = Math.PI / 2;
  lab.castShadow = true;
  lab.receiveShadow = true;
  stationGroup.add(lab);
  setInfo(lab, "Laboratorijski modul", "Eksperimenti u mikrogravitaciji: materijali, biologija i optika.", "Temperatura: 21°C");

  // Habitation module
  const hab = new THREE.Mesh(new THREE.CapsuleGeometry(3.0, 9.0, 8, 28), matMetalDark);
  hab.position.set(0, 5.0, 0);
  hab.castShadow = true;
  hab.receiveShadow = true;
  stationGroup.add(hab);
  setInfo(hab, "Stambeni modul", "Radne i spavaće kabine, kuhinjski segment, sanitarije.", "Posada: 4");

  // Windows
  function addRoundWindow(parent, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.32) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 22), matWindow);
  w.position.set(x, y, z);
  w.rotation.set(rx, ry, rz);
  parent.add(w);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.03, 10, 28), matMetalDark);
  frame.rotation.x = Math.PI / 2;
  w.add(frame);
  setInfo(w, "Prozor", "Mali port za vizuelni pregled.", "Stanje: OK");
  return w;
}

// HAB: 2
addRoundWindow(stationGroup, 0.0, 5.55, 3., Math.PI/2, 0, 0, 0.30);
addRoundWindow(stationGroup, 0.0, 5.55, -3., Math.PI/2, 0, 0, 0.30);

// LAB: 1
addRoundWindow(stationGroup, -15.9, 1.8, 0.0, 0, 0, Math.PI/2, 0.32);

// AIRLOCK: 1
addRoundWindow(stationGroup, -6.0, -1.3, 1.6, Math.PI/2, 0, 0, 0.18);

// Truss beam
const trussGroup = new THREE.Group();
trussGroup.position.set(0, -3.5, 0);
stationGroup.add(trussGroup);

const L = 22;
const H = 0.8;
const Z = 0.8;
const beamR = 0.08;

function beam(x1, y1, z1, x2, y2, z2) {
  const a = new THREE.Vector3(x1, y1, z1);
  const b = new THREE.Vector3(x2, y2, z2);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();

  const m = new THREE.Mesh(new THREE.CylinderGeometry(beamR, beamR, len, 10), matMetalDark);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  trussGroup.add(m);
  return m;
}

beam(-L/2, +H/2, +Z/2, +L/2, +H/2, +Z/2);
beam(-L/2, -H/2, +Z/2, +L/2, -H/2, +Z/2);
beam(-L/2, +H/2, -Z/2, +L/2, +H/2, -Z/2);
beam(-L/2, -H/2, -Z/2, +L/2, -H/2, -Z/2);

const steps = 10;
for (let i = 0; i <= steps; i++) {
  const x = -L/2 + (L/steps) * i;

  beam(x, +H/2, +Z/2, x, -H/2, +Z/2);
  beam(x, +H/2, -Z/2, x, -H/2, -Z/2);
  beam(x, +H/2, +Z/2, x, +H/2, -Z/2);
  beam(x, -H/2, +Z/2, x, -H/2, -Z/2);

  if (i < steps && i % 2 === 0) {
    const x2 = -L/2 + (L/steps) * (i + 1);
    beam(x, +H/2, +Z/2, x2, -H/2, -Z/2);
    beam(x, -H/2, +Z/2, x2, +H/2, -Z/2);
  }
}

function endBox(x) {
  const end = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 1, 1), 
    matMetalDark
  );

  end.position.set(x + (x > 0 ? -0.45 : 0.45), 0, 0);

  end.castShadow = true;
  end.receiveShadow = true;
  trussGroup.add(end);
}

endBox(-L / 2);
endBox( L / 2);


setInfo(trussGroup, "Nosač (truss)", "Rešetkasta konstrukcija za solarne panele i sisteme.", "Naprezanje: nisko");

// Solar panles
const TRUSS_Y = -3.5;
const DROP_LEN = 5.0;

function attachSolar(solar, x) {
  const mount = new THREE.Group();
  mount.position.set(x, TRUSS_Y, 0);

  const hanger = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.12, DROP_LEN, 12),
    matMetalDark
  );

  hanger.position.y = -DROP_LEN / 2;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.16, 14), matMetal);
  cap.position.y = 0.02;           
  cap.castShadow = true;
  cap.receiveShadow = true;
  mount.add(cap);
  hanger.castShadow = true;
  hanger.receiveShadow = true;
  mount.add(hanger);

  solar.root.position.set(0, -DROP_LEN, 0);
  mount.add(solar.root);

  stationGroup.add(mount);
}

const solarLeft = buildSolarArray({ side: -1 });
attachSolar(solarLeft, -10.5);

const solarRight = buildSolarArray({ side: 1 });
attachSolar(solarRight, 10.5);


  // Robot arm
  const robot = buildRobotArm();
  robot.root.position.set(6.7, 2.0, 0);
  robot.root.rotation.y = Math.PI * 0.3;
  stationGroup.add(robot.root);

  // Antenna
  const antenna = buildAntenna();
stationGroup.add(antenna);
setInfo(antenna, "Antena", "Komunikacija sa zemaljskim stanicama i relejima.", "Link: dobar");

stationGroup.updateMatrixWorld(true);
const coreBox = new THREE.Box3().setFromObject(core);
const yTop = coreBox.max.y;

// mast dno je y=0, pa antenu postavi na vrh kupole
// -0.08 malo "utisne" da izgleda spojeno (podesi 0.03–0.12)
antenna.position.set(0, yTop - 0.08, 0);

  // Radar
  const radar = buildRadarDish();
  radar.position.set(-10, 4, 0);
  stationGroup.add(radar);


  return { stationGroup, solarLeft, solarRight, robot, antenna, radar };
}

function buildSolarArray({ side }) {
  const root = new THREE.Group();
  root.name = side < 0 ? "SolarLeft" : "SolarRight";
  
  const hinge = new THREE.Group();
  hinge.position.set(0, 0, 0);
  root.add(hinge);

  const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 18), matMetal);
  joint.rotation.x = Math.PI / 2;
  joint.castShadow = true;
  hinge.add(joint)

  // Main panel bar
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 7.6), matMetalDark);
  bar.position.set(0, 0, side * 4.6);
  bar.castShadow = true;
  hinge.add(bar);

  // Two wings on ends
  const wingGeo = new THREE.BoxGeometry(0.25, 6.2, 3.1);
  const wing1Pivot = new THREE.Group();
  wing1Pivot.position.set(0, 0, side * 8.3);
  hinge.add(wing1Pivot);

  const wing1 = new THREE.Mesh(wingGeo, matSolar);
  wing1.position.set(0, 0, side * 1.6);
  wing1.castShadow = false;
  wing1.receiveShadow = true;
  wing1Pivot.add(wing1);

  const wing2Pivot = new THREE.Group();
  wing2Pivot.position.set(0, 0, side * 0.9);
  hinge.add(wing2Pivot);

  const wing2 = new THREE.Mesh(wingGeo, matSolar);
  wing2.position.set(0, 0, side * 1.6);
  wing2.castShadow = false;
  wing2.receiveShadow = true;
  wing2Pivot.add(wing2);

  const rad = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.5, 1.2), matMetalDark);
  rad.position.set(0.5 * side, 0.6, side * 6.8);
  rad.castShadow = false;
  hinge.add(rad);

  setInfo(wing1, "Solarni panel", "Generiše električnu energiju. Panel se orijentiše ka Suncu.", `Brzina rotacije: 0.35°/s`);
  setInfo(wing2, "Solarni panel", "Sekundarni panel. Nezavisna mikro-rotacija radi stabilizacije.", `Brzina rotacije: 0.25°/s`);

  return {
    root,
    hinge,
    wing1Pivot,
    wing2Pivot,
    speed: side < 0 ? 0.18 : 0.14,
    micro: side < 0 ? 0.25 : 0.19,
  };
}

function buildRobotArm() {
  const root = new THREE.Group();
  root.name = "RobotArm";

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 18), matMetalDark);
  base.castShadow = true;
  root.add(base);
  setInfo(base, "Robot ruka", "Servisni manipulator za pristajanje i održavanje.", "Režim: automatski");

  const joint1 = new THREE.Group();
  joint1.position.set(0, 0.2, 0);
  root.add(joint1);

  const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.1, 0.35), matMetal);
  seg1.position.set(0, 1.1, 0);
  seg1.castShadow = true;
  joint1.add(seg1);

  const joint2 = new THREE.Group();
  joint2.position.set(0, 2.2, 0);
  joint1.add(joint2);

  const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.8, 0.30), matMetal);
  seg2.position.set(0, 0.9, 0);
  seg2.castShadow = true;
  joint2.add(seg2);

  const eff = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.75), matMetalDark);
  eff.position.set(0, 1.85, 0);
  eff.castShadow = true;
  joint2.add(eff);

  return { root, joint1, joint2 };
}

function buildAntenna() {
  const g = new THREE.Group();

  const mastH = 11; // visina stuba (menjaj po želji)

  // MAST = "pipe"
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.10, mastH, 14),
    matMetalDark
  );
  mast.position.y = mastH / 2;   // dno stuba na y=0
  mast.castShadow = true;
  mast.receiveShadow = true;
  g.add(mast);

  // DISH
  const dish = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 0.45, 18),
    matMetalDark
  );
  dish.position.y = mastH + 0.25; // na vrh stuba
  dish.rotation.x = Math.PI;
  dish.castShadow = true;
  g.add(dish);

  g.name = "Antenna";
  return g;
}


function buildRadarDish() {
  const g = new THREE.Group();
  g.name = "RadarDish";

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 1.6, 12), matMetalDark);
  pole.position.y = 0.8;
  pole.castShadow = true;
  g.add(pole);

  const dishMat = matMetal.clone();
  dishMat.side = THREE.DoubleSide;

const dish = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
  dishMat
);
  dish.rotation.x = -Math.PI / 2;
  dish.position.y = 1.75;
  dish.castShadow = true;
  g.add(dish);

  g.userData.spin = true;

  setInfo(dish, "Radar dish", "Usmerena komunikacija / skeniranje.", "Status: online");

  return g;
}

const orbitGroup = new THREE.Group();
scene.add(orbitGroup);

const { stationGroup, solarLeft, solarRight, robot, antenna, radar } = buildStation();
orbitGroup.add(stationGroup);

stationGroup.position.set(0, 0, 0);

// Tour Points
const tourPoints = [
  { pos: new THREE.Vector3(28, 12, 28), target: new THREE.Vector3(0, 0, 0), label: "Opšti pogled" },
  { pos: new THREE.Vector3(14, 6, 26), target: new THREE.Vector3(0, 5, 0), label: "Stambeni modul" },
  { pos: new THREE.Vector3(-22, 6, 14), target: new THREE.Vector3(-9.5, 1.8, 0), label: "Laboratorija" },
  { pos: new THREE.Vector3(18, 2, 12), target: new THREE.Vector3(5.8, 0, 0), label: "Doking" },
  { pos: new THREE.Vector3(0, -10, 22), target: new THREE.Vector3(0, -3, 0), label: "Truss + paneli" },
];

let tourIndex = 0;
let tourAuto = false;
let tourTween = null;

function startTourTo(i) {
  tourIndex = (i + tourPoints.length) % tourPoints.length;
  const fromPos = camera.position.clone();
  const fromTarget = orbit.target.clone();
  const toPos = tourPoints[tourIndex].pos.clone();
  const toTarget = tourPoints[tourIndex].target.clone();

  enableFPV(false);
  orbit.enabled = true;

  tourTween = {
    t: 0,
    dur: 1.55,
    fromPos, fromTarget,
    toPos, toTarget,
  };
}

btnPrev.addEventListener("click", () => startTourTo(tourIndex - 1));
btnNext.addEventListener("click", () => startTourTo(tourIndex + 1));
btnAuto.addEventListener("click", () => { tourAuto = !tourAuto; btnAuto.classList.toggle("primary", tourAuto); });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function showInfo(obj) {
  let o = obj;
  while (o && !o.userData?.info) o = o.parent;

  const info = o?.userData?.info;
  if (!info) return;

  elInfoTitle.textContent = info.title || "Objekat";
  elInfoBody.textContent = info.body || "";
  elInfoMeta.textContent = info.meta || "";
  elInfo.classList.remove("hidden");
}
function hideInfo() { elInfo.classList.add("hidden"); }

window.addEventListener("pointerdown", (e) => {
  if (fpvEnabled && fpv.isLocked) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  if (hits.length) showInfo(hits[0].object);
});

// Animation functions
function animateStationRotation(dt) {
  stationGroup.rotation.y += dt * 0.05;
}

function animateOrbit(dt) {
  orbitGroup.rotation.y += dt * 0.02;
}

function animateSolar(dt, solar) {
  solar.hinge.rotation.y += dt * solar.speed;
  const t = clock.elapsedTime;
  solar.wing1Pivot.rotation.x = Math.sin(t * 0.8) * 0.08;
  solar.wing2Pivot.rotation.x = Math.cos(t * 0.9) * 0.06;
}

function animateRobot(dt) {
  const t = clock.elapsedTime;
  robot.joint1.rotation.z = Math.sin(t * 0.8) * 0.35;
  robot.joint2.rotation.x = Math.cos(t * 1.1) * 0.45;
}

function animateAntenna(dt) {
  antenna.rotation.y += dt * 0.06;
  antenna.rotation.x = Math.sin(clock.elapsedTime * 0.35) * 0.02; // bilo 0.7 i 0.08
}

function animateRadar(dt) {
  if (!radar?.userData?.spin) return;
  radar.rotation.y += dt * 0.8;
  radar.rotation.x = Math.sin(clock.elapsedTime * 0.6) * 0.08;
}


function animateTour(dt) {
  if (!tourTween) return;
  tourTween.t += dt;
  const a = Math.min(tourTween.t / tourTween.dur, 1);
  const s = a * a * (3 - 2 * a);
  camera.position.lerpVectors(tourTween.fromPos, tourTween.toPos, s);
  orbit.target.lerpVectors(tourTween.fromTarget, tourTween.toTarget, s);
  if (a >= 1) tourTween = null;
}

function animateFPV(dt) {
  if (!fpvEnabled || !fpv.isLocked) return;

  const v = new THREE.Vector3();
  const speed = fpvState.speed;

  if (fpvState.forward) v.z -= 1;
  if (fpvState.back) v.z += 1;
  if (fpvState.left) v.x -= 1;
  if (fpvState.right) v.x += 1;
  if (fpvState.up) v.y += 1;
  if (fpvState.down) v.y -= 1;

  if (v.lengthSq() > 0) v.normalize().multiplyScalar(speed * dt);

  fpv.moveRight(v.x);
  fpv.moveForward(v.z);
  camera.position.y += v.y;

  const minR = 6.5;   
  const maxR = 180.0; 
  const r = camera.position.length();
  if (r < minR) camera.position.multiplyScalar(minR / Math.max(r, 0.0001));
  if (r > maxR) camera.position.multiplyScalar(maxR / r);
}

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
});

// Render loop
let autoTimer = 0;

function tick() {
  requestAnimationFrame(tick);

  const dt = Math.min(clock.getDelta(), 0.033);

  animateOrbit(dt);
  animateStationRotation(dt);
  animateSolar(dt, solarLeft);
  animateSolar(dt, solarRight);
  animateRobot(dt);
  animateAntenna(dt);
  animateTour(dt);
  animateFPV(dt);
  animateRadar(dt);

  orbit.update();

  if (tourAuto && !tourTween) {
    autoTimer += dt;
    if (autoTimer > 4.2) {
      autoTimer = 0;
      startTourTo(tourIndex + 1);
    }
  } else {
    autoTimer = 0;
  }

  // Render
  composer.render();
}

tick();
