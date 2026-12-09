import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Lang, LightingPreset, ProductCatalogItem, ThemeMode, ViewerMode } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ResilientImage } from '../ResilientImage';
import { SkeletonShimmerBox } from '../ui/MotionWrapper';

interface ProductViewerProps {
  productId: ProductCatalogItem['id'];
  finishId: string;
  finishHex: string;
  finishFilterCss: string;
  fallbackImageUrl: string;
  fallbackTitle: string;
  lang: Lang;
  theme: ThemeMode;
  reducedMotion: boolean;
  viewerMode: ViewerMode;
  lightingPreset?: LightingPreset;
  angleDeg?: number;
  tiltXDeg?: number;
  zoomScale?: number;
  positionOffset?: [number, number, number];
  exploded?: boolean;
  scrollProgress?: number;
  lightSweep?: number;
  compactHero?: boolean;
  onUserInteract?: () => void;
}

const FINISH_COLORS: Record<string, { body: number; frame: number; accent: number }> = {
  natural: { body: 0xb0aba2, frame: 0xc2bdb4, accent: 0x8f8a80 },
  desert: { body: 0xc8a453, frame: 0xd4af37, accent: 0x9a7b1c },
  black: { body: 0x181a1f, frame: 0x262932, accent: 0xd4af37 },
  white: { body: 0xf0ede7, frame: 0xf7f5f1, accent: 0xc8b589 },
  'space-black': { body: 0x191b22, frame: 0x282b34, accent: 0xd4af37 },
  silver: { body: 0xdde1e7, frame: 0xeef1f5, accent: 0xb6bcc6 },
  'natural-ti': { body: 0xaeaaa2, frame: 0xc1bdb4, accent: 0x8f8b83 },
  'black-ti': { body: 0x191b20, frame: 0x282b33, accent: 0xd4af37 },
};

const LIGHTING_CONFIGS: Record<
  LightingPreset,
  {
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyColor: number;
    keyIntensity: number;
    rimColor: number;
    rimIntensity: number;
    softboxColor: number;
    softboxIntensity: number;
    baseKeyAngle: number;
  }
> = {
  marrakech: {
    hemiSky: 0xfff0c2,
    hemiGround: 0x1a150d,
    hemiIntensity: 0.9,
    keyColor: 0xffe49e,
    keyIntensity: 2.25,
    rimColor: 0xd4af37,
    rimIntensity: 1.75,
    softboxColor: 0xfff4d6,
    softboxIntensity: 2.5,
    baseKeyAngle: 0.65,
  },
  majorelle: {
    hemiSky: 0xe2e8f0,
    hemiGround: 0x090a0d,
    hemiIntensity: 0.78,
    keyColor: 0xf8fafc,
    keyIntensity: 1.95,
    rimColor: 0xfacc15,
    rimIntensity: 1.65,
    softboxColor: 0xf1f5f9,
    softboxIntensity: 2.35,
    baseKeyAngle: -0.55,
  },
  atlas: {
    hemiSky: 0xfde68a,
    hemiGround: 0x0a0908,
    hemiIntensity: 0.72,
    keyColor: 0xf59e0b,
    keyIntensity: 2.3,
    rimColor: 0xfef08a,
    rimIntensity: 1.6,
    softboxColor: 0xffedd5,
    softboxIntensity: 2.1,
    baseKeyAngle: 1.25,
  },
};

