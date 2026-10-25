import * as THREE from "three";

export function buildThrusters() {
  const root = new THREE.Group();
  root.name = "ThrusterSystem";
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x45b8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.4, metalness: 0.7 });
  const thrusters = {};

  function addThruster(name, control, position, flameDirection) {
    const group = new THREE.Group();
    group.position.copy(position);
    const direction = flameDirection.clone().normalize();

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.55, 16), nozzleMat);
    nozzle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    nozzle.position.copy(direction.clone().multiplyScalar(0.28));
    nozzle.castShadow = true;
    group.add(nozzle);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.23, 1.2, 20, 1, true), flameMat.clone());
    flame.position.copy(direction.clone().multiplyScalar(1.08));
    flame.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    flame.scale.setScalar(0.001);
    flame.userData.noCameraCollision = true;
    group.add(flame);

    const light = new THREE.PointLight(0x3aaeff, 0, 7);
    light.position.copy(flame.position);
    group.add(light);

    root.add(group);
    thrusters[name] = { group, flame, light, control };
  }

  addThruster("rearDocking", "rear", new THREE.Vector3(8.7, 0, 0), new THREE.Vector3(1, 0, 0));
  addThruster("frontLab", "front", new THREE.Vector3(-15.9, 1.8, 0), new THREE.Vector3(-1, 0, 0));

  addThruster("leftSide", "leftSide", new THREE.Vector3(0, 0, -3.1), new THREE.Vector3(0, 0, -1));
  addThruster("rightSide", "rightSide", new THREE.Vector3(0, 0, 3.1), new THREE.Vector3(0, 0, 1));

  addThruster("topLab", "top", new THREE.Vector3(-8, 4.1, 0), new THREE.Vector3(0, 1, 0));
  addThruster("topDocking", "top", new THREE.Vector3(5, 2, 0), new THREE.Vector3(0, 1, 0));
  addThruster("bottomLab", "bottom", new THREE.Vector3(-9.5, -0.6, 0), new THREE.Vector3(0, -1, 0));
  addThruster("bottomDocking", "bottom", new THREE.Vector3(5.7, -2.1, 0), new THREE.Vector3(0, -1, 0));

  return { root, thrusters };
}
