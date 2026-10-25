import * as THREE from "three";

export function buildRobotArm({ matMetal, matMetalDark, setInfo }) {
  const root = new THREE.Group();
  root.name = "RobotArm";

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 18), matMetalDark);
  base.castShadow = true;
  root.add(base);
  setInfo(base, "Robot ruka", "Servisni manipulator za pristajanje i odrzavanje.", "Rezim: automatski");

  const joint1 = new THREE.Group();
  joint1.position.set(0, 0.2, 0);
  root.add(joint1);

  const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.1, 0.35), matMetal);
  seg1.position.set(0, 1.1, 0);
  seg1.castShadow = true;
  joint1.add(seg1);

  const joint2 = new THREE.Group();
  joint2.position.set(0, 2.2, 0);
  joint1.add(joint2);

  const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.8, 0.30), matMetal);
  seg2.position.set(0, 0.9, 0);
  seg2.castShadow = true;
  joint2.add(seg2);

  const eff = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.75), matMetalDark);
  eff.position.set(0, 1.85, 0);
  eff.castShadow = true;
  joint2.add(eff);

  return { root, joint1, joint2 };
}
