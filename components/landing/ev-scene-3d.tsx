"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Bike, Car, PlugZap, Rotate3d, Unplug, Zap } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type VehicleMode = "car" | "bike";

const SPECS: Record<
  VehicleMode,
  { label: string; connector: string; maxKw: number; poster: string; ratePerSec: number }
> = {
  car: {
    label: "EV Sedan",
    connector: "CCS2 DC Fast",
    maxKw: 150,
    poster: "/images/hero-ev-car.jpg",
    ratePerSec: 3.4,
  },
  bike: {
    label: "E-Bike",
    connector: "Type 2 Fast",
    maxKw: 12,
    poster: "/images/ev-bike-charging.jpg",
    ratePerSec: 4.8,
  },
};

function makeWheel(radius: number, width: number, tireMat: THREE.Material, rimMat: THREE.Material, brakeMat: THREE.Material, accentMat: THREE.Material) {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 36), tireMat);
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.014, 24), rimMat);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, width - 0.05, 24), brakeMat);
  disc.rotation.x = Math.PI / 2;
  wheel.add(disc);

  // Machined spokes
  const spokeCount = 6;
  for (let i = 0; i < spokeCount; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.24, 0.045, width + 0.025), rimMat);
    spoke.rotation.z = (i * Math.PI) / spokeCount;
    wheel.add(spoke);
  }

  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.16, 0.016, 12, 24), accentMat);
  hubRing.position.z = width * 0.5 + 0.016;
  wheel.add(hubRing);
  const hubRingBack = hubRing.clone();
  hubRingBack.position.z = -(width * 0.5 + 0.016);
  wheel.add(hubRingBack);

  return wheel;
}

