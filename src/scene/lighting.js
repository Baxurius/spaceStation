import * as THREE from "three";

export function buildLighting(scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.28);
  scene.add(ambient);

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
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x9bb0ff, 0.35);
  rim.position.set(-60, -10, -80);
  scene.add(rim);

  return { ambient, sun, rim };
}
