import * as THREE from "three";

export function buildAntenna({ matMetalDark }) {
  const g = new THREE.Group();
  const mastH = 11;

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, mastH, 14), matMetalDark);
  mast.position.y = mastH / 2;
  mast.castShadow = true;
  mast.receiveShadow = true;
  g.add(mast);

  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 18), matMetalDark);
  dish.position.y = mastH + 0.25;
  dish.rotation.x = Math.PI;
  dish.castShadow = true;
  g.add(dish);

  g.name = "Antenna";
  return g;
}

export function buildRadarDish({ matMetal, matMetalDark, setInfo }) {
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
