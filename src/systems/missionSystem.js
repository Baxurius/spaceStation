import * as THREE from "three";
import { setMissionHudVisible } from "./hud.js";
import { ASTEROID_WARNING_DISTANCE } from "./warningSystem.js";

// Mission distance
const MISSION_COMPLETE_DISTANCE = 60;

// Asteroid models
export function buildAsteroids(scene, textures) {
  const asteroidMat = new THREE.MeshStandardMaterial({
    map: textures.asteroid,
    color: 0x7a7068,
    roughness: 0.92,
    metalness: 0.05,
    envMapIntensity: 0.2,
  });

  const configs = [
    { position: [128, 24, -86], scale: [6.8, 5.0, 6.1], spin: [0.18, 0.11, 0.07] },
    { position: [-132, -28, -104], scale: [5.2, 6.7, 4.6], spin: [0.09, 0.17, 0.12] },
    { position: [78, 48, 138], scale: [4.8, 4.0, 6.2], spin: [0.14, 0.08, 0.19] },
    { position: [-158, 36, 78], scale: [8.0, 5.5, 6.8], spin: [0.07, 0.12, 0.10] },
    { position: [24, -62, -152], scale: [4.5, 5.8, 5.0], spin: [0.20, 0.10, 0.08] },
    { position: [174, -22, 62], scale: [6.0, 4.8, 7.4], spin: [0.11, 0.15, 0.06] },
  ];

  return configs.map((cfg, index) => {
    const geo = new THREE.SphereGeometry(1, 36, 24);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const broadShape = 0.12 * Math.sin((index + 1) * x * 1.7 + y * 1.1);
      const surfaceDetail = 0.05 * Math.cos(z * 4.2 + x * 1.5 + index);
      const roughness = THREE.MathUtils.clamp(1 + broadShape + surfaceDetail, 0.82, 1.18);
      pos.setXYZ(i, x * roughness, y * roughness, z * roughness);
    }
    geo.computeVertexNormals();
    geo.normalizeNormals();

    const asteroid = new THREE.Mesh(geo, asteroidMat.clone());
    asteroid.position.set(...cfg.position);
    asteroid.scale.set(...cfg.scale);
    asteroid.rotation.set(index * 0.7, index * 0.4, index * 0.25);
    asteroid.castShadow = true;
    asteroid.receiveShadow = true;
    asteroid.userData.spin = new THREE.Vector3(...cfg.spin);
    asteroid.userData.safeRadius = Math.max(...cfg.scale) + 42;
    asteroid.userData.warningRadius = asteroid.userData.safeRadius + 30;
    scene.add(asteroid);
    return asteroid;
  });
}

// Mission highlight
export function buildMissionHighlight(scene) {
  const root = new THREE.Group();
  root.visible = false;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.035, 10, 96),
    new THREE.MeshBasicMaterial({
      color: 0x63d6ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(ring);

  const light = new THREE.PointLight(0x61c8ff, 2.2, 85);
  root.add(light);

  scene.add(root);
  return { root, ring, light };
}

// Start mission
export function startMission(ctx) {
  const { btnMissionToggle, missionHudRows, missionState, mode } = ctx;
  if (mode !== "pilot") return;

  missionState.active = true;
  missionState.completed = false;
  missionState.bannerTimer = 0;
  missionState.nextTimer = 0;
  btnMissionToggle.textContent = "Stop Mission";
  btnMissionToggle.classList.add("primary");
  setMissionHudVisible(missionHudRows, true);
  selectMissionTarget(ctx);
}

// Stop mission
export function stopMission(ctx) {
  const { btnMissionToggle, hudMission, missionBanner, missionHudRows, missionState } = ctx;

  missionState.active = false;
  missionState.targetIndex = -1;
  missionState.completed = false;
  missionState.bannerTimer = 0;
  missionState.nextTimer = 0;
  btnMissionToggle.textContent = "Start Mission";
  btnMissionToggle.classList.remove("primary");
  setMissionHudVisible(missionHudRows, false);
  hudMission.textContent = "--";
  missionBanner.classList.add("hidden");
  if (missionState.highlight) missionState.highlight.root.visible = false;
}

// Toggle mission
export function toggleMission(ctx) {
  if (ctx.missionState.active) {
    stopMission(ctx);
  } else {
    startMission(ctx);
  }
}

// Target selection
export function selectMissionTarget(ctx) {
  const { asteroids, missionState } = ctx;
  if (!missionState.active || !asteroids.length) return;

  let next = Math.floor(Math.random() * asteroids.length);
  if (asteroids.length > 1 && next === missionState.targetIndex) next = (next + 1) % asteroids.length;
  missionState.targetIndex = next;
  missionState.completed = false;
  missionState.nextTimer = 0;
  updateMissionHighlight(ctx, 0);
}

// Target marker
export function updateMissionHighlight(ctx, dt) {
  const { asteroids, camera, clock, missionState, mode } = ctx;
  const highlight = missionState.highlight;
  if (!highlight) return;

  const target = asteroids[missionState.targetIndex];
  const shouldShow = mode === "pilot" && missionState.active && target && !missionState.completed;
  highlight.root.visible = shouldShow;
  if (!shouldShow) return;

  const radius = Math.max(...target.scale.toArray()) * 1.55;
  highlight.root.position.copy(target.position);
  highlight.ring.scale.setScalar(radius);
  highlight.ring.lookAt(camera.position);
  highlight.ring.rotation.z += clock.elapsedTime * 0.35 + dt;
  highlight.light.intensity = 1.8 + Math.sin(clock.elapsedTime * 3.2) * 0.45;
}

// Mission update
export function updateMissionSystem(ctx, dt) {
  const { asteroidStatus, asteroids, missionBanner, missionState, mode, orbitGroup, stationHomePosition } = ctx;
  if (mode !== "pilot" || !missionState.active || missionState.targetIndex < 0) return;

  if (missionState.bannerTimer > 0) {
    missionState.bannerTimer -= dt;
    if (missionState.bannerTimer <= 0) missionBanner.classList.add("hidden");
  }

  if (missionState.completed) {
    missionState.nextTimer -= dt;
    if (missionState.nextTimer <= 0) selectMissionTarget(ctx);
    return;
  }

  const target = asteroids[missionState.targetIndex];
  const distance = orbitGroup.position.distanceTo(target.position);
  const distanceFromHome = orbitGroup.position.distanceTo(stationHomePosition);
  const hasLeftStartArea = distanceFromHome > 25;
  const collisionRisk = (asteroidStatus.risk !== "SAFE" && asteroidStatus.nearest === target) || distance <= ASTEROID_WARNING_DISTANCE;

  if (hasLeftStartArea && !collisionRisk && distance <= MISSION_COMPLETE_DISTANCE) {
    missionState.completed = true;
    missionState.bannerTimer = 3.5;
    missionState.nextTimer = 5.5;
    missionBanner.innerHTML = "<strong>MISSION COMPLETE</strong><br>Target asteroid inspected";
    missionBanner.classList.remove("hidden");
    if (missionState.highlight) missionState.highlight.root.visible = false;
  }
}