function createElectricCar() {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b2421,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x101822,
    metalness: 0.5,
    roughness: 0.45,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x06101b,
    metalness: 0.2,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1,
    transparent: true,
    opacity: 0.9,
  });

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: 0.85, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x9aa9b8, metalness: 0.88, roughness: 0.2 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.3 });
  const ledFrontMat = new THREE.MeshStandardMaterial({ color: 0xdffef6, emissive: 0x7efce0, emissiveIntensity: 3.2 });
  const ledRearMat = new THREE.MeshStandardMaterial({ color: 0xff5462, emissive: 0xff2842, emissiveIntensity: 2.8 });
  const accentGlowMat = new THREE.MeshStandardMaterial({ color: 0x2ee68a, emissive: 0x2ee68a, emissiveIntensity: 1.8 });

  // Sculpted lower body side silhouette
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.15, 0.24);
  lowerShape.lineTo(-2.22, 0.48);
  lowerShape.quadraticCurveTo(-2.2, 0.76, -1.78, 0.82);
  lowerShape.quadraticCurveTo(-1.25, 0.9, -0.78, 0.98);
  lowerShape.lineTo(1.28, 0.98);
  lowerShape.quadraticCurveTo(1.88, 0.96, 2.16, 0.76);
  lowerShape.quadraticCurveTo(2.26, 0.56, 2.18, 0.3);
  lowerShape.lineTo(1.82, 0.22);
  lowerShape.lineTo(-1.82, 0.22);
  lowerShape.closePath();

  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 24,
  });
  lowerGeo.center();
  const lowerBody = new THREE.Mesh(lowerGeo, bodyMat);
  lowerBody.position.set(0, 0.62, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  // Fastback aerodynamic cabin glasshouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.05, 0.0);
  cabinShape.quadraticCurveTo(-0.52, 0.5, 0.08, 0.52);
  cabinShape.quadraticCurveTo(0.86, 0.52, 1.48, 0.04);
  cabinShape.lineTo(1.56, 0.0);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 24,
  });
  cabinGeo.center();
  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.position.set(0.14, 1.24, 0);
  cabin.castShadow = true;
  group.add(cabin);

  // Sculpted roof spine
  const roofGeo = new THREE.BoxGeometry(1.18, 0.07, 1.28);
  const roof = new THREE.Mesh(roofGeo, bodyMat);
  roof.position.set(0.18, 1.5, 0);
  roof.castShadow = true;
  group.add(roof);

  // Side aero skirts
  const skirtL = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.11, 0.08), trimMat);
  skirtL.position.set(0, 0.28, 0.99);
  group.add(skirtL);
  const skirtR = skirtL.clone();
  skirtR.position.z = -0.99;
  group.add(skirtR);

  // Charge progress rocker strip (faces camera / charger side +Z)
  const rockerTrack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.036, 0.025), trimMat);
  rockerTrack.position.set(0, 0.29, 1.045);
  group.add(rockerTrack);

  const chargeStripMat = new THREE.MeshStandardMaterial({
    color: 0x2ee68a,
    emissive: 0x2ee68a,
    emissiveIntensity: 2.2,
  });
  const chargeStrip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.026, 0.032), chargeStripMat);
  chargeStrip.position.set(0, 0.29, 1.048);
  group.add(chargeStrip);

  // Side mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.18, 0.08, 0.22);
  const mirrorL = new THREE.Mesh(mirrorGeo, bodyMat);
  mirrorL.position.set(-0.62, 1.04, 1.01);
  group.add(mirrorL);
  const mirrorR = mirrorL.clone();
  mirrorR.position.z = -1.01;
  group.add(mirrorR);

  // Front full-width LED lightbar (at -X)
  const frontBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 1.56), ledFrontMat);
  frontBar.position.set(-2.23, 0.67, 0);
  group.add(frontBar);

  // Front lower grille intake
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 1.32), trimMat);
  grille.position.set(-2.22, 0.38, 0);
  group.add(grille);

  // Rear full-width LED taillight bar (at +X)
  const rearBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 1.6), ledRearMat);
  rearBar.position.set(2.22, 0.78, 0);
  group.add(rearBar);

  // Rear diffuser
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 1.38), trimMat);
  diffuser.position.set(2.18, 0.36, 0);
  group.add(diffuser);

  // Wheels
  const wheelCoords: [number, number][] = [
    [-1.42, 0.91],
    [-1.42, -0.91],
    [1.42, 0.91],
    [1.42, -0.91],
  ];
  for (const [x, z] of wheelCoords) {
    const w = makeWheel(0.39, 0.24, tireMat, rimMat, brakeMat, accentGlowMat);
    w.position.set(x, 0.39, z);
    group.add(w);
  }

  // Charging port on rear-right fender facing charger (+Z side, x = 1.05)
  const portGroup = new THREE.Group();
  portGroup.position.set(1.06, 0.86, 1.0);
  const portBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.045, 28), trimMat);
  portBezel.rotation.x = Math.PI / 2;
  portGroup.add(portBezel);

  const portInner = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.052, 24), new THREE.MeshStandardMaterial({ color: 0x05090f, roughness: 0.5 }));
  portInner.rotation.x = Math.PI / 2;
  portGroup.add(portInner);

  const portHaloMat = new THREE.MeshStandardMaterial({
    color: 0x2ee68a,
    emissive: 0x2ee68a,
    emissiveIntensity: 2.6,
  });
  const portHalo = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.017, 16, 36), portHaloMat);
  portHalo.position.z = 0.025;
  portGroup.add(portHalo);
  group.add(portGroup);

  // Subtle underglow
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 1.7),
    new THREE.MeshBasicMaterial({ color: 0x2ee68a, transparent: true, opacity: 0.08, side: THREE.DoubleSide }),
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.02;
  group.add(underglow);

  return {
    group,
    portLocal: new THREE.Vector3(1.06, 0.86, 1.045),
    portHaloMat,
    chargeStrip,
    chargeStripMat,
    underglowMat: underglow.material as THREE.MeshBasicMaterial,
  };
}