// Reusable math objects outside render loops
const _targetKeyColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, 'rgba(6, 7, 10, 0.55)');
  grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.14)');
  grad.addColorStop(1, 'rgba(6, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawDragonSilkWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const waveGrad = ctx.createLinearGradient(0, h * 0.85, w, h * 0.2);
  waveGrad.addColorStop(0, 'rgba(154, 123, 28, 0.15)');
  waveGrad.addColorStop(0.45, 'rgba(212, 175, 55, 0.72)');
  waveGrad.addColorStop(0.7, 'rgba(252, 231, 156, 0.92)');
  waveGrad.addColorStop(1, 'rgba(154, 123, 28, 0.2)');

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const x = u * w;
    const y = h * (0.76 - 0.32 * u) + Math.sin(u * 5.2) * (h * 0.09);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = waveGrad;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const x = u * w;
    const y = h * (0.78 - 0.3 * u) + Math.sin(u * 5.2 + 0.6) * (h * 0.1);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(252, 231, 156, 0.38)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function createIphoneScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep Obsidian Black backdrop with warm Gold aura
  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, '#050608');
  grad.addColorStop(0.55, '#12100B');
  grad.addColorStop(1, '#06070A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  const glow = ctx.createRadialGradient(256, 560, 20, 256, 560, 320);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.34)');
  glow.addColorStop(0.55, 'rgba(180, 130, 30, 0.14)');
  glow.addColorStop(1, 'rgba(5, 6, 8, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 1024);

  drawDragonSilkWave(ctx, 512, 1024);

  // Dynamic Island
  ctx.fillStyle = '#040507';
  ctx.beginPath();
  ctx.roundRect(178, 34, 156, 42, 21);
  ctx.fill();

  // Lock Screen Date & Time
  ctx.fillStyle = 'rgba(240, 208, 107, 0.9)';
  ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Casablanca · 22°', 256, 128);

  ctx.fillStyle = 'rgba(255, 250, 238, 0.96)';
  ctx.font = '700 124px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('09:41', 256, 244);

  // Gold Lock Screen Complications
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(176, 312, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 312, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(336, 312, 24, 0, Math.PI * 2);
  ctx.stroke();

  // Quick controls & Home bar
  ctx.fillStyle = 'rgba(212, 175, 55, 0.18)';
  ctx.beginPath();
  ctx.arc(92, 926, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(420, 926, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(247, 243, 232, 0.8)';
  ctx.beginPath();
  ctx.roundRect(170, 982, 172, 10, 5);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createMacScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, '#050609');
  grad.addColorStop(0.5, '#13100B');
  grad.addColorStop(1, '#08090D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  const orb = ctx.createRadialGradient(580, 320, 40, 580, 320, 360);
  orb.addColorStop(0, 'rgba(212, 175, 55, 0.34)');
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 1024, 640);

  drawDragonSilkWave(ctx, 1024, 640);

  // Menu bar
  ctx.fillStyle = 'rgba(8, 9, 13, 0.72)';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillStyle = '#F7F3E8';
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Finder   Fichier   Édition   Présentation   Fenêtre', 32, 23);

  // Floating glass window
  ctx.fillStyle = 'rgba(18, 20, 28, 0.78)';
  ctx.beginPath();
  ctx.roundRect(212, 128, 600, 360, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(242 + i * 22, 156, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#F7F3E8';
  ctx.font = '700 44px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MacBook Pro M4', 512, 294);
  ctx.font = '400 21px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = '#E5C158';
  ctx.fillText('Liquid Retina XDR · Apple Store Maroc', 512, 340);

  // Dock
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.roundRect(292, 566, 440, 52, 18);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createWatchFaceTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 620;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#040507';
  ctx.fillRect(0, 0, 512, 620);

  // Outer Wayfinder compass bezel ring in 24K Gold
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(256, 310, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(247, 243, 232, 0.34)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r1 = i % 5 === 0 ? 166 : 178;
    const r2 = 188;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r1, 310 + Math.sin(a) * r1);
    ctx.lineTo(256 + Math.cos(a) * r2, 310 + Math.sin(a) * r2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 310, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#E5C158';
  ctx.font = '600 21px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('31.63° N  7.98° W · ATLAS', 256, 174);

  ctx.fillStyle = '#F7F3E8';
  ctx.font = '700 86px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('09:41', 256, 336);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('ULTRA 2 · TOUBKAL 4167M', 256, 422);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

interface BuiltModel {
  root: THREE.Group;
  explodeParts: Array<{ obj: THREE.Object3D; basePos: THREE.Vector3; explodeOffset: THREE.Vector3 }>;
  lidPivot?: THREE.Group;
}

function buildIphoneModel(
  palette: { body: number; frame: number; accent: number },
  maxAniso: number
): BuiltModel {
  const root = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: palette.frame,
    metalness: 0.94,
    roughness: 0.18,
    anisotropy: 0.85,
    anisotropyRotation: 0.2,
    clearcoat: 0.25,
  });
  const backMat = new THREE.MeshPhysicalMaterial({
    color: palette.body,
    metalness: 0.16,
    roughness: 0.34,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    metalness: 0.88,
    roughness: 0.24,
  });

  // 1. Titanium Frame Chassis
  const frameShape = createRoundedRectShape(1.42, 2.94, 0.22);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 5,
  });
  frameGeo.center();
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  root.add(frameMesh);

  // 2. Internal Silicon Core Plate (A18 Pro gold die + copper MagSafe ring)
  const coreGroup = new THREE.Group();
  const coreShape = createRoundedRectShape(1.26, 2.74, 0.16);
  const coreGeo = new THREE.ExtrudeGeometry(coreShape, { depth: 0.036, bevelEnabled: false });
  coreGeo.center();
  const coreMesh = new THREE.Mesh(
    coreGeo,
    new THREE.MeshStandardMaterial({ color: 0x161c28, metalness: 0.78, roughness: 0.34 })
  );
  coreGroup.add(coreMesh);

  const chipMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: 0xd9a441,
      metalness: 0.95,
      roughness: 0.18,
      clearcoat: 0.5,
    })
  );
  chipMesh.position.set(-0.18, 0.36, 0.01);
  coreGroup.add(chipMesh);

  const magSafeCoil = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.03, 12, 42),
    new THREE.MeshPhysicalMaterial({ color: 0xb87333, metalness: 0.92, roughness: 0.22 })
  );
  magSafeCoil.position.set(0, -0.15, -0.022);
  coreGroup.add(magSafeCoil);
  root.add(coreGroup);

  // 3. Front Ceramic Shield OLED Screen Assembly
  const screenGroup = new THREE.Group();
  const bezelShape = createRoundedRectShape(1.36, 2.88, 0.19);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x050608,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.092;
  screenGroup.add(bezelMesh);

  const screenTex = createIphoneScreenTexture(maxAniso);
  const displayShape = createRoundedRectShape(1.28, 2.8, 0.16);
  const displayGeo = new THREE.ShapeGeometry(displayShape);
  const posAttr = displayGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + 0.64) / 1.28;
    uvs[i * 2 + 1] = (posAttr.getY(i) + 1.4) / 2.8;
  }
  displayGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    roughness: 0.1,
    metalness: 0.04,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.34,
  });
  const displayMesh = new THREE.Mesh(displayGeo, screenMat);
  displayMesh.position.z = 0.095;
  screenGroup.add(displayMesh);
  root.add(screenGroup);

  // 4. Back Frosted Glass + Glossy Emblem Medallion
  const backGroup = new THREE.Group();
  const backShape = createRoundedRectShape(1.36, 2.88, 0.19);
  const backGeo = new THREE.ShapeGeometry(backShape);
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -0.092;
  backGroup.add(backMesh);

  const magRingBack = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.35, 40),
    new THREE.MeshPhysicalMaterial({
      color: palette.frame,
      metalness: 0.6,
      roughness: 0.25,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  magRingBack.rotation.y = Math.PI;
  magRingBack.position.set(0, -0.08, -0.094);
  backGroup.add(magRingBack);
  root.add(backGroup);

  // 5. Pro Triple-Lens Sapphire Camera Plateau
  const cameraGroup = new THREE.Group();
  const bumpShape = createRoundedRectShape(0.64, 0.66, 0.15);
  const bumpGeo = new THREE.ExtrudeGeometry(bumpShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 4,
  });
  bumpGeo.center();
  const bumpMesh = new THREE.Mesh(bumpGeo, backMat);
  bumpMesh.position.set(0.3, 0.98, -0.122);
  cameraGroup.add(bumpMesh);

  const ringGeo = new THREE.TorusGeometry(0.115, 0.018, 14, 32);
  const lensGeo = new THREE.CylinderGeometry(0.102, 0.102, 0.044, 28);
  const innerOpticGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.048, 20);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x070d1f,
    metalness: 0.25,
    roughness: 0.04,
    clearcoat: 1.0,
    iridescence: 0.95,
    ior: 1.75,
  });
  const opticMat = new THREE.MeshPhysicalMaterial({
    color: 0x1034a6,
    metalness: 0.4,
    roughness: 0.05,
    clearcoat: 1.0,
  });
  const lensOffsets: [number, number][] = [
    [0.44, 1.13],
    [0.44, 0.83],
    [0.15, 0.98],
  ];
  for (const [lx, ly] of lensOffsets) {
    const ring = new THREE.Mesh(ringGeo, frameMat);
    ring.position.set(lx, ly, -0.166);
    cameraGroup.add(ring);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(lx, ly, -0.148);
    cameraGroup.add(lens);

    const innerOptic = new THREE.Mesh(innerOpticGeo, opticMat);
    innerOptic.rotation.x = Math.PI / 2;
    innerOptic.position.set(lx, ly, -0.152);
    cameraGroup.add(innerOptic);
  }

  // Flash + LiDAR
  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.35 })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(0.15, 1.18, -0.145);
  const lidar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.02, 18),
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.12 })
  );
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(0.15, 0.78, -0.145);
  cameraGroup.add(flash, lidar);
  root.add(cameraGroup);

  // 6. Side Hardware Buttons (Action, Volume, Power, Camera Control)
  const btnGeo = new THREE.BoxGeometry(0.032, 0.22, 0.05);
  const volUp = new THREE.Mesh(btnGeo, accentMat);
  volUp.position.set(-0.735, 0.55, 0);
  const volDown = new THREE.Mesh(btnGeo, accentMat);
  volDown.position.set(-0.735, 0.25, 0);
  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.05), accentMat);
  actionBtn.position.set(-0.735, 0.82, 0);
  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.05), accentMat);
  powerBtn.position.set(0.735, 0.42, 0);
  const camControlBtn = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.26, 0.046), accentMat);
  camControlBtn.position.set(0.734, -0.46, 0);
  root.add(volUp, volDown, actionBtn, powerBtn, camControlBtn);

  return {
    root,
    explodeParts: [
      { obj: screenGroup, basePos: screenGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.78) },
      { obj: frameMesh, basePos: frameMesh.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.22) },
      { obj: coreGroup, basePos: coreGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, -0.12) },
      { obj: backGroup, basePos: backGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, -0.52) },
      { obj: cameraGroup, basePos: cameraGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, -0.94) },
    ],
  };
}

