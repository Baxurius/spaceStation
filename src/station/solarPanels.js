import * as THREE from "three";

export function buildSolarArray({ side, matMetal, matMetalDark, matSolar, setInfo }) {
  const root = new THREE.Group();
  root.name = side < 0 ? "SolarLeft" : "SolarRight";

  const hinge = new THREE.Group();
  hinge.position.set(0, 0, 0);
  root.add(hinge);

  const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 18), matMetal);
  joint.rotation.x = Math.PI / 2;
  joint.castShadow = true;
  hinge.add(joint);

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 9.2), matMetalDark);
  bar.position.set(0, 0, side * 5.4);
  bar.castShadow = true;
  hinge.add(bar);

  const wingGeo = new THREE.BoxGeometry(0.25, 6.2, 3.1);
  const wing1Pivot = new THREE.Group();
  wing1Pivot.position.set(0, 0, side * 9.7);
  hinge.add(wing1Pivot);

  const wing1 = new THREE.Mesh(wingGeo, matSolar);
  wing1.position.set(0, 0, side * 1.75);
  wing1.castShadow = true;
  wing1.receiveShadow = true;
  wing1Pivot.add(wing1);

  const wing2Pivot = new THREE.Group();
  wing2Pivot.position.set(0, 0, side * 1.15);
  hinge.add(wing2Pivot);

  const wing2 = new THREE.Mesh(wingGeo, matSolar);
  wing2.position.set(0, 0, side * 1.75);
  wing2.castShadow = true;
  wing2.receiveShadow = true;
  wing2Pivot.add(wing2);

  const rad = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.5, 1.2), matMetalDark);
  rad.position.set(0.5 * side, 0.6, side * 7.6);
  rad.castShadow = true;
  hinge.add(rad);

  setInfo(wing1, "Solarni panel", "Generise elektricnu energiju. Panel se orijentise ka Suncu.", "Brzina rotacije: 0.35 deg/s");
  setInfo(wing2, "Solarni panel", "Sekundarni panel. Nezavisna mikro-rotacija radi stabilizacije.", "Brzina rotacije: 0.25 deg/s");

  return {
    root,
    hinge,
    wing1Pivot,
    wing2Pivot,
    speed: side < 0 ? 0.18 : 0.14,
    micro: side < 0 ? 0.25 : 0.19,
  };
}
