import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { HardwareHotspot } from '../types/ahadex';

export type CameraViewMode = 'hero' | 'front' | 'rear' | 'internals';

interface SmartphoneScene3DProps {
  mode?: 'hero' | 'explorer';
  initialView?: CameraViewMode;
  finishHex?: string;
  hotspots?: HardwareHotspot[];
  selectedHotspotId?: string | null;
  onSelectHotspot?: (hotspotId: string) => void;
  fallbackImage: string;
  fallbackAlt: string;
  heightClass?: string;
}

const VIEW_PRESETS: Record<
  CameraViewMode,
  { pos: [number, number, number]; target: [number, number, number]; explode: number }
> = {
  hero: { pos: [2.9, 0.65, 5.5], target: [0, -0.02, 0], explode: 0 },
  front: { pos: [0.18, 0.06, 5.8], target: [0, 0, 0], explode: 0 },
  rear: { pos: [-0.28, 0.16, -5.8], target: [0, 0.02, 0], explode: 0 },
  internals: { pos: [3.9, 0.65, 4.9], target: [0, 0.0, 0], explode: 1 },
};

function createScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep studio obsidian glass base
    const grad = ctx.createLinearGradient(0, 0, 512, 1024);
    grad.addColorStop(0, '#040914');
    grad.addColorStop(0.38, '#081834');
    grad.addColorStop(0.72, '#0a2247');
    grad.addColorStop(1, '#040811');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Realistic angled softbox specular reflection sweep across OLED glass
    const sweep = ctx.createLinearGradient(0, 80, 512, 740);
    sweep.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sweep.addColorStop(0.42, 'rgba(148, 197, 255, 0.14)');
    sweep.addColorStop(0.5, 'rgba(226, 232, 240, 0.22)');
    sweep.addColorStop(0.58, 'rgba(56, 189, 248, 0.10)');
    sweep.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle deep cobalt optical depth glow
    const radial = ctx.createRadialGradient(310, 440, 30, 260, 480, 390);
    radial.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    radial.addColorStop(0.5, 'rgba(37, 99, 235, 0.10)');
    radial.addColorStop(1, 'rgba(4, 9, 20, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle precision punch-hole front camera
    ctx.fillStyle = '#02040a';
    ctx.beginPath();
    ctx.arc(256, 48, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,116,139,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner optical lens tint dot
    ctx.fillStyle = 'rgba(30, 64, 175, 0.6)';
    ctx.beginPath();
    ctx.arc(256, 48, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 112 + Math.floor(Math.sin(y * 0.8) * 10 + (Math.random() - 0.5) * 26);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBatteryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 32px monospace';
    ctx.fillText('LI-ION DUAL CELL', 52, 110);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px monospace';
    ctx.fillText('TYP. 6000 mAh / 23.2 Wh', 52, 160);
    ctx.fillText('NOM. 3.87V  MAX 4.48V', 52, 205);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fillRect(52, 250, 408, 4);
    ctx.fillStyle = '#64748b';
    ctx.font = '400 20px monospace';
    ctx.fillText('SILICON-CARBON ANODE PACK', 52, 300);
    ctx.fillText('THERMAL SENSOR INTEGRATED', 52, 336);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.28)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function SmartphoneScene3D({
  mode = 'hero',
  initialView = mode === 'hero' ? 'hero' : 'rear',
  finishHex = '#1b2230',
  hotspots = [],
  selectedHotspotId = null,
  onSelectHotspot,
  fallbackImage,
  fallbackAlt,
  heightClass = mode === 'hero' ? 'h-[400px] md:h-[520px]' : 'h-[420px] md:h-[500px]',
}: SmartphoneScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const [viewMode, setViewMode] = useState<CameraViewMode>(initialView);
  const [dockOpen, setDockOpen] = useState(mode === 'explorer');
  const [projectedHotspots, setProjectedHotspots] = useState<
    { id: string; x: number; y: number; visible: boolean; label: string }[]
  >([]);

  const targetViewRef = useRef<CameraViewMode>(initialView);
  const transitionActiveRef = useRef(false);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const hotspotsRef = useRef(hotspots);
  hotspotsRef.current = hotspots;
  const finishHexRef = useRef(finishHex);
  finishHexRef.current = finishHex;
  const backGlassMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const frameMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  useEffect(() => {
    targetViewRef.current = viewMode;
    transitionActiveRef.current = true;
    triggerRenderRef.current?.();
  }, [viewMode]);

  useEffect(() => {
    if (backGlassMatRef.current) {
      backGlassMatRef.current.color.set(finishHex);
    }
    if (frameMatRef.current) {
      const c = new THREE.Color(finishHex).offsetHSL(0, 0, 0.16);
      frameMatRef.current.color.copy(c);
    }
    triggerRenderRef.current?.();
  }, [finishHex]);

  useEffect(() => {
    if (selectedHotspotId && hotspots.length > 0) {
      const hs = hotspots.find((h) => h.id === selectedHotspotId);
      if (hs && hs.view !== viewMode) {
        setViewMode(hs.view);
      }
    }
  }, [selectedHotspotId, hotspots]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || 500, mount.clientHeight || 460);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      (mount.clientWidth || 500) / Math.max(1, mount.clientHeight || 460),
      0.1,
      50,
    );
    const preset = VIEW_PRESETS[targetViewRef.current];
    camera.position.set(...preset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 10.0;
    controls.target.set(...preset.target);
    controls.update();

    // 3-Point Warm/Cool Studio Lighting
    const hemi = new THREE.HemisphereLight(0xdcebff, 0x0f172a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4.5, 5.5, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.5);
    rimLight.position.set(-4.2, 2.5, -3.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    fillLight.position.set(-3.0, -1.5, 3.5);
    scene.add(fillLight);

    // Procedural Textures
    const screenTex = createScreenTexture();
    const brushedBump = createBrushedMetalTexture();
    const batteryTex = createBatteryTexture();
    const shadowTex = createRadialShadowTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    screenTex.anisotropy = maxAniso;
    batteryTex.anisotropy = maxAniso;

    // Materials
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finishHexRef.current).offsetHSL(0, 0, 0.16),
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: brushedBump,
      bumpScale: 0.004,
      clearcoat: 0.25,
    });
    frameMatRef.current = frameMat;

    const backGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finishHexRef.current),
      metalness: 0.18,
      roughness: 0.42,
      clearcoat: 0.65,
      clearcoatRoughness: 0.26,
    });
    backGlassMatRef.current = backGlassMat;

    const screenGlassMat = new THREE.MeshPhysicalMaterial({
      map: screenTex,
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      emissive: 0x0b1d3a,
      emissiveIntensity: 0.35,
    });

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x05080f,
      roughness: 0.15,
      metalness: 0.2,
    });

    const lensRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.96,
      roughness: 0.18,
    });

    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.1,
      roughness: 0.04,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.35,
      ior: 1.77,
    });

    const copperMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9834f,
      metalness: 0.92,
      roughness: 0.26,
      bumpMap: brushedBump,
      bumpScale: 0.006,
    });

    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0d261d,
      roughness: 0.58,
      metalness: 0.25,
    });

    const chipMat = new THREE.MeshStandardMaterial({
      color: 0x262d38,
      roughness: 0.32,
      metalness: 0.72,
    });

    const batteryMat = new THREE.MeshStandardMaterial({
      map: batteryTex,
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.15,
    });

    // Build Composite Multi-Part Smartphone
    const phoneRoot = new THREE.Group();
    scene.add(phoneRoot);

    const chassisShape = createRoundedRectShape(1.42, 2.94, 0.2);
    const frameGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 5,
    });
    frameGeo.center();
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.castShadow = !isSoftwareGl;
    phoneRoot.add(frameMesh);

    // Side tactile buttons (power + volume rocker)
    const btnGeo = new THREE.BoxGeometry(0.032, 0.32, 0.06);
    const volBtn = new THREE.Mesh(btnGeo, frameMat);
    volBtn.position.set(0.735, 0.52, 0);
    phoneRoot.add(volBtn);

    const pwrBtnGeo = new THREE.BoxGeometry(0.032, 0.2, 0.06);
    const pwrBtn = new THREE.Mesh(pwrBtnGeo, frameMat);
    pwrBtn.position.set(0.735, 0.12, 0);
    phoneRoot.add(pwrBtn);

    // USB-C port detail on bottom
    const usbGeo = new THREE.BoxGeometry(0.24, 0.025, 0.055);
    const usbMesh = new THREE.Mesh(usbGeo, bezelMat);
    usbMesh.position.set(0, -1.495, 0);
    phoneRoot.add(usbMesh);

    // Front Display Assembly Group (slides forward when exploded)
    const frontGroup = new THREE.Group();
    const bezelShape = createRoundedRectShape(1.36, 2.86, 0.17);
    const bezelGeo = new THREE.ShapeGeometry(bezelShape, 24);
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = 0.098;
    frontGroup.add(bezelMesh);

    const screenGeo = new THREE.PlaneGeometry(1.26, 2.74);
    const screenMesh = new THREE.Mesh(screenGeo, screenGlassMat);
    screenMesh.position.z = 0.102;
    frontGroup.add(screenMesh);
    phoneRoot.add(frontGroup);

    // Internal Hardware Layer (revealed in Internals view)
    const internalsGroup = new THREE.Group();
    const batteryMesh = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.32, 0.055), batteryMat);
    batteryMesh.position.set(0.04, -0.45, -0.01);
    internalsGroup.add(batteryMesh);

    const pcbMesh = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.02, 0.035), pcbMat);
    pcbMesh.position.set(-0.02, 0.84, 0.015);
    internalsGroup.add(pcbMesh);

    const socMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.025), chipMat);
    socMesh.position.set(-0.26, 0.88, 0.04);
    internalsGroup.add(socMesh);

    // Brushed Copper Vapor Chamber Cooling Plate
    const vcShape = createRoundedRectShape(0.86, 1.18, 0.08);
    const vcGeo = new THREE.ExtrudeGeometry(vcShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    vcGeo.center();
    const vcMesh = new THREE.Mesh(vcGeo, copperMat);
    vcMesh.position.set(0.06, 0.44, -0.02);
    internalsGroup.add(vcMesh);

    // SMD Capacitor Array using InstancedMesh
    const smdGeo = new THREE.BoxGeometry(0.032, 0.018, 0.015);
    const smdMat = new THREE.MeshStandardMaterial({ color: 0xc2b280, metalness: 0.65, roughness: 0.35 });
    const smdCount = 36;
    const smdInst = new THREE.InstancedMesh(smdGeo, smdMat, smdCount);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        dummy.position.set(0.08 + c * 0.075, 0.56 + r * 0.1, 0.038);
        dummy.updateMatrix();
        smdInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    smdInst.instanceMatrix.needsUpdate = true;
    smdInst.computeBoundingSphere();
    internalsGroup.add(smdInst);
    phoneRoot.add(internalsGroup);

    // Rear Glass & Camera Island Group (slides back when exploded)
    const rearGroup = new THREE.Group();
    const backShape = createRoundedRectShape(1.36, 2.86, 0.17);
    const backGeo = new THREE.ShapeGeometry(backShape, 24);
    backGeo.rotateY(Math.PI);
    const backMesh = new THREE.Mesh(backGeo, backGlassMat);
    backMesh.position.z = -0.098;
    rearGroup.add(backMesh);

    // Raised Machined Camera Island
    const islandShape = createRoundedRectShape(0.62, 0.68, 0.12);
    const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    islandGeo.center();
    const islandMesh = new THREE.Mesh(islandGeo, frameMat);
    islandMesh.position.set(-0.29, 0.96, -0.125);
    rearGroup.add(islandMesh);

    // Triple Optical Lenses
    const lensOffsets: [number, number, number][] = [
      [-0.43, 1.1, -0.16],
      [-0.43, 0.81, -0.16],
      [-0.14, 0.96, -0.16],
    ];
    const ringGeo = new THREE.CylinderGeometry(0.115, 0.122, 0.04, 32);
    ringGeo.rotateX(Math.PI / 2);
    const glassGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.025, 28);
    glassGeo.rotateX(Math.PI / 2);
    const coreGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.028, 20);
    coreGeo.rotateX(Math.PI / 2);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x0b3a66, metalness: 0.8, roughness: 0.08 });

    lensOffsets.forEach(([x, y, z]) => {
      const ring = new THREE.Mesh(ringGeo, lensRingMat);
      ring.position.set(x, y, z);
      rearGroup.add(ring);

      const optic = new THREE.Mesh(glassGeo, lensGlassMat);
      optic.position.set(x, y, z - 0.012);
      rearGroup.add(optic);

      const inner = new THREE.Mesh(coreGeo, coreMat);
      inner.position.set(x, y, z - 0.014);
      rearGroup.add(inner);
    });

    // Flash ring
    const flashGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.015, 20);
    flashGeo.rotateX(Math.PI / 2);
    const flashMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, emissive: 0x453e25, emissiveIntensity: 0.25 });
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.set(-0.14, 1.15, -0.155);
    rearGroup.add(flash);
    phoneRoot.add(rearGroup);

    // Subtle Grounded Contact Shadow
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);

    // Reusable scratch vectors (Zero GC in render loop)
    const _targetPos = new THREE.Vector3(...preset.pos);
    const _targetLook = new THREE.Vector3(...preset.target);
    const _projVec = new THREE.Vector3();
    let explodeAmount = preset.explode;
    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastHudUpdate = 0;

    const updateHotspotProjection = (force = false) => {
      const hsList = hotspotsRef.current;
      if (hsList.length === 0) return;
      const now = performance.now();
      if (!force && now - lastHudUpdate < 110) return;
      lastHudUpdate = now;

      const w = mount.clientWidth || 500;
      const h = mount.clientHeight || 460;
      const currentMode = targetViewRef.current;
      const next = hsList.map((hs) => {
        _projVec.set(hs.position[0], hs.position[1], hs.position[2]);
        if (hs.view === 'rear') _projVec.z -= explodeAmount * 0.52;
        if (hs.view === 'front') _projVec.z += explodeAmount * 0.52;
        _projVec.project(camera);
        const isCurrentLayer = hs.view === currentMode || currentMode === 'internals' && hs.view === 'internals';
        const onScreen = _projVec.z > -1 && _projVec.z < 1 && Math.abs(_projVec.x) <= 1.05 && Math.abs(_projVec.y) <= 1.05;
        return {
          id: hs.id,
          label: hs.label,
          x: (_projVec.x * 0.5 + 0.5) * w,
          y: (-_projVec.y * 0.5 + 0.5) * h,
          visible: isCurrentLayer && onScreen,
        };
      });
      setProjectedHotspots(next);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush?.();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter?.(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync?.(sync);
          frameId = window.setTimeout(cb, 65);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;

        let needsMore = false;
        const p = VIEW_PRESETS[targetViewRef.current];
        if (transitionActiveRef.current) {
          _targetPos.set(...p.pos);
          _targetLook.set(...p.target);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, dt);
          explodeAmount = THREE.MathUtils.damp(explodeAmount, p.explode, 5.5, dt);

          const distPos = camera.position.distanceTo(_targetPos);
          const distExp = Math.abs(explodeAmount - p.explode);
          if (distPos > 0.02 || distExp > 0.01) {
            needsMore = true;
          } else {
            transitionActiveRef.current = false;
            explodeAmount = p.explode;
          }
        }

        frontGroup.position.z = explodeAmount * 0.62;
        rearGroup.position.z = -explodeAmount * 0.62;
        phoneRoot.rotation.y = mode === 'hero' && targetViewRef.current === 'hero' ? -0.18 : 0;

        controls.update();
        renderer.render(scene, camera);
        updateHotspotProjection(!needsMore);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    triggerRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (disposed || !mount) return;
      const w = Math.max(100, mount.clientWidth);
      const h = Math.max(100, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(mount);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      ro.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      screenTex.dispose();
      brushedBump.dispose();
      batteryTex.dispose();
      shadowTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [mode]);

  if (webglError) {
    return (
      <div className={`relative w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 ${heightClass}`}>
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-xs text-slate-200">
          Interactive 3D view unavailable on this device. Showing studio hardware photography instead.
        </div>
      </div>
    );
  }

  const controlsList: { id: CameraViewMode; label: string }[] = [
    ...(mode === 'hero' ? [{ id: 'hero' as CameraViewMode, label: 'Studio' }] : []),
    { id: 'front', label: 'Front' },
    { id: 'rear', label: 'Rear' },
    { id: 'internals', label: 'Internals' },
  ];

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-b from-slate-200/70 via-slate-100 to-slate-200/50 dark:from-[#0C1426] dark:via-[#081020] dark:to-[#060B16] border border-slate-200 dark:border-slate-800/80 ${heightClass}`}
      data-testid={mode === 'hero' ? 'hero-3d-viewer' : 'article-3d-viewer'}
      data-view={viewMode}
    >
      {/* Dedicated isolated mount node for WebGL canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top corner interaction cue */}
      <div className="pointer-events-none absolute left-4 top-4 text-xs text-slate-600 dark:text-slate-400">
        Drag to rotate · Scroll to zoom
      </div>

      {/* Projected 3D Hotspot Markers (solid fills, zero backdrop-blur over WebGL) */}
      {projectedHotspots.map((hs) =>
        hs.visible ? (
          <button
            key={hs.id}
            type="button"
            onClick={() => onSelectHotspot?.(hs.id)}
            style={{ transform: `translate(-50%, -50%) translate(${hs.x}px, ${hs.y}px)` }}
            className={`absolute left-0 top-0 z-10 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors border ${
              selectedHotspotId === hs.id
                ? 'bg-blue-600 text-white border-blue-400 shadow-lg'
                : 'bg-[#0B1221]/92 text-slate-100 border-slate-600 hover:border-blue-400 hover:bg-blue-950'
            }`}
          >
            {hs.label}
          </button>
        ) : null,
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="mb-1 flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-[#0C1426]/95 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          {dockOpen ? 'Hide Controls' : '3D Controls'}
        </button>

        {dockOpen ? (
          <div className="flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-white/95 dark:bg-[#0C1426]/95 p-1 shadow-lg">
            {controlsList.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setViewMode(btn.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === btn.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {btn.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setViewMode(initialView)}
              aria-label="Reset 3D camera"
              className="rounded-md p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