function buildMacbookModel(
  palette: { body: number; frame: number; accent: number },
  maxAniso: number
): BuiltModel {
  const root = new THREE.Group();
  const aluMat = new THREE.MeshPhysicalMaterial({
    color: palette.body,
    metalness: 0.92,
    roughness: 0.22,
    anisotropy: 0.75,
    clearcoat: 0.18,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x15171c,
    metalness: 0.12,
    roughness: 0.52,
  });

  // 1. Unibody Lower Base + Thermal Internals
  const baseGroup = new THREE.Group();
  const baseShape = createRoundedRectShape(3.04, 2.12, 0.14);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.105,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 4,
  });
  baseGeo.center();
  const baseMesh = new THREE.Mesh(baseGeo, aluMat);
  baseMesh.rotation.x = -Math.PI / 2;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseGroup.add(baseMesh);

  // Subtle Keyboard Backlight Underlay
  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.26, 0.92),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.28 })
  );
  backlightPlane.rotation.x = -Math.PI / 2;
  backlightPlane.position.set(0, 0.068, -0.26);
  baseGroup.add(backlightPlane);

  // Trackpad
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.012, 0.72),
    new THREE.MeshPhysicalMaterial({
      color: palette.accent,
      metalness: 0.38,
      roughness: 0.2,
      clearcoat: 0.45,
    })
  );
  trackpad.position.set(0, 0.066, 0.56);
  baseGroup.add(trackpad);

  // InstancedMesh Keyboard Keys (60 keys)
  const keyGeo = new THREE.BoxGeometry(0.145, 0.02, 0.12);
  const keyInst = new THREE.InstancedMesh(keyGeo, darkMat, 60);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 12; c++) {
      dummy.position.set(-0.99 + c * 0.18, 0.072, -0.58 + r * 0.15);
      dummy.updateMatrix();
      keyInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  keyInst.instanceMatrix.needsUpdate = true;
  keyInst.computeBoundingSphere();
  baseGroup.add(keyInst);
  baseGroup.position.y = -0.35;
  root.add(baseGroup);

  // 2. Internal M4 Pro Die & Dual Fans (Exploded Layer)
  const internalGroup = new THREE.Group();
  const soc = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.04, 0.55),
    new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 0.92, roughness: 0.18 })
  );
  const fanGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.035, 24);
  const fanL = new THREE.Mesh(fanGeo, darkMat);
  fanL.position.set(-0.85, 0, -0.2);
  const fanR = new THREE.Mesh(fanGeo, darkMat);
  fanR.position.set(0.85, 0, -0.2);
  internalGroup.add(soc, fanL, fanR);
  internalGroup.position.y = -0.34;
  root.add(internalGroup);

  // 3. Hinged Liquid Retina XDR Display Lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, -0.3, -1.03);

  const lidShape = createRoundedRectShape(3.04, 2.06, 0.12);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  lidGeo.center();
  const lidMesh = new THREE.Mesh(lidGeo, aluMat);
  lidMesh.position.set(0, 1.03, 0);
  lidMesh.castShadow = true;
  lidPivot.add(lidMesh);

  const macScreenTex = createMacScreenTexture(maxAniso);
  const macScreenGeo = new THREE.PlaneGeometry(2.86, 1.86);
  const macScreenMat = new THREE.MeshStandardMaterial({
    map: macScreenTex,
    roughness: 0.1,
    emissive: 0xffffff,
    emissiveMap: macScreenTex,
    emissiveIntensity: 0.38,
  });
  const macScreen = new THREE.Mesh(macScreenGeo, macScreenMat);
  macScreen.position.set(0, 1.03, 0.041);
  lidPivot.add(macScreen);

  lidPivot.rotation.x = -0.22;
  root.add(lidPivot);

  return {
    root,
    lidPivot,
    explodeParts: [
      { obj: lidPivot, basePos: lidPivot.position.clone(), explodeOffset: new THREE.Vector3(0, 0.52, -0.38) },
      { obj: internalGroup, basePos: internalGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0.12, 0.05) },
      { obj: baseGroup, basePos: baseGroup.position.clone(), explodeOffset: new THREE.Vector3(0, -0.42, 0.28) },
    ],
  };
}

