import * as THREE from "three";
import { smoothstep01 } from "../utils/math.js";

// Autopilot start
export function startAutoPilotReturn(ctx, asteroid = ctx.asteroidStatus.nearest) {
  const { autoPilotState, missionBanner, orbitGroup, pilotState, resetPilotInput, setAlert } = ctx;
  if (autoPilotState.active || !asteroid) return;

  autoPilotState.active = true;
  autoPilotState.t = 0;
  autoPilotState.avoidAsteroid = asteroid;
  autoPilotState.fromPosition.copy(orbitGroup.position);
  autoPilotState.fromQuaternion.copy(orbitGroup.quaternion);

  const away = new THREE.Vector3().subVectors(orbitGroup.position, asteroid.position);
  if (away.lengthSq() < 0.0001) away.set(1, 0, 0);
  away.normalize();
  autoPilotState.targetPosition.copy(asteroid.position).addScaledVector(away, asteroid.userData.warningRadius + 46);
  autoPilotState.duration = THREE.MathUtils.clamp(autoPilotState.fromPosition.distanceTo(autoPilotState.targetPosition) / 24, 2.2, 5.2);

  pilotState.manualEnabled = false;
  resetPilotInput();
  pilotState.velocity.set(0, 0, 0);
  setAlert("AUTO-PILOT ACTIVATED - AVOIDING COLLISION", true);
  missionBanner.innerHTML = "<strong>AUTO-PILOT ACTIVATED</strong><br>AVOIDING COLLISION";
  missionBanner.classList.remove("hidden");
}

// Tour return
export function startTourReturnHome(ctx) {
  const { autoPilotState, missionBanner, orbitGroup, pilotState, resetPilotInput, setAlert, stationHomePosition } = ctx;
  const distanceHome = orbitGroup.position.distanceTo(stationHomePosition);
  if (distanceHome < 0.5 && Math.abs(orbitGroup.quaternion.dot(ctx.stationHomeQuaternion)) > 0.999) return false;

  autoPilotState.active = true;
  autoPilotState.t = 0;
  autoPilotState.avoidAsteroid = null;
  autoPilotState.fromPosition.copy(orbitGroup.position);
  autoPilotState.fromQuaternion.copy(orbitGroup.quaternion);
  autoPilotState.targetPosition.copy(stationHomePosition);
  autoPilotState.duration = THREE.MathUtils.clamp(distanceHome / 26, 1.8, 5.0);

  pilotState.manualEnabled = false;
  resetPilotInput();
  pilotState.velocity.set(0, 0, 0);
  setAlert("AUTO-PILOT: RETURNING STATION TO TOUR POSITION", false);
  missionBanner.innerHTML = "<strong>AUTO-PILOT</strong><br>RETURNING TO TOUR POSITION";
  missionBanner.classList.remove("hidden");
  return true;
}

// Autopilot update
export function updateSafetyAutopilot(ctx, dt) {
  const { autoPilotState, missionBanner, orbitGroup, pilotState, setAlert, stationHomeQuaternion, syncCameraWithStation } = ctx;
  if (!autoPilotState.active) return;

  autoPilotState.t += dt;
  const s = smoothstep01(autoPilotState.t / autoPilotState.duration);
  const previousPosition = orbitGroup.position.clone();

  orbitGroup.position.lerpVectors(autoPilotState.fromPosition, autoPilotState.targetPosition, s);
  orbitGroup.quaternion.slerpQuaternions(autoPilotState.fromQuaternion, stationHomeQuaternion, s);
  syncCameraWithStation(orbitGroup.position.clone().sub(previousPosition));

  if (autoPilotState.t >= autoPilotState.duration) {
    pilotState.velocity.set(0, 0, 0);
    autoPilotState.active = false;
    autoPilotState.avoidAsteroid = null;
    pilotState.manualEnabled = true;
    setAlert();
    missionBanner.classList.add("hidden");
  }
}
