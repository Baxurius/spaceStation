import { getRequestedThrusters } from "./pilotMode.js";

// Fuel system
export function updateFuelSystem(ctx, dt) {
  const { autoPilotState, fuelWarning, mode, pilotState } = ctx;
  if (mode !== "pilot") return;

  const requestedThrusters = getRequestedThrusters(pilotState);
  const usingThrusters = pilotState.manualEnabled
    && !autoPilotState.active
    && !pilotState.thrustersDisabled
    && Object.values(requestedThrusters).some(Boolean);

  if (usingThrusters) {
    const activeCount = Object.values(requestedThrusters).filter(Boolean).length;
    pilotState.fuel = Math.max(0, pilotState.fuel - dt * (1.25 + activeCount * 0.45));
  } else {
    pilotState.fuel = Math.min(100, pilotState.fuel + dt * 0.55);
  }

  if (pilotState.fuel < 5) {
    pilotState.thrustersDisabled = true;
    pilotState.velocity.multiplyScalar(Math.pow(0.72, dt * 60));
  } else if (pilotState.fuel > 10) {
    pilotState.thrustersDisabled = false;
  }

  fuelWarning.classList.toggle("hidden", !(mode === "pilot" && pilotState.thrustersDisabled));
}
