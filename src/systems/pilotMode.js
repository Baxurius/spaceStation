import * as THREE from "three";

// Thruster requests
export function getRequestedThrusters(pilotState) {
  return {
    rear: pilotState.forward,
    front: pilotState.back,
    rightSide: pilotState.turnLeft || pilotState.strafeLeft,
    leftSide: pilotState.turnRight || pilotState.strafeRight,
    bottom: pilotState.up,
    top: pilotState.down,
  };
}

// Pilot movement
export function updatePilotMovement(ctx, dt) {
  const { mode, autoPilotState, orbitGroup, pilotState, stationGroup, syncCameraWithStation } = ctx;
  if (mode !== "pilot" || autoPilotState.active || !pilotState.manualEnabled) return;
  if (pilotState.thrustersDisabled) return;

  if (pilotState.turnLeft) orbitGroup.rotateY(pilotState.turnSpeed * dt);
  if (pilotState.turnRight) orbitGroup.rotateY(-pilotState.turnSpeed * dt);

  const thrust = new THREE.Vector3();
  const stationWorldQuaternion = new THREE.Quaternion();
  stationGroup.getWorldQuaternion(stationWorldQuaternion);
  const forward = new THREE.Vector3(-1, 0, 0).applyQuaternion(stationWorldQuaternion);
  const right = new THREE.Vector3(0, 0, 1).applyQuaternion(stationWorldQuaternion);

  if (pilotState.forward) thrust.add(forward);
  if (pilotState.back) thrust.sub(forward);
  if (pilotState.strafeRight) thrust.add(right);
  if (pilotState.strafeLeft) thrust.sub(right);
  if (pilotState.up) thrust.y += 1;
  if (pilotState.down) thrust.y -= 1;

  if (thrust.lengthSq() > 0) {
    const fuelFactor = pilotState.fuel < 10 ? 0.45 : 1;
    thrust.normalize().multiplyScalar(pilotState.acceleration * fuelFactor * dt);
    pilotState.velocity.add(thrust);
  }

  const speed = pilotState.velocity.length();
  const currentMaxSpeed = pilotState.fuel < 10 ? pilotState.maxSpeed * 0.45 : pilotState.maxSpeed;
  if (speed > currentMaxSpeed) pilotState.velocity.multiplyScalar(currentMaxSpeed / speed);

  pilotState.velocity.multiplyScalar(Math.pow(pilotState.damping, dt * 60));

  const delta = pilotState.velocity.clone().multiplyScalar(dt);
  orbitGroup.position.add(delta);
  syncCameraWithStation(delta);
}

// Thruster visuals
export function updateThrusters(ctx) {
  const { mode, autoPilotState, pilotState, thrusterSystem } = ctx;
  if (!thrusterSystem) return;
  const requested = mode === "pilot" && pilotState.manualEnabled && !autoPilotState.active && !pilotState.thrustersDisabled
    ? getRequestedThrusters(pilotState)
    : {};

  for (const thruster of Object.values(thrusterSystem.thrusters)) {
    const active = !!requested[thruster.control];
    const targetScale = active ? 1 : 0.001;
    const targetOpacity = active ? 0.78 : 0;
    thruster.flame.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.35);
    thruster.flame.material.opacity = THREE.MathUtils.lerp(thruster.flame.material.opacity, targetOpacity, 0.35);
    thruster.light.intensity = THREE.MathUtils.lerp(thruster.light.intensity, active ? 1.8 : 0, 0.35);
  }
}