function buildWatchModel(
  palette: { body: number; frame: number; accent: number },
  maxAniso: number
): BuiltModel {
  const root = new THREE.Group();
  const tiMat = new THREE.MeshPhysicalMaterial({
    color: palette.frame,
    metalness: 0.94,
    roughness: 0.2,
    anisotropy: 0.85,
  });
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    metalness: 0.35,
    roughness: 0.28,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0x9a4018, // Moroccan Terracotta / Ochre woven Alpine loop
    metalness: 0.06,
    roughness: 0.88,
  });

  // 1. Titanium 49mm Case + Raised Protective Bezel Lip
  const caseShape = createRoundedRectShape(1.38, 1.68, 0.35);
  const caseGeo = new THREE.ExtrudeGeometry(caseShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.042,
    bevelSegments: 5,
  });
  caseGeo.center();
  const caseMesh = new THREE.Mesh(caseGeo, tiMat);
  caseMesh.castShadow = true;
  root.add(caseMesh);

  // 2. Sapphire OLED Watch Face
  const faceGroup = new THREE.Group();
  const faceTex = createWatchFaceTexture(maxAniso);
  const faceShape = createRoundedRectShape(1.18, 1.46, 0.27);
  const faceGeo = new THREE.ShapeGeometry(faceShape);
  const posAttr = faceGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = (posAttr.getX(i) + 0.59) / 1.18;
    uvs[i * 2 + 1] = (posAttr.getY(i) + 0.73) / 1.46;
  }
  faceGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.06,
    emissive: 0xffffff,
    emissiveMap: faceTex,
    emissiveIntensity: 0.45,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.z = 0.224;
  faceGroup.add(faceMesh);
  root.add(faceGroup);

  // 3. Crown Guard + Digital Crown (with Orange accent ring) + Action Button
  const crownGroup = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.15, 28), tiMat);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.76, 0.24, 0);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.015, 10, 24), orangeMat);
  crownRing.rotation.y = Math.PI / 2;
  crownRing.position.set(0.81, 0.24, 0);

  const sideBtn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.12), tiMat);
  sideBtn.position.set(0.73, -0.24, 0);
  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.12), orangeMat);
  actionBtn.position.set(-0.73, 0.06, 0);
  crownGroup.add(crown, crownRing, sideBtn, actionBtn);
  root.add(crownGroup);

  // 4. Sculpted Terracotta Alpine Loop Straps + Titanium G-Hook Clasp
  const bandGroup = new THREE.Group();
  const strapGeo = new THREE.BoxGeometry(0.86, 1.18, 0.12);
  const topStrap = new THREE.Mesh(strapGeo, bandMat);
  topStrap.position.set(0, 1.26, -0.06);
  topStrap.rotation.x = 0.22;
  const botStrap = new THREE.Mesh(strapGeo, bandMat);
  botStrap.position.set(0, -1.26, -0.06);
  botStrap.rotation.x = -0.22;
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.16), tiMat);
  clasp.position.set(0, -1.62, -0.18);
  bandGroup.add(topStrap, botStrap, clasp);
  root.add(bandGroup);

  // 5. Internal Sensor & S9 SiP Core (Exploded Layer)
  const sensorGroup = new THREE.Group();
  const s9Chip = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.54, 0.06),
    new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 0.9, roughness: 0.2 })
  );
  const hrDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x064e3b, metalness: 0.2, roughness: 0.06, clearcoat: 1 })
  );
  hrDome.position.z = -0.18;
  sensorGroup.add(s9Chip, hrDome);
  root.add(sensorGroup);

  return {
    root,
    explodeParts: [
      { obj: faceGroup, basePos: faceGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.72) },
      { obj: caseMesh, basePos: caseMesh.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.12) },
      { obj: sensorGroup, basePos: sensorGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, -0.34) },
      { obj: bandGroup, basePos: bandGroup.position.clone(), explodeOffset: new THREE.Vector3(0, 0, -0.78) },
    ],
  };
}

