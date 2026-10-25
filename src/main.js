
import "./style.css";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { applyRoomEnvironment, createCamera, createFPVControls, createOrbitControls, createRenderer, createScene } from "./scene/scene.js";
import { buildLighting } from "./scene/lighting.js";
import { buildSpaceBackground, buildMoon, updateEarthDayNight, animateMoon } from "./scene/environment.js";
import { buildStation } from "./station/station.js";
import { startTourReturnHome, updateSafetyAutopilot as updateSafetyAutopilotSystem } from "./systems/autopilot.js";
import { updateFuelSystem as updateFuelSystemSystem } from "./systems/fuelSystem.js";
import { updateHUD as updateHUDSystem } from "./systems/hud.js";
import { buildAsteroids, buildMissionHighlight, stopMission, toggleMission, updateMissionHighlight, updateMissionSystem } from "./systems/missionSystem.js";
import { updatePilotMovement as updatePilotMovementSystem, updateThrusters as updateThrustersSystem } from "./systems/pilotMode.js";
import { cancelCollisionCountdown as cancelCollisionCountdownSystem, checkAsteroidDanger as checkAsteroidDangerSystem } from "./systems/warningSystem.js";
import { buildTextureSet } from "./utils/helpers.js";
import {
  appRoot,
  btnAuto,
  btnClose,
  btnFPV,
  btnMissionToggle,
  btnNext,
  btnOrbit,
  btnPilotMode,
  btnPrev,
  btnTourMode,
  chkBloom,
  collisionWarning,
  countdownOverlay,
  crosshair,
  elAlert,
  elInfo,
  elInfoBody,
  elInfoMeta,
  elInfoTitle,
  fuelWarning,
  hudAutopilot,
  hudCollisionRisk,
  hudFuel,
  hudMission,
  hudNearestAsteroid,
  hudSpeed,
  missionBanner,
  missionHudRows,
  pilotHint,
  pilotHud,
  warningDetails,
} from "./ui/ui.js";
import { hideInfoPanel, showInfoPanel } from "./ui/infoPanel.js";

btnClose.addEventListener("click", () => hideInfo());

// Scene setup
const scene = createScene();
const renderer = createRenderer(appRoot);
applyRoomEnvironment(scene, renderer);

// Camera
const camera = createCamera();

// Controls
const orbit = createOrbitControls(camera, renderer.domElement);
const fpv = createFPVControls(camera, renderer.domElement);
let fpvEnabled = false;
const fpvState = { forward: false, back: false, left: false, right: false, up: false, down: false, speed: 16 };
let mode = "tour";

// Pilot state
const pilotState = {
  forward: false,
  back: false,
  turnLeft: false,
  turnRight: false,
  strafeLeft: false,
  strafeRight: false,
  up: false,
  down: false,
  manualEnabled: true,
  acceleration: 116,
  maxSpeed: 134,
  damping: 0.965,
  turnSpeed: 1.1,
  velocity: new THREE.Vector3(),
  fuel: 100,
  thrustersDisabled: false,
};

// Autopilot state
const autoPilotState = {
  active: false,
  t: 0,
  duration: 1,
  fromPosition: new THREE.Vector3(),
  fromQuaternion: new THREE.Quaternion(),
  targetPosition: new THREE.Vector3(),
  avoidAsteroid: null,
};

let stationHomePosition = new THREE.Vector3();
let stationHomeQuaternion = new THREE.Quaternion();
let thrusterSystem = null;

// Asteroid warning state
const asteroidStatus = {
  nearest: null,
  nearestIndex: -1,
  distance: Infinity,
  safeClearance: Infinity,
  warningClearance: Infinity,
  risk: "SAFE",
  approaching: false,
  previousDistance: Infinity,
};

// Collision countdown
const collisionCountdown = {
  active: false,
  remaining: 0,
  duration: 5,
};

// Mission state
const missionState = {
  active: false,
  targetIndex: -1,
  completed: false,
  bannerTimer: 0,
  nextTimer: 0,
  highlight: null,
};

// System context
function getSystemContext() {
  return {
    appRoot,
    asteroidStatus,
    asteroids,
    autoPilotState,
    btnMissionToggle,
    camera,
    clock,
    collisionCountdown,
    collisionWarning,
    countdownOverlay,
    fuelWarning,
    hudAutopilot,
    hudCollisionRisk,
    hudFuel,
    hudMission,
    hudNearestAsteroid,
    hudSpeed,
    missionBanner,
    missionHudRows,
    missionState,
    mode,
    orbitGroup,
    pilotState,
    resetPilotInput,
    setAlert,
    stationGroup,
    stationHomeQuaternion,
    stationHomePosition,
    syncCameraWithStation,
    thrusterSystem,
    warningDetails,
  };
}