function createElectricBike() {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2936,
    metalness: 0.68,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.25,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f1620, metalness: 0.65, roughness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x13171d, roughness: 0.88, metalness: 0.06 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x8ea0b2, metalness: 0.88, roughness: 0.22 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.32 });
  const ledFrontMat = new THREE.MeshStandardMaterial({ color: 0xe6fff8, emissive: 0x7efce0, emissiveIntensity: 3.4 });
  const ledRearMat = new THREE.MeshStandardMaterial({ color: 0xff5263, emissive: 0xff2842, emissiveIntensity: 2.8 });
  const accentGlowMat = new THREE.MeshStandardMaterial({ color: 0x2ee68a, emissive: 0x2ee68a, emissiveIntensity: 2.2 });

  // Dual sport wheels
  const frontWheel = makeWheel(0.42, 0.16, tireMat, rimMat, brakeMat, accentGlowMat);
  frontWheel.position.set(-0.98, 0.42, 0);
  group.add(frontWheel);

  const rearWheel = makeWheel(0.44, 0.22, tireMat, rimMat, brakeMat, accentGlowMat);
  rearWheel.position.set(1.02, 0.44, 0);
  group.add(rearWheel);

  // Front forks
  const forkGeo = new THREE.CylinderGeometry(0.036, 0.03, 0.95, 16);
  for (const side of [-0.14, 0.14]) {
    const fork = new THREE.Mesh(forkGeo, rimMat);
    fork.position.set(-0.82, 0.82, side);
    fork.rotation.z = -0.34;
    fork.castShadow = true;
    group.add(fork);
  }

  // Handlebars + TFT glow dash
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.84, 16), frameMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(-0.62, 1.24, 0);
  group.add(bar);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.24), new THREE.MeshStandardMaterial({ color: 0x051a1d, emissive: 0x18d7ff, emissiveIntensity: 1.4 }));
  dash.position.set(-0.69, 1.29, 0);
  dash.rotation.z = 0.45;
  group.add(dash);

  // Rear swingarm
  const armGeo = new THREE.BoxGeometry(0.92, 0.09, 0.06);
  for (const side of [-0.16, 0.16]) {
    const arm = new THREE.Mesh(armGeo, frameMat);
    arm.position.set(0.58, 0.48, side);
    arm.rotation.z = -0.14;
    group.add(arm);
  }

  // Sculpted tank + battery chassis profile
  const tankShape = new THREE.Shape();
  tankShape.moveTo(-0.7, 0.72);
  tankShape.quadraticCurveTo(-0.4, 1.24, 0.02, 1.18);
  tankShape.quadraticCurveTo(0.28, 1.12, 0.42, 0.9);
  tankShape.lineTo(1.18, 1.06);
  tankShape.lineTo(1.26, 0.94);
  tankShape.quadraticCurveTo(0.75, 0.72, 0.24, 0.44);
  tankShape.lineTo(-0.34, 0.42);
  tankShape.quadraticCurveTo(-0.66, 0.52, -0.7, 0.72);

  const tankGeo = new THREE.ExtrudeGeometry(tankShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 22,
  });
  tankGeo.center();
  const fairing = new THREE.Mesh(tankGeo, bodyMat);
  fairing.position.set(0.18, 0.84, 0);
  fairing.castShadow = true;
  fairing.receiveShadow = true;
  group.add(fairing);

  // Seat pad
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.28), tireMat);
  seat.position.set(0.56, 0.98, 0);
  seat.rotation.z = 0.22;
  group.add(seat);

  // LED headlamp & tail bar
  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.26), ledFrontMat);
  headlight.position.set(-0.79, 1.06, 0);
  group.add(headlight);

  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.22), ledRearMat);
  tailLight.position.set(1.36, 1.01, 0);
  group.add(tailLight);

  // Charge progress bar along battery side (+Z)
  const chargeStripMat = new THREE.MeshStandardMaterial({
    color: 0x2ee68a,
    emissive: 0x2ee68a,
    emissiveIntensity: 2.3,
  });
  const chargeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.042, 0.028), chargeStripMat);
  chargeStrip.position.set(-0.08, 0.68, 0.245);
  group.add(chargeStrip);

  // Charging port on +Z side of battery bay
  const portGroup = new THREE.Group();
  portGroup.position.set(0.24, 0.74, 0.24);
  const portBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.045, 24), frameMat);
  portBezel.rotation.x = Math.PI / 2;
  portGroup.add(portBezel);

  const portHaloMat = new THREE.MeshStandardMaterial({
    color: 0x2ee68a,
    emissive: 0x2ee68a,
    emissiveIntensity: 2.8,
  });
  const portHalo = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.015, 14, 30), portHaloMat);
  portHalo.position.z = 0.026;
  portGroup.add(portHalo);
  group.add(portGroup);

  // Subtle underglow
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.9),
    new THREE.MeshBasicMaterial({ color: 0x2ee68a, transparent: true, opacity: 0.1, side: THREE.DoubleSide }),
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.02;
  group.add(underglow);

  // Slight natural bike tilt on kickstand
  group.rotation.x = -0.05;

  return {
    group,
    portLocal: new THREE.Vector3(0.24, 0.74, 0.275),
    portHaloMat,
    chargeStrip,
    chargeStripMat,
    underglowMat: underglow.material as THREE.MeshBasicMaterial,
  };
}