export function ProductViewer({
  productId,
  finishId,
  finishFilterCss,
  fallbackImageUrl,
  fallbackTitle,
  lang,
  theme,
  reducedMotion,
  viewerMode,
  lightingPreset = 'marrakech',
  angleDeg = 0,
  tiltXDeg = 0,
  zoomScale = 1,
  positionOffset = [0, 0, 0],
  exploded = false,
  scrollProgress = 0,
  lightSweep = 0,
  compactHero = false,
  onUserInteract,
}: ProductViewerProps) {
  const t = TRANSLATIONS[lang];
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(compactHero);
  const [ready, setReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const targetStateRef = useRef({
    angleDeg,
    tiltXDeg,
    zoomScale,
    positionOffset,
    exploded,
    scrollProgress,
    lightSweep,
    lightingPreset,
    finishId,
    productId,
    theme,
  });
  targetStateRef.current = {
    angleDeg,
    tiltXDeg,
    zoomScale,
    positionOffset,
    exploded,
    scrollProgress,
    lightSweep,
    lightingPreset,
    finishId,
    productId,
    theme,
  };

  const requestRenderRef = useRef<(() => void) | null>(null);
  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    modelHolder: THREE.Group;
    builtModel: BuiltModel | null;
    hemiLight: THREE.HemisphereLight;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    softboxLight: THREE.RectAreaLight | null;
    maxAniso: number;
  } | null>(null);

  useEffect(() => {
    if (inView || !containerRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: '160px' }
    );
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [inView]);

  const shouldRenderWebGL = inView && !reducedMotion && viewerMode === '3d' && !contextLost;

  useEffect(() => {
    if (!shouldRenderWebGL || !mountRef.current) return;

    const mountEl = mountRef.current;
    const width = Math.max(240, mountEl.clientWidth);
    const height = Math.max(240, mountEl.clientHeight);

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', handleLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.48, 5.4);

    const initLight = LIGHTING_CONFIGS[targetStateRef.current.lightingPreset];
    const hemiLight = new THREE.HemisphereLight(
      initLight.hemiSky,
      initLight.hemiGround,
      initLight.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initLight.keyColor, initLight.keyIntensity);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initLight.rimColor, initLight.rimIntensity);
    rimLight.position.set(-4.5, 3, -4.5);
    scene.add(rimLight);

    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight(
        initLight.softboxColor,
        initLight.softboxIntensity,
        4.5,
        2.2
      );
      softboxLight.position.set(-3, 2.5, 4);
      softboxLight.lookAt(0, 0, 0);
      scene.add(softboxLight);
    }

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.42,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.78;
    scene.add(shadowPlane);

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.4;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.8;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    sceneRefs.current = {
      scene,
      camera,
      controls,
      modelHolder,
      builtModel: null,
      hemiLight,
      keyLight,
      rimLight,
      softboxLight,
      maxAniso,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = 0;
    let currentAngleRad = 0;
    let currentTiltRad = 0;
    let currentZoom = 1;
    let currentPosX = 0;
    let currentPosY = 0;
    let currentPosZ = 0;
    let currentLightAngle = initLight.baseKeyAngle;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const target = targetStateRef.current;
        const bm = sceneRefs.current?.builtModel;
        const lc = LIGHTING_CONFIGS[target.lightingPreset];

        const desiredAngleRad =
          THREE.MathUtils.degToRad(target.angleDeg) +
          target.scrollProgress * 0.85;
        currentAngleRad = THREE.MathUtils.damp(currentAngleRad, desiredAngleRad, 7, dt);

        const desiredTiltRad =
          THREE.MathUtils.degToRad(target.tiltXDeg) +
          Math.sin(target.scrollProgress * Math.PI) * 0.14;
        currentTiltRad = THREE.MathUtils.damp(currentTiltRad, desiredTiltRad, 7, dt);

        const desiredZoom = target.zoomScale;
        currentZoom = THREE.MathUtils.damp(currentZoom, desiredZoom, 7, dt);

        currentPosX = THREE.MathUtils.damp(currentPosX, target.positionOffset[0], 6, dt);
        currentPosY = THREE.MathUtils.damp(currentPosY, target.positionOffset[1], 6, dt);
        currentPosZ = THREE.MathUtils.damp(currentPosZ, target.positionOffset[2], 6, dt);

        const desiredExplode = target.exploded ? 1 : 0;
        currentExplode = THREE.MathUtils.damp(currentExplode, desiredExplode, 6.5, dt);

        modelHolder.rotation.y = currentAngleRad;
        modelHolder.rotation.x = currentTiltRad;
        modelHolder.scale.setScalar(currentZoom);
        modelHolder.position.set(currentPosX, currentPosY, currentPosZ);
        shadowPlane.position.x = currentPosX;

        // Smooth lighting color + position sweep across Moroccan presets & scroll
        const desiredLightAngle =
          lc.baseKeyAngle + target.lightSweep * Math.PI * 0.9 + target.scrollProgress * 0.7;
        currentLightAngle = THREE.MathUtils.damp(currentLightAngle, desiredLightAngle, 5, dt);

        keyLight.position.set(
          Math.cos(currentLightAngle) * 5.2,
          5.6 - target.scrollProgress * 1.1,
          Math.sin(currentLightAngle) * 5.2
        );
        rimLight.position.set(
          -Math.cos(currentLightAngle) * 4.8,
          2.8,
          -Math.sin(currentLightAngle) * 4.8
        );
        if (softboxLight) {
          softboxLight.position.set(
            Math.sin(currentLightAngle) * -3.6,
            2.4,
            Math.cos(currentLightAngle) * 4.2
          );
          softboxLight.lookAt(currentPosX, currentPosY, currentPosZ);
          softboxLight.intensity = THREE.MathUtils.damp(
            softboxLight.intensity,
            lc.softboxIntensity,
            5,
            dt
          );
          softboxLight.color.lerp(_targetKeyColor.setHex(lc.softboxColor), Math.min(1, dt * 5));
        }

        keyLight.color.lerp(_targetKeyColor.setHex(lc.keyColor), Math.min(1, dt * 5));
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, lc.keyIntensity, 5, dt);
        rimLight.color.lerp(_targetRimColor.setHex(lc.rimColor), Math.min(1, dt * 5));
        rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, lc.rimIntensity, 5, dt);
        hemiLight.color.lerp(_targetHemiSky.setHex(lc.hemiSky), Math.min(1, dt * 5));
        hemiLight.groundColor.lerp(_targetHemiGround.setHex(lc.hemiGround), Math.min(1, dt * 5));
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, lc.hemiIntensity, 5, dt);

        if (bm) {
          for (const part of bm.explodeParts) {
            part.obj.position
              .copy(part.basePos)
              .addScaledVector(part.explodeOffset, currentExplode);
          }
          if (bm.lidPivot) {
            const lidAngle = -0.2 - target.scrollProgress * 0.25 - currentExplode * 0.16;
            bm.lidPivot.rotation.x = lidAngle;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const stillMoving =
          Math.abs(currentAngleRad - desiredAngleRad) > 0.002 ||
          Math.abs(currentTiltRad - desiredTiltRad) > 0.002 ||
          Math.abs(currentZoom - desiredZoom) > 0.002 ||
          Math.abs(currentPosX - target.positionOffset[0]) > 0.002 ||
          Math.abs(currentPosY - target.positionOffset[1]) > 0.002 ||
          Math.abs(currentPosZ - target.positionOffset[2]) > 0.002 ||
          Math.abs(currentLightAngle - desiredLightAngle) > 0.003 ||
          Math.abs(currentExplode - desiredExplode) > 0.002;

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      onUserInteract?.();
    });

    const handleResize = () => {
      if (!mountEl) return;
      const w = Math.max(240, mountEl.clientWidth);
      const h = Math.max(240, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(mountEl);

    setReady(true);
    requestRender();

    return () => {
      resizeObs.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      sceneRefs.current = null;
      requestRenderRef.current = null;
      setReady(false);
    };
  }, [shouldRenderWebGL]);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || !shouldRenderWebGL) return;

    const palette = FINISH_COLORS[finishId] ?? FINISH_COLORS.natural;

    while (refs.modelHolder.children.length > 0) {
      const child = refs.modelHolder.children[0];
      refs.modelHolder.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
    }

    let built: BuiltModel;
    if (productId === 'macbook-pro-14') {
      built = buildMacbookModel(palette, refs.maxAniso);
    } else if (productId === 'apple-watch-ultra-2') {
      built = buildWatchModel(palette, refs.maxAniso);
    } else {
      built = buildIphoneModel(palette, refs.maxAniso);
    }

    refs.modelHolder.add(built.root);
    refs.builtModel = built;
    requestRenderRef.current?.();
  }, [productId, finishId, shouldRenderWebGL, ready]);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [
    angleDeg,
    tiltXDeg,
    zoomScale,
    positionOffset,
    exploded,
    scrollProgress,
    lightSweep,
    lightingPreset,
  ]);

  if (reducedMotion || viewerMode === 'photo' || contextLost) {
    return (
      <div ref={containerRef} className="w-full h-full flex items-center justify-center">
        <div
          style={{ filter: finishFilterCss }}
          className="w-full max-w-lg rounded-lg overflow-hidden shadow-sm transition-transform duration-500"
        >
          <ResilientImage
            src={fallbackImageUrl}
            alt={fallbackTitle}
            className="w-full rounded-lg object-cover aspect-video"
            fallbackIcon={
              productId === 'macbook-pro-14'
                ? 'laptop_mac'
                : productId === 'apple-watch-ultra-2'
                ? 'watch'
                : 'smartphone'
            }
            fallbackTitle={fallbackTitle}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        compactHero ? 'h-[340px] sm:h-[420px]' : 'h-[400px] sm:h-[460px]'
      } rounded-lg overflow-hidden`}
    >
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
          <SkeletonShimmerBox className="w-64 h-64 rounded-xl" />
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.loading_3d}
          </span>
        </div>
      )}
      <div
        ref={mountRef}
        aria-label={`${fallbackTitle} — ${t.drag_hint}`}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      {ready && !compactHero && (
        <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center">
          <span className="px-3 py-1 rounded-md bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/90 border border-light-outline-variant/50 dark:border-dark-outline-variant/70 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.drag_hint}
          </span>
        </div>
      )}
    </div>
  );
}
