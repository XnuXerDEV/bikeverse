// Dipakai oleh render-product-images.mjs melalui Vite dev server.
// Merender satu komponen sepeda dari bicycle.glb di atas kanvas transparan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { bicycleParts } from '../../src/data/bicycle-parts';

const SIZE = 720;
const renderer = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(SIZE, SIZE, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight('#ffffff', '#38404c', 0.8));
const key = new THREE.DirectionalLight('#ffffff', 2.5);
key.position.set(3, 3, 2);
scene.add(key);
const fill = new THREE.DirectionalLight('#ffffff', 1.5);
fill.position.set(-3, 2, -2);
scene.add(fill);

const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/bicycle.glb');
const model = gltf.scene;
model.traverse((o) => {
  if (o.isMesh && o.material.map) o.material.map.anisotropy = Math.min(8, maxAnisotropy);
});
scene.add(model);
model.updateMatrixWorld(true);

// Dua sudut pandang per komponen, keduanya dari sisi kanan sepeda (sisi drivetrain).
const DIRECTIONS = [
  new THREE.Vector3(0.88, 0.22, 0.42).normalize(),
  new THREE.Vector3(0.74, 0.34, -0.6).normalize(),
];

function render(partId, variant) {
  const part = bicycleParts.find((p) => p.id === partId);
  if (!part) throw new Error(`Komponen tidak dikenal: ${partId}`);
  model.traverse((o) => {
    if (o.isMesh) o.visible = part.meshNames.includes(o.name);
  });

  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  model.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    o.geometry.computeBoundingBox();
    tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    box.union(tmp);
  });
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const dir = DIRECTIONS[variant] ?? DIRECTIONS[0];
  const distance = (sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.08;
  camera.position.copy(sphere.center).addScaledVector(dir, distance);
  camera.near = distance / 100;
  camera.far = distance * 10;
  camera.lookAt(sphere.center);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

window.__render = async (partId, variant) => {
  render(partId, variant);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return true;
};
window.__ready = true;