function drawChargerScreen(ctx: CanvasRenderingContext2D, state: { kw: number; soc: number; connected: boolean; mode: VehicleMode }) {
  const w = 256;
  const h = 384;
  ctx.clearRect(0, 0, w, h);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#071828");
  bg.addColorStop(1, "#04101a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Border glow
  ctx.strokeStyle = state.connected ? "rgba(46,230,138,0.65)" : "rgba(148,163,184,0.35)";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Status label
  ctx.fillStyle = state.connected ? "#2ee68a" : "#94a3b8";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.connected ? "● CHARGING" : "○ STANDBY", w / 2, 58);

  // Big SOC value
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 72px system-ui, sans-serif";
  ctx.fillText(`${Math.round(state.soc)}%`, w / 2, 152);

  // Progress bar
  const barX = 34;
  const barY = 180;
  const barW = w - 68;
  const barH = 22;
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 11);
  ctx.fill();

  const fillW = Math.max(12, (barW * Math.min(100, Math.max(0, state.soc))) / 100);
  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, "#2ee68a");
  grad.addColorStop(1, "#18d7ff");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(barX, barY, fillW, barH, 11);
  ctx.fill();

  // Power readout
  ctx.fillStyle = "#18d7ff";
  ctx.font = "700 38px system-ui, sans-serif";
  ctx.fillText(`${state.kw.toFixed(1)} kW`, w / 2, 266);

  ctx.fillStyle = "rgba(226,232,240,0.72)";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText(SPECS[state.mode].connector, w / 2, 304);

  // Footer brand
  ctx.fillStyle = "#2ee68a";
  ctx.font = "800 18px system-ui, sans-serif";
  ctx.fillText("EV CONNECT", w / 2, 348);
}

