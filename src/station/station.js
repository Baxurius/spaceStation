import * as THREE from "three";
import { buildAntenna, buildRadarDish } from "./antenna.js";
import { buildRobotArm } from "./robotArm.js";
import { buildSolarArray } from "./solarPanels.js";
import { buildThrusters } from "./thrusters.js";

// Station builder
export function buildStation({ matMetal, matMetalDark, matSolar, matWindow, setInfo }) {
  const stationGroup = new THREE.Group();
  stationGroup.name = "StationRoot";

  // Central node
  const core = new THREE.Mesh(new THREE.CapsuleGeometry(3.1, 3.1, 8.2, 32), matMetal);
  core.rotation.z = Math.PI / 2;
  core.castShadow = true;
  core.receiveShadow = true;
  stationGroup.add(core);
  setInfo(core, "Centralni cvor", "Glavni spojni modul: distribucija energije, podataka i pristup svim segmentima.", "Status: nominalno");

  const thrusters = buildThrusters();
  stationGroup.add(thrusters.root);

  // Docking module
  const dock = new THREE.Mesh(new THREE.CapsuleGeometry(2.1, 2.1, 3.2, 24), matMetalDark);
  dock.position.set(5.7, 0, 0);
  dock.rotation.z = Math.PI / 2;
  dock.castShadow = true;
  dock.receiveShadow = true;
  stationGroup.add(dock);
  setInfo(dock, "Doking modul", "Pristajanje teretnih kapsula i servisnih brodova.", "Portovi: 2 (jedan slobodan)");

  const airlock = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 1.6, 3.0, 20), matMetalDark);
  airlock.position.set(-6.0, -1.5, 0);
  airlock.rotation.z = Math.PI / 2;
  airlock.castShadow = true;
  airlock.receiveShadow = true;
  stationGroup.add(airlock);
  setInfo(airlock, "Airlock", "Izlaz za EVA i servisne operacije.", "EVA: spremno");

  // Laboratory module
  const lab = new THREE.Mesh(new THREE.CapsuleGeometry(2.4, 8.0, 8, 24), matMetal);
  lab.position.set(-9.5, 1.8, 0);
  lab.rotation.z = Math.PI / 2;
  lab.castShadow = true;
  lab.receiveShadow = true;
  stationGroup.add(lab);
  setInfo(lab, "Laboratorijski modul", "Eksperimenti u mikrogravitaciji: materijali, biologija i optika.", "Temperatura: 21C");

  const hab = new THREE.Mesh(new THREE.CapsuleGeometry(3.0, 9.0, 8, 28), matMetalDark);
  hab.position.set(0, 5.0, 0);
  hab.castShadow = true;
  hab.receiveShadow = true;
  stationGroup.add(hab);
  setInfo(hab, "Stambeni modul", "Radne i spavace kabine, kuhinjski segment, sanitarije.", "Posada: 4");

  addRoundWindow(stationGroup, matWindow, matMetalDark, setInfo, 0.0, 5.55, 3.0, Math.PI / 2, 0, 0, 0.30);
  addRoundWindow(stationGroup, matWindow, matMetalDark, setInfo, 0.0, 5.55, -3.0, Math.PI / 2, 0, 0, 0.30);
  addRoundWindow(stationGroup, matWindow, matMetalDark, setInfo, -12.2, 1.8, 2.378, Math.PI / 2, 0, 0, 0.32);
  addRoundWindow(stationGroup, matWindow, matMetalDark, setInfo, -6.0, -1.3, 1.6, Math.PI / 2, 0, 0, 0.18);

  // Truss and solar panels
  buildTruss({ stationGroup, matMetal, matMetalDark, setInfo });

  const solarLeft = attachSolarArray({ stationGroup, side: -1, x: -13.8, matMetal, matMetalDark, matSolar, setInfo });
  const solarRight = attachSolarArray({ stationGroup, side: 1, x: 13.8, matMetal, matMetalDark, matSolar, setInfo });

  const robot = buildRobotArm({ matMetal, matMetalDark, setInfo });
  robot.root.position.set(6.7, 2.0, 0);
  robot.root.rotation.y = Math.PI * 0.3;
  stationGroup.add(robot.root);

  const antenna = buildAntenna({ matMetalDark });
  stationGroup.add(antenna);
  setInfo(antenna, "Antena", "Komunikacija sa zemaljskim stanicama i relejima.", "Link: dobar");

  stationGroup.updateMatrixWorld(true);
  const coreBox = new THREE.Box3().setFromObject(core);
  antenna.position.set(0, coreBox.max.y - 0.08, 0);

  const radar = buildRadarDish({ matMetal, matMetalDark, setInfo });
  radar.position.set(-10, 4, 0);
  stationGroup.add(radar);

  return { stationGroup, solarLeft, solarRight, robot, antenna, radar, thrusters };
}