// FPV mode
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

// FPV lock
renderer.domElement.addEventListener("click", () => {
  if (!fpvEnabled) return;
  fpv.lock();
});
fpv.addEventListener("unlock", () => {});

// Pilot input
function setPilotKey(code, pressed) {
  switch (code) {
    case "KeyW": pilotState.forward = pressed; return true;
    case "KeyS": pilotState.back = pressed; return true;
    case "KeyA": pilotState.turnLeft = pressed; return true;
    case "KeyD": pilotState.turnRight = pressed; return true;
    case "KeyQ": pilotState.strafeLeft = pressed; return true;
    case "KeyE": pilotState.strafeRight = pressed; return true;
    case "Space": pilotState.up = pressed; return true;
    case "ShiftLeft":
    case "ShiftRight": pilotState.down = pressed; return true;
    default: return false;
  }
}

function resetPilotInput() {
  pilotState.forward = false;
  pilotState.back = false;
  pilotState.turnLeft = false;
  pilotState.turnRight = false;
  pilotState.strafeLeft = false;
  pilotState.strafeRight = false;
  pilotState.up = false;
  pilotState.down = false;
}

// Keyboard input
window.addEventListener("keydown", (e) => {
  if (mode === "pilot" && setPilotKey(e.code, true)) {
    e.preventDefault();
    return;
  }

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
  if (mode === "pilot" && setPilotKey(e.code, false)) {
    e.preventDefault();
    return;
  }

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
btnTourMode.addEventListener("click", () => enableTourMode());
btnPilotMode.addEventListener("click", () => enablePilotMode());
btnMissionToggle.addEventListener("click", () => toggleMission(getSystemContext()));
btnOrbit.addEventListener("click", () => {
  if (mode !== "tour") enableTourMode();
  enableFPV(false);
});
btnFPV.addEventListener("click", () => {
  if (mode !== "tour") enableTourMode();
  enableFPV(true);
});

// Bloom
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.65, 0.38, 0.72);
composer.addPass(bloomPass);
bloomPass.enabled = false;
chkBloom.checked = false;
chkBloom.addEventListener("change", () => {
  bloomPass.enabled = chkBloom.checked;
});

// Lighting
const { sun } = buildLighting(scene);

// Textures
const textures = buildTextureSet();

// Materials
const matMetal = new THREE.MeshStandardMaterial({
  map: textures.metal,
  normalMap: textures.metalN,
  roughness: 0.55,
  metalness: 0.85,
  envMapIntensity: 1.15,
});
const matMetalDark = new THREE.MeshStandardMaterial({
  map: textures.metal,
  normalMap: textures.metalN,
  roughness: 0.68,
  metalness: 0.7,
  color: new THREE.Color(0.85, 0.88, 0.92),
  envMapIntensity: 0.95,
});
const matSolar = new THREE.MeshStandardMaterial({
  map: textures.solar,
  normalMap: textures.solarN,
  roughness: 0.35,
  metalness: 0.2,
  envMapIntensity: 0.55,
});
const matWindow = new THREE.MeshPhysicalMaterial({
  color: 0x0b1016,
  emissive: 0x1b6cff,
  emissiveIntensity: 0.18,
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

// Background
const bg = buildSpaceBackground(scene, textures, sun);
const moonSystem = buildMoon(scene, bg.earth, textures);

// Station setup
const pickables = [];
const cameraColliders = [];
const clock = new THREE.Clock();

// Info picking
function setInfo(mesh, title, body, meta) {
  mesh.userData.info = { title, body, meta };
  pickables.push(mesh);
}

const orbitGroup = new THREE.Group();
scene.add(orbitGroup);

// Station root
const { stationGroup, solarLeft, solarRight, robot, antenna, radar, thrusters } = buildStation({
  matMetal,
  matMetalDark,
  matSolar,
  matWindow,
  setInfo,
});
thrusterSystem = thrusters;
orbitGroup.add(stationGroup);

stationGroup.position.set(0, 0, 0);
stationGroup.traverse((obj) => {
  if (obj.isMesh && !obj.userData.noCameraCollision) cameraColliders.push(obj);
});
stationHomePosition.copy(orbitGroup.position);
stationHomeQuaternion.copy(orbitGroup.quaternion);

// Asteroids and mission marker
const asteroids = buildAsteroids(scene, textures);
missionState.highlight = buildMissionHighlight(scene);

// Alert UI
function setAlert(message = "", danger = false) {
  if (!message) {
    elAlert.classList.add("hidden");
    elAlert.classList.remove("danger");
    elAlert.textContent = "";
    return;
  }

  elAlert.textContent = message;
  elAlert.classList.toggle("danger", danger);
  elAlert.classList.remove("hidden");
}

// Camera follow
function syncCameraWithStation(delta = null) {
  const stationPosition = orbitGroup.position;
  if (delta) camera.position.add(delta);
  orbit.target.copy(stationPosition);
}

// Tour mode
function enableTourMode() {
  mode = "tour";
  pilotHud.classList.add("hidden");
  collisionWarning.classList.add("hidden");
  countdownOverlay.classList.add("hidden");
  missionBanner.classList.add("hidden");
  btnMissionToggle.classList.add("hidden");
  fuelWarning.classList.add("hidden");
  appRoot.classList.remove("collision-risk");
  stopMission(getSystemContext());
  cancelCollisionCountdown();
  pilotState.manualEnabled = true;
  resetPilotInput();
  pilotState.velocity.set(0, 0, 0);
  autoPilotState.active = false;
  enableFPV(false);
  orbit.enabled = true;
  btnTourMode.classList.add("primary");
  btnPilotMode.classList.remove("primary");
  pilotHint.classList.add("hidden");
  setAlert();
  syncCameraWithStation();
  startTourReturnHome(getSystemContext());
}

// Pilot mode
function enablePilotMode() {
  mode = "pilot";
  pilotHud.classList.remove("hidden");
  btnMissionToggle.classList.remove("hidden");
  asteroidStatus.previousDistance = Infinity;
  tourAuto = false;
  tourTween = null;
  pilotState.manualEnabled = true;
  autoPilotState.active = false;
  enableFPV(false);
  orbit.enabled = true;
  btnAuto.classList.remove("primary");
  btnTourMode.classList.remove("primary");
  btnPilotMode.classList.add("primary");
  pilotHint.classList.remove("hidden");
  setAlert();
  syncCameraWithStation();
}

// Tour points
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
  if (mode !== "tour") enableTourMode();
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
btnAuto.addEventListener("click", () => {
  if (mode !== "tour") enableTourMode();
  tourAuto = !tourAuto;
  btnAuto.classList.toggle("primary", tourAuto);
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function showInfo(obj) {
  showInfoPanel(obj, { elInfo, elInfoTitle, elInfoBody, elInfoMeta });
}
function hideInfo() {
  hideInfoPanel(elInfo);
}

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
  if (mode === "pilot") return;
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
  antenna.rotation.x = Math.sin(clock.elapsedTime * 0.35) * 0.02;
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

function keepCameraOutsideStation() {
  const margin = 1.15;
  const box = new THREE.Box3();

  for (const mesh of cameraColliders) {
    box.setFromObject(mesh).expandByScalar(margin);
    if (!box.containsPoint(camera.position)) continue;

    const exits = [
      { distance: Math.abs(camera.position.x - box.min.x), axis: "x", value: box.min.x - 0.01 },
      { distance: Math.abs(box.max.x - camera.position.x), axis: "x", value: box.max.x + 0.01 },
      { distance: Math.abs(camera.position.y - box.min.y), axis: "y", value: box.min.y - 0.01 },
      { distance: Math.abs(box.max.y - camera.position.y), axis: "y", value: box.max.y + 0.01 },
      { distance: Math.abs(camera.position.z - box.min.z), axis: "z", value: box.min.z - 0.01 },
      { distance: Math.abs(box.max.z - camera.position.z), axis: "z", value: box.max.z + 0.01 },
    ];

    exits.sort((a, b) => a.distance - b.distance);
    camera.position[exits[0].axis] = exits[0].value;
  }
}

function animateAsteroids(dt) {
  for (const asteroid of asteroids) {
    const spin = asteroid.userData.spin;
    asteroid.rotation.x += spin.x * dt;
    asteroid.rotation.y += spin.y * dt;
    asteroid.rotation.z += spin.z * dt;
  }

  updateMissionHighlight(getSystemContext(), dt);
}

function cancelCollisionCountdown() {
  cancelCollisionCountdownSystem(collisionCountdown, countdownOverlay);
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

  if (mode === "tour") animateOrbit(dt);
  animateStationRotation(dt);
  animateSolar(dt, solarLeft);
  animateSolar(dt, solarRight);
  animateRobot(dt);
  animateAntenna(dt);
  animateTour(dt);
  animateFPV(dt);
  animateRadar(dt);
  updateEarthDayNight(bg, sun, dt);
  animateMoon(moonSystem, dt);
  animateAsteroids(dt);
  const systemContext = getSystemContext();
  updateFuelSystemSystem(systemContext, dt);
  updatePilotMovementSystem(systemContext, dt);
  updateSafetyAutopilotSystem(systemContext, dt);
  checkAsteroidDangerSystem(systemContext, dt);
  updateMissionSystem(systemContext, dt);
  updateThrustersSystem(systemContext);
  updateHUDSystem(systemContext);

  orbit.update();
  keepCameraOutsideStation();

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