export function EVScene3D({ className }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<VehicleMode>("car");
  const [plugged, setPlugged] = useState(true);
  const [soc, setSoc] = useState(64);
  const [kw, setKw] = useState(142.4);
  const [webglReady, setWebglReady] = useState(false);

  const stateRef = useRef({ mode: "car" as VehicleMode, plugged: true, soc: 64, kw: 142.4 });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.plugged = plugged;
  }, [mode, plugged]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x061220, 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 60);
    camera.position.set(-4.1, 2.55, 6.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.35, 0.88, 0.45);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = !prefersReduced;
    controls.autoRotateSpeed = 0.55;
    controls.update();

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0xaad9ff, 0x071321, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xeef6ff, 2.2);
    keyLight.position.set(-5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x18d7ff, 1.45);
    cyanRim.position.set(5, 4, -5);
    scene.add(cyanRim);

    const emeraldLight = new THREE.PointLight(0x2ee68a, 4.5, 9, 1.6);
    emeraldLight.position.set(1.3, 1.5, 2.1);
    scene.add(emeraldLight);

    // Reflective studio ground & concentric energy rings
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x071422,
      metalness: 0.55,
      roughness: 0.34,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.72, 0.04, 64),
      new THREE.MeshStandardMaterial({ color: 0x0b1f33, metalness: 0.45, roughness: 0.4 }),
    );
    pad.position.set(0.15, -0.019, 0.45);
    pad.receiveShadow = true;
    scene.add(pad);

    const ringOuter = new THREE.Mesh(
      new THREE.RingGeometry(3.55, 3.61, 72),
      new THREE.MeshBasicMaterial({ color: 0x2ee68a, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
    );
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.set(0.15, 0.006, 0.45);
    scene.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.68, 72),
      new THREE.MeshBasicMaterial({ color: 0x18d7ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide }),
    );
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.set(0.15, 0.005, 0.45);
    scene.add(ringInner);

    // Charger Pedestal
    const pedestal = new THREE.Group();
    pedestal.position.set(1.65, 0, 2.45);
    pedestal.rotation.y = -0.35;

    const pedBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.1, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x0e1824, metalness: 0.6, roughness: 0.35 }),
    );
    pedBase.position.y = 0.05;
    pedBase.castShadow = true;
    pedestal.add(pedBase);

    const pedBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c2734,
      metalness: 0.78,
      roughness: 0.28,
      clearcoat: 0.4,
    });
    const pedBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.15, 0.36), pedBodyMat);
    pedBody.position.y = 1.12;
    pedBody.castShadow = true;
    pedBody.receiveShadow = true;
    pedestal.add(pedBody);

    const pedLedMat = new THREE.MeshStandardMaterial({
      color: 0x2ee68a,
      emissive: 0x2ee68a,
      emissiveIntensity: 2.8,
    });
    for (const sx of [-0.315, 0.315]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.88, 0.06), pedLedMat);
      strip.position.set(sx, 1.16, 0.08);
      pedestal.add(strip);
    }
    const topLed = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, 0.38), pedLedMat);
    topLed.position.set(0, 2.21, 0);
    pedestal.add(topLed);

    // OLED live Canvas screen on pedestal front (-Z faces vehicle & camera)
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 256;
    screenCanvas.height = 384;
    const screenCtx = screenCanvas.getContext("2d")!;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    drawChargerScreen(screenCtx, { kw: 142.4, soc: 64, connected: true, mode: "car" });
    screenTex.needsUpdate = true;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.62),
      new THREE.MeshBasicMaterial({ map: screenTex }),
    );
    screenMesh.position.set(0, 1.48, 0.184);
    pedestal.add(screenMesh);

    const screenBack = screenMesh.clone();
    screenBack.position.set(0, 1.48, -0.184);
    screenBack.rotation.y = Math.PI;
    pedestal.add(screenBack);

    // Holster dock on pedestal left side
    const holsterLocal = new THREE.Vector3(-0.34, 1.12, -0.02);
    const holster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0x0b121b, roughness: 0.4 }),
    );
    holster.rotation.z = Math.PI / 2;
    holster.position.copy(holsterLocal);
    pedestal.add(holster);

    scene.add(pedestal);
    pedestal.updateMatrixWorld(true);

    const cableOrigin = new THREE.Vector3(-0.33, 0.92, -0.04).applyMatrix4(pedestal.matrixWorld);
    const holsterWorld = holsterLocal.clone().applyMatrix4(pedestal.matrixWorld);

    // Build both vehicles
    const car = createElectricCar();
    car.group.position.set(-0.25, 0, -0.05);
    scene.add(car.group);

    const bike = createElectricBike();
    bike.group.position.set(0.25, 0, 0.45);
    bike.group.visible = false;
    scene.add(bike.group);

    // Sculpted CCS2 / Type-2 Connector Plug
    const plugGroup = new THREE.Group();
    const plugMat = new THREE.MeshStandardMaterial({ color: 0x161d26, metalness: 0.45, roughness: 0.38 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.24, 20), plugMat);
    barrel.rotation.x = Math.PI / 2;
    plugGroup.add(barrel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.26), plugMat);
    handle.position.set(0, -0.04, 0.16);
    handle.rotation.x = 0.28;
    plugGroup.add(handle);
    const plugLedMat = new THREE.MeshStandardMaterial({ color: 0x2ee68a, emissive: 0x2ee68a, emissiveIntensity: 3 });
    const plugLed = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.013, 12, 24), plugLedMat);
    plugLed.position.z = -0.08;
    plugGroup.add(plugLed);
    scene.add(plugGroup);

    // Expanding dock shockwave ring
    const shockRingMat = new THREE.MeshBasicMaterial({
      color: 0x2ee68a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 12, 32), shockRingMat);
    scene.add(shockRing);

    // Dynamic Energy Cable + Pulsing Energy Beads
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0x0e1922,
      emissive: 0x0a3b2c,
      emissiveIntensity: 0.8,
      roughness: 0.42,
      metalness: 0.3,
    });
    let currentCurve = new THREE.CatmullRomCurve3([cableOrigin, cableOrigin.clone().add(new THREE.Vector3(0, -0.3, 0)), holsterWorld]);
    let cableGeo = new THREE.TubeGeometry(currentCurve, 28, 0.032, 10, false);
    const cableMesh = new THREE.Mesh(cableGeo, cableMat);
    cableMesh.castShadow = true;
    scene.add(cableMesh);

    const pulseCount = 7;
    const pulseGeo = new THREE.SphereGeometry(0.048, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0x5cf5ab, transparent: true, opacity: 0.95 });
    const pulses: THREE.Mesh[] = [];
    for (let i = 0; i < pulseCount; i++) {
      const p = new THREE.Mesh(pulseGeo, pulseMat);
      scene.add(p);
      pulses.push(p);
    }

    // Floating ambient energy particles
    const particleCount = 60;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.6 + Math.random() * 3.8;
      const a = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = 0.25 + Math.random() * 2.8;
      pPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x2ee68a, size: 0.045, transparent: true, opacity: 0.45 }),
    );
    scene.add(particles);

    // Reveal canvas cleanly
    const readyTimer = requestAnimationFrame(() => setWebglReady(true));

    // Animation loop state
    let connectT = 1; // 0 = holstered, 1 = plugged in
    let wasDocked = true;
    let shockAge = 99;
    let lastTime = performance.now();
    let lastScreenUpdate = 0;
    let lastHudUpdate = 0;
    let disposed = false;
    let rafId = 0;
    const lastPlugPos = new THREE.Vector3();

    const targetPos = new THREE.Vector3();
    const mid1 = new THREE.Vector3();
    const mid2 = new THREE.Vector3();
    const plugAnchor = new THREE.Vector3();

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const activeVehicle = s.mode === "car" ? car : bike;
      car.group.visible = s.mode === "car";
      bike.group.visible = s.mode === "bike";

      activeVehicle.group.updateMatrixWorld(true);
      const portWorld = activeVehicle.portLocal.clone().applyMatrix4(activeVehicle.group.matrixWorld);

      // Smooth plug-in / unplug transition
      const goalT = s.plugged ? 1 : 0;
      connectT += (goalT - connectT) * Math.min(1, dt * 3.4);
      const easedT = connectT < 0.5 ? 2 * connectT * connectT : 1 - Math.pow(-2 * connectT + 2, 2) / 2;

      const isDocked = connectT > 0.96 && s.plugged;
      if (isDocked && !wasDocked) {
        shockAge = 0;
      }
      wasDocked = isDocked;

      // Interpolate connector plug position with gentle arc lift
      targetPos.lerpVectors(holsterWorld, portWorld, easedT);
      targetPos.y += Math.sin(easedT * Math.PI) * 0.28;
      plugGroup.position.copy(targetPos);

      // Aim plug straight into port when plugged in, or toward holster
      plugGroup.rotation.set(0, THREE.MathUtils.lerp(-0.45, 0, easedT), 0);

      // Update cable geometry only when endpoints move
      if (plugGroup.position.distanceToSquared(lastPlugPos) > 0.00001 || cableGeo === null) {
        lastPlugPos.copy(plugGroup.position);
        plugAnchor.copy(plugGroup.position).add(new THREE.Vector3(0, -0.05, 0.26));
        mid1.lerpVectors(cableOrigin, plugAnchor, 0.34);
        mid1.y = Math.max(0.14, Math.min(cableOrigin.y, plugAnchor.y) - 0.58);
        mid2.lerpVectors(cableOrigin, plugAnchor, 0.72);
        mid2.y = Math.max(0.12, Math.min(cableOrigin.y, plugAnchor.y) - 0.52);

        currentCurve = new THREE.CatmullRomCurve3([cableOrigin, mid1, mid2, plugAnchor]);
        const oldGeo = cableGeo;
        cableGeo = new THREE.TubeGeometry(currentCurve, 28, 0.032, 10, false);
        cableMesh.geometry = cableGeo;
        oldGeo.dispose();
      }

      // Live SOC & kW simulation
      if (isDocked) {
        s.soc += SPECS[s.mode].ratePerSec * dt;
        if (s.soc > 99) s.soc = 22;
        const taper = s.soc > 80 ? 1 - ((s.soc - 80) / 25) * 0.45 : 1;
        s.kw = SPECS[s.mode].maxKw * taper + Math.sin(now * 0.004) * (s.mode === "car" ? 2.4 : 0.3);
      } else {
        s.kw = Math.max(0, s.kw - dt * 120);
      }

      // Breathing glow & pulse beads along cable
      const pulseWave = 0.5 + 0.5 * Math.sin(now * 0.005);
      emeraldLight.intensity = isDocked ? 4.2 + pulseWave * 1.9 : 1.1;
      pedLedMat.emissiveIntensity = isDocked ? 2.4 + pulseWave * 1.4 : 0.9;
      pedLedMat.color.setHex(isDocked ? 0x2ee68a : 0x38bdf8);
      pedLedMat.emissive.setHex(isDocked ? 0x2ee68a : 0x38bdf8);

      activeVehicle.portHaloMat.emissiveIntensity = isDocked ? 2.4 + pulseWave * 2.1 : 0.9;
      activeVehicle.portHaloMat.color.setHex(isDocked ? 0x2ee68a : 0x94a3b8);
      activeVehicle.portHaloMat.emissive.setHex(isDocked ? 0x2ee68a : 0x64748b);
      plugLedMat.emissiveIntensity = isDocked ? 2.6 + pulseWave * 2.0 : 0.7;

      const socScale = Math.max(0.08, s.soc / 100);
      activeVehicle.chargeStrip.scale.x = socScale;
      activeVehicle.chargeStripMat.emissiveIntensity = isDocked ? 2.0 + pulseWave * 1.4 : 0.45;
      activeVehicle.underglowMat.opacity = isDocked ? 0.08 + pulseWave * 0.05 : 0.025;

      cableMat.emissive.setHex(isDocked ? 0x188f63 : 0x051018);
      cableMat.emissiveIntensity = isDocked ? 0.8 + pulseWave * 0.45 : 0.1;

      for (let i = 0; i < pulses.length; i++) {
        const mesh = pulses[i];
        mesh.visible = isDocked && !prefersReduced;
        if (mesh.visible) {
          const t = ((now * 0.00072 + i / pulses.length) % 1 + 1) % 1;
          currentCurve.getPointAt(t, mesh.position);
          const sScale = 0.7 + Math.sin(t * Math.PI) * 0.55;
          mesh.scale.setScalar(sScale);
        }
      }

      // Dock shockwave burst
      if (shockAge < 0.85) {
        shockAge += dt;
        const p = shockAge / 0.85;
        shockRing.visible = true;
        shockRing.position.copy(portWorld).add(new THREE.Vector3(0, 0, 0.03));
        shockRing.scale.setScalar(0.7 + p * 3.1);
        shockRingMat.opacity = (1 - p) * 0.9;
      } else {
        shockRing.visible = false;
      }

      // Gently drift ambient dust particles
      if (!prefersReduced) {
        particles.rotation.y += dt * 0.05;
        ringOuter.rotation.z += dt * 0.08;
      }

      // Update OLED Canvas screen & React telemetry HUD (~5-6 times/sec for silky perf)
      if (now - lastScreenUpdate > 160) {
        lastScreenUpdate = now;
        drawChargerScreen(screenCtx, { kw: s.kw, soc: s.soc, connected: isDocked, mode: s.mode });
        screenTex.needsUpdate = true;
      }
      if (now - lastHudUpdate > 240) {
        lastHudUpdate = now;
        setSoc(Math.round(s.soc));
        setKw(Number(s.kw.toFixed(1)));
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(readyTimer);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      screenTex.dispose();
      cableGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const spec = SPECS[mode];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[26px] border border-white/12 bg-[#061220] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)]",
        className,
      )}
    >
      {/* Photorealistic poster underneath while WebGL mounts / fallback */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={spec.poster}
        alt={`${spec.label} charging at an EV CONNECT station`}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
          webglReady ? "opacity-0" : "opacity-80",
        )}
      />

      {/* Ambient radial lighting backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_42%,rgba(46,230,138,0.16),transparent_50%),radial-gradient(circle_at_24%_75%,rgba(24,215,255,0.12),transparent_48%)]"
      />

      {/* WebGL Canvas mount */}
      <div ref={mountRef} className="relative h-[400px] w-full cursor-grab active:cursor-grabbing sm:h-[470px] lg:h-[520px]" />

      {/* Top Controls Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/15 bg-navy-deep/75 p-1 backdrop-blur-xl">
          {(["car", "bike"] as const).map((m) => {
            const Icon = m === "car" ? Car : Bike;
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-electric to-cyan-glow text-navy shadow-[0_4px_16px_-4px_rgba(46,230,138,0.75)]"
                    : "text-white/75 hover:text-white",
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {m === "car" ? "EV Car" : "E-Bike"}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPlugged((p) => !p)}
          className={cn(
            "pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold backdrop-blur-xl transition-all duration-200",
            plugged
              ? "border-electric/45 bg-electric/15 text-electric hover:bg-electric/25"
              : "border-white/20 bg-white/10 text-white hover:border-electric/40 hover:bg-white/15",
          )}
        >
          {plugged ? <Unplug aria-hidden className="size-3.5" /> : <PlugZap aria-hidden className="size-3.5" />}
          {plugged ? "Unplug Cable" : "Connect Charger"}
        </button>
      </div>

      {/* Bottom Live Telemetry HUD */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-5 sm:bottom-5">
        <div className="glass-dark flex min-w-[235px] flex-col gap-2 rounded-2xl px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/70">
              <span
                className={cn(
                  "size-2 rounded-full",
                  plugged ? "animate-pulse-ring bg-electric text-electric" : "bg-sky-400",
                )}
              />
              {plugged ? "Charging Active" : "Ready to Plug"}
            </span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-glow">
              {spec.connector}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4 tabular-nums">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              {soc}<span className="text-sm font-semibold text-white/60">%</span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-electric">
              <Zap aria-hidden className="size-3.5 fill-electric" />
              {kw.toFixed(1)} kW
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-electric to-cyan-glow transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(4, soc))}%` }}
            />
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-navy-deep/65 px-3 py-1.5 text-[11px] font-semibold text-white/65 backdrop-blur-md sm:inline-flex">
          <Rotate3d aria-hidden className="size-3.5 text-electric" />
          Interactive 3D · Drag to rotate
        </div>
      </div>
    </div>
  );
}