function addRoundWindow(parent, matWindow, matMetalDark, setInfo, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.32) {
  // Window
  const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 22), matWindow);
  w.position.set(x, y, z);
  w.rotation.set(rx, ry, rz);
  parent.add(w);

  const frame = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.03, 10, 28), matMetalDark);
  frame.rotation.x = Math.PI / 2;
  w.add(frame);
  setInfo(w, "Prozor", "Mali port za vizuelni pregled.", "Stanje: OK");
  return w;
}

function buildTruss({ stationGroup, matMetalDark, setInfo }) {
  const trussGroup = new THREE.Group();
  trussGroup.position.set(0, -3.5, 0);
  stationGroup.add(trussGroup);

  const L = 30;
  const H = 0.8;
  const Z = 0.8;
  const beamR = 0.08;

  function beam(x1, y1, z1, x2, y2, z2) {
    const a = new THREE.Vector3(x1, y1, z1);
    const b = new THREE.Vector3(x2, y2, z2);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();

    const m = new THREE.Mesh(new THREE.CylinderGeometry(beamR, beamR, len, 10), matMetalDark);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    trussGroup.add(m);
    return m;
  }

  beam(-L / 2, +H / 2, +Z / 2, +L / 2, +H / 2, +Z / 2);
  beam(-L / 2, -H / 2, +Z / 2, +L / 2, -H / 2, +Z / 2);
  beam(-L / 2, +H / 2, -Z / 2, +L / 2, +H / 2, -Z / 2);
  beam(-L / 2, -H / 2, -Z / 2, +L / 2, -H / 2, -Z / 2);

  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const x = -L / 2 + (L / steps) * i;
    beam(x, +H / 2, +Z / 2, x, -H / 2, +Z / 2);
    beam(x, +H / 2, -Z / 2, x, -H / 2, -Z / 2);
    beam(x, +H / 2, +Z / 2, x, +H / 2, -Z / 2);
    beam(x, -H / 2, +Z / 2, x, -H / 2, -Z / 2);

    if (i < steps && i % 2 === 0) {
      const x2 = -L / 2 + (L / steps) * (i + 1);
      beam(x, +H / 2, +Z / 2, x2, -H / 2, -Z / 2);
      beam(x, -H / 2, +Z / 2, x2, +H / 2, -Z / 2);
    }
  }

  function endBox(x) {
    const end = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1, 1), matMetalDark);
    end.position.set(x + (x > 0 ? -0.45 : 0.45), 0, 0);
    end.castShadow = true;
    end.receiveShadow = true;
    trussGroup.add(end);
  }

  endBox(-L / 2);
  endBox(L / 2);
  setInfo(trussGroup, "Nosac (truss)", "Resetkasta konstrukcija za solarne panele i sisteme.", "Naprezanje: nisko");
}

function attachSolarArray({ stationGroup, side, x, matMetal, matMetalDark, matSolar, setInfo }) {
  const TRUSS_Y = -3.5;
  const DROP_LEN = 5.8;
  const solar = buildSolarArray({ side, matMetal, matMetalDark, matSolar, setInfo });
  const mount = new THREE.Group();
  mount.position.set(x, TRUSS_Y, 0);

  const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.12, DROP_LEN, 12), matMetalDark);
  hanger.position.y = -DROP_LEN / 2;
  hanger.castShadow = true;
  hanger.receiveShadow = true;
  mount.add(hanger);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.16, 14), matMetal);
  cap.position.y = 0.02;
  cap.castShadow = true;
  cap.receiveShadow = true;
  mount.add(cap);

  solar.root.position.set(0, -DROP_LEN, 0);
  mount.add(solar.root);
  stationGroup.add(mount);
  return solar;
}
