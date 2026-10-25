import { startAutoPilotReturn } from "./autopilot.js";

// Distance thresholds
export const ASTEROID_WARNING_DISTANCE = 55;
export const ASTEROID_COUNTDOWN_DISTANCE = 45;
export const ASTEROID_AUTOPILOT_DISTANCE = 35;

// Collision system
export function checkAsteroidDanger(ctx, dt) {
  const {
    appRoot,
    asteroidStatus,
    asteroids,
    autoPilotState,
    collisionCountdown,
    collisionWarning,
    countdownOverlay,
    mode,
    orbitGroup,
    setAlert,
    warningDetails,
  } = ctx;

  if (mode !== "pilot" || autoPilotState.active) {
    collisionWarning.classList.add("hidden");
    appRoot.classList.remove("collision-risk");
    cancelCollisionCountdown(collisionCountdown, countdownOverlay);
    return;
  }

  let nearest = null;
  let nearestIndex = -1;
  let nearestDistance = Infinity;
  let safeClearance = Infinity;
  let warningClearance = Infinity;

  asteroids.forEach((asteroid, index) => {
    const distance = orbitGroup.position.distanceTo(asteroid.position);
    if (distance < nearestDistance) {
      nearest = asteroid;
      nearestIndex = index;
      nearestDistance = distance;
      safeClearance = distance - asteroid.userData.safeRadius;
      warningClearance = distance - asteroid.userData.warningRadius;
    }
  });

  asteroidStatus.approaching = nearestDistance < asteroidStatus.previousDistance - 0.08;
  asteroidStatus.previousDistance = nearestDistance;
  asteroidStatus.nearest = nearest;
  asteroidStatus.nearestIndex = nearestIndex;
  asteroidStatus.distance = nearestDistance;
  asteroidStatus.safeClearance = safeClearance;
  asteroidStatus.warningClearance = warningClearance;
  asteroidStatus.risk = nearestDistance <= ASTEROID_WARNING_DISTANCE
    ? (nearestDistance <= ASTEROID_COUNTDOWN_DISTANCE ? "DANGER" : "CAUTION")
    : "SAFE";

  const inWarning = asteroidStatus.risk !== "SAFE";
  collisionWarning.classList.toggle("hidden", !inWarning);
  appRoot.classList.toggle("collision-risk", inWarning);

  if (inWarning) {
    warningDetails.textContent = `Nearest asteroid: #${nearestIndex + 1} / Distance: ${nearestDistance.toFixed(1)} units`;
    setAlert("WARNING: COLLISION RISK DETECTED - CHANGE COURSE IMMEDIATELY", true);
  } else {
    setAlert();
  }

  // Autopilot zone
  if (nearestDistance <= ASTEROID_AUTOPILOT_DISTANCE) {
    cancelCollisionCountdown(collisionCountdown, countdownOverlay);
    startAutoPilotReturn(ctx, nearest);
    return;
  }

  // Countdown zone
  const shouldStartCountdown = nearestDistance <= ASTEROID_COUNTDOWN_DISTANCE;
  const shouldCancelCountdown = nearestDistance > ASTEROID_COUNTDOWN_DISTANCE + 4;

  if (shouldStartCountdown) {
    if (!collisionCountdown.active) startCollisionCountdown(collisionCountdown, countdownOverlay);
  } else if (shouldCancelCountdown) {
    cancelCollisionCountdown(collisionCountdown, countdownOverlay);
  }

  if (collisionCountdown.active) {
    collisionCountdown.remaining -= dt;
    countdownOverlay.textContent = String(Math.max(1, Math.ceil(collisionCountdown.remaining)));
    if (collisionCountdown.remaining <= 0) {
      cancelCollisionCountdown(collisionCountdown, countdownOverlay);
      startAutoPilotReturn(ctx, nearest);
    }
  }
}

export function startCollisionCountdown(collisionCountdown, countdownOverlay) {
  collisionCountdown.active = true;
  collisionCountdown.remaining = collisionCountdown.duration;
  countdownOverlay.textContent = String(collisionCountdown.duration);
  countdownOverlay.classList.remove("hidden");
}

export function cancelCollisionCountdown(collisionCountdown, countdownOverlay) {
  collisionCountdown.active = false;
  collisionCountdown.remaining = 0;
  if (countdownOverlay) countdownOverlay.classList.add("hidden");
}
