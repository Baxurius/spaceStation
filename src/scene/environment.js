import * as THREE from "three";

export function buildEarthMaterial(textures) {
  return new THREE.MeshStandardMaterial({
    map: textures.earthAtmos,
    normalMap: textures.earthN,
    roughness: 0.85,
    metalness: 0.0,
    envMapIntensity: 0.25,
    userData: {
      dayMap: textures.earthAtmos,
      nightMap: null,
      cloudsMap: null,
    },
  });
}

export function buildSpaceBackground(scene, textures, sun) {
  const domeGeo = new THREE.SphereGeometry(900, 48, 32);
  const domeMat = new THREE.MeshBasicMaterial({ map: textures.space, side: THREE.BackSide });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  scene.add(dome);

  const earthGeo = new THREE.SphereGeometry(45, 64, 32);
  const earthMat = buildEarthMaterial(textures);
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.set(-260, -120, -540);
  earth.rotation.y = -1.3;
  earth.receiveShadow = true;
  scene.add(earth);

  const atmGeo = new THREE.SphereGeometry(46.5, 64, 32);
  const atmMat = new THREE.MeshBasicMaterial({ color: 0x6aa8ff, transparent: true, opacity: 0.08 });
  const atm = new THREE.Mesh(atmGeo, atmMat);
  atm.position.copy(earth.position);
  scene.add(atm);

  const nightGeo = new THREE.SphereGeometry(44.8, 64, 32);
  const nightMat = new THREE.ShaderMaterial({
    uniforms: {
      sunDirection: { value: sun.position.clone().normalize() },
      nightColor: { value: new THREE.Color(0x020611) },
      opacity: { value: 0.38 },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      void main() {
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 sunDirection;
      uniform vec3 nightColor;
      uniform float opacity;
      varying vec3 vWorldNormal;
      void main() {
        float light = dot(normalize(vWorldNormal), normalize(sunDirection));
        float night = smoothstep(0.16, -0.18, light);
        gl_FragColor = vec4(nightColor, night * opacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
  const night = new THREE.Mesh(nightGeo, nightMat);
  night.position.copy(earth.position);
  scene.add(night);

  return { dome, earth, atm, night };
}

export function buildMoon(scene, earth, textures) {
  const moonOrbit = new THREE.Group();
  moonOrbit.position.copy(earth.position);
  scene.add(moonOrbit);

  const moonGeo = new THREE.SphereGeometry(9, 48, 32);
  const moonMat = new THREE.MeshStandardMaterial({
    map: textures.moon,
    color: 0xb8b8b0,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.15,
  });

  const moon = new THREE.Mesh(moonGeo, moonMat);
  moon.position.set(74, 16, -22);
  moon.castShadow = true;
  moon.receiveShadow = false;
  moonOrbit.add(moon);

  return { orbit: moonOrbit, moon };
}

export function updateEarthDayNight(bg, sun, dt) {
  bg.earth.rotation.y += dt * 0.035;
  bg.atm.rotation.y += dt * 0.02;
  bg.night.rotation.y = bg.earth.rotation.y;
  bg.night.material.uniforms.sunDirection.value.copy(sun.position).normalize();
}

export function animateMoon(moonSystem, dt) {
  moonSystem.orbit.rotation.y += dt * 0.035;
  moonSystem.moon.rotation.y += dt * 0.08;
}
