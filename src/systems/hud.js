// HUD visibility
export function setMissionHudVisible(missionHudRows, visible) {
  missionHudRows.forEach((row) => row.classList.toggle("hidden", !visible));
}

// Pilot HUD
export function updateHUD(ctx) {
  const {
    asteroidStatus,
    asteroids,
    autoPilotState,
    hudAutopilot,
    hudCollisionRisk,
    hudFuel,
    hudMission,
    hudNearestAsteroid,
    hudSpeed,
    missionHudRows,
    missionState,
    mode,
    orbitGroup,
    pilotState,
  } = ctx;

  if (mode !== "pilot") return;
  hudSpeed.textContent = `${pilotState.velocity.length().toFixed(1)} u/s`;
  hudFuel.textContent = `${Math.round(pilotState.fuel)}%`;
  hudNearestAsteroid.textContent = asteroidStatus.nearest ? `#${asteroidStatus.nearestIndex + 1} (${asteroidStatus.distance.toFixed(1)} u)` : "--";
  hudCollisionRisk.textContent = asteroidStatus.risk;
  hudCollisionRisk.className = asteroidStatus.risk === "DANGER" ? "risk-danger" : asteroidStatus.risk === "CAUTION" ? "risk-caution" : "risk-safe";
  hudAutopilot.textContent = autoPilotState.active ? "AVOIDING COLLISION" : "OFF";

  setMissionHudVisible(missionHudRows, missionState.active);
  if (missionState.active && missionState.targetIndex >= 0) {
    const target = asteroids[missionState.targetIndex];
    const distance = orbitGroup.position.distanceTo(target.position);
    hudMission.textContent = `Inspect asteroid #${missionState.targetIndex + 1} / ${distance.toFixed(1)} u`;
  } else {
    hudMission.textContent = "--";
  }
}