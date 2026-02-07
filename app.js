import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/controls/OrbitControls.js";

const viewport = document.getElementById("viewport");
const lightInput = document.getElementById("light-intensity");
const tiltInput = document.getElementById("map-tilt");
const gridToggle = document.getElementById("show-grid");
const tileCount = document.getElementById("tile-count");
const fpsLabel = document.getElementById("fps");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0f1a);

const camera = new THREE.PerspectiveCamera(
  55,
  viewport.clientWidth / viewport.clientHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(viewport.clientWidth, viewport.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
viewport.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambient);

const directional = new THREE.DirectionalLight(0x8fd3ff, 1.2);
directional.position.set(10, 20, 15);
scene.add(directional);

const grid = new THREE.GridHelper(40, 40, 0x1f7cad, 0x1f7cad);
scene.add(grid);

const mapGeometry = new THREE.PlaneGeometry(30, 30, 1, 1);
const loader = new THREE.TextureLoader();
const mapTexture = loader.load(
  "https://tile.openstreetmap.org/5/15/10.png",
  () => renderer.render(scene, camera)
);
mapTexture.wrapS = THREE.ClampToEdgeWrapping;
mapTexture.wrapT = THREE.ClampToEdgeWrapping;
mapTexture.anisotropy = 8;

const mapMaterial = new THREE.MeshStandardMaterial({
  map: mapTexture,
  metalness: 0.2,
  roughness: 0.7,
});

const mapMesh = new THREE.Mesh(mapGeometry, mapMaterial);
mapMesh.rotation.x = -Math.PI / 2.4;
scene.add(mapMesh);

const edgeGeometry = new THREE.PlaneGeometry(30, 30);
const edgeMaterial = new THREE.MeshBasicMaterial({
  color: 0x123b5c,
  opacity: 0.35,
  transparent: true,
  side: THREE.DoubleSide,
});
const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
edge.position.y = -0.9;
edge.rotation.x = -Math.PI / 2;
scene.add(edge);

camera.position.set(15, 18, 20);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2.05;

let lastFrame = performance.now();
let frameCount = 0;

function updateMetrics() {
  frameCount += 1;
  const now = performance.now();
  const delta = now - lastFrame;
  if (delta >= 1000) {
    const fps = Math.round((frameCount / delta) * 1000);
    fpsLabel.textContent = String(fps);
    frameCount = 0;
    lastFrame = now;
  }
}

function animate() {
  controls.update();
  renderer.render(scene, camera);
  updateMetrics();
  requestAnimationFrame(animate);
}

function handleResize() {
  const { clientWidth, clientHeight } = viewport;
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight);
}

lightInput.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  directional.intensity = value * 1.2;
  ambient.intensity = value * 0.6;
});

tiltInput.addEventListener("input", (event) => {
  const value = Number(event.target.value);
  mapMesh.rotation.x = -THREE.MathUtils.degToRad(value);
});

gridToggle.addEventListener("change", (event) => {
  grid.visible = event.target.checked;
});

window.addEventListener("resize", handleResize);

const demoTiles = 12;
tileCount.textContent = String(demoTiles);

handleResize();
animate();
