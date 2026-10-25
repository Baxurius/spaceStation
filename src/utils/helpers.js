import * as THREE from "three";

const texLoader = new THREE.TextureLoader();

export function loadSRGB(url) {
  const texture = texLoader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

export function loadLinear(url) {
  const texture = texLoader.load(url);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

export function loadPlanetSRGB(url) {
  const texture = texLoader.load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

export function loadPlanetLinear(url) {
  const texture = texLoader.load(url);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

export function buildTextureSet() {
  return {
    metal: loadSRGB("/textures/metal_albedo.png"),
    metalN: loadLinear("/textures/metal_normal.png"),
    solar: loadSRGB("/textures/TCom_SolarCells_2K_albedo.tif"),
    solarN: loadLinear("/textures/solar_normal.png"),
    space: loadSRGB("/textures/2k_stars_milky_way.jpg"),
    earthN: loadPlanetLinear("/textures/earth_normal.png"),
    earthAtmos: loadPlanetSRGB("/textures/earth_atmos_2048.jpg"),
    moon: loadPlanetSRGB("/textures/lroc_color_poles_1k.jpg"),
    asteroid: loadSRGB("/textures/2k_eris_fictional.jpg"),
  };
}
