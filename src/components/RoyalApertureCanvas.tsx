import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface RoyalApertureCanvasProps {
  className?: string;
}

// Reusable math objects outside animation loop to keep GC flat
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererInfo = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererInfo);
  } catch {
    return true;
  }
}

function createBrushedMetalTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < size; y += 1) {
      const lum = Math.floor(110 + (rand() - 0.5) * 44);
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 160; i += 1) {
      const y = Math.floor(rand() * size);
      const x = Math.floor(rand() * size);
      const w = Math.floor(24 + rand() * 88);
      const lum = Math.floor(96 + rand() * 68);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.45)`;
      ctx.fillRect(x, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(212, 175, 55, 0.24)');
    grad.addColorStop(0.55, 'rgba(212, 175, 55, 0.06)');
    grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function RoyalApertureCanvas({ className = '' }: RoyalApertureCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isSoftwareGl = detectSoftwareWebGL();

    let width = Math.max(container.clientWidth, 320);
    let height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070709, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const computeCameraZ = (aspect: number) => (aspect < 1 ? 13.8 : aspect < 1.25 ? 11.4 : 10.6);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, 0.18, computeCameraZ(width / height));
    camera.lookAt(0, 0, 0);

    // Warm key + cool obsidian fill + sculpted gold rim lighting
    const hemiLight = new THREE.HemisphereLight(0x889ab8, 0x16120c, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe19c, 2.8);
    keyLight.position.set(5.5, 6.2, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2d4f0, 1.15);
    rimLight.position.set(-5.8, -1.6, -4.5);
    scene.add(rimLight);

    const warmAccent = new THREE.PointLight(0xd4af37, 2.4, 18, 2);
    warmAccent.position.set(-2.8, 2.5, 4.2);
    scene.add(warmAccent);

    // Procedural brushed textures
    const brushedMap = createBrushedMetalTexture(256);
    brushedMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const glowDiscTex = createRadialShadowTexture();

    const disposables: { dispose: () => void }[] = [brushedMap, glowDiscTex, envTarget];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const registerMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // PBR Materials with distinct roughness/metalness contrast
    const brushedGoldMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdcb444,
        metalness: 0.96,
        roughness: 0.24,
        roughnessMap: brushedMap,
        bumpMap: brushedMap,
        bumpScale: 0.015,
        clearcoat: 0.32,
        clearcoatRoughness: 0.22,
      }),
    );

    const brightGoldMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf1d67e,
        metalness: 0.98,
        roughness: 0.14,
        clearcoat: 0.55,
        clearcoatRoughness: 0.12,
      }),
    );

    const matteObsidianMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x111116,
        metalness: 0.28,
        roughness: 0.72,
        bumpMap: brushedMap,
        bumpScale: 0.008,
      }),
    );

    const satinGraphiteMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x202029,
        metalness: 0.65,
        roughness: 0.38,
      }),
    );

    const opticalGlassMat = registerMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1b2130,
        metalness: 0.1,
        roughness: 0.08,
        transparent: true,
        opacity: isSoftwareGl ? 0.38 : 0.42,
        transmission: isSoftwareGl ? 0 : 0.75,
        ior: 1.54,
        thickness: 0.6,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        depthWrite: false,
      }),
    );

    const haloPlaneMat = registerMat(
      new THREE.MeshBasicMaterial({
        map: glowDiscTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      }),
    );

    // Master sculptural rig
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Subtle warm backlit radial glow behind the sculpture
    const haloGeo = registerGeo(new THREE.PlaneGeometry(7.2, 7.2));
    const haloMesh = new THREE.Mesh(haloGeo, haloPlaneMat);
    haloMesh.position.set(0, 0, -1.6);
    scene.add(haloMesh);

    // 1. Primary Silhouette: Outer machined cinema barrel ring
    const outerBarrelGeo = registerGeo(new THREE.TorusGeometry(2.05, 0.24, 24, 72));
    const outerBarrel = new THREE.Mesh(outerBarrelGeo, matteObsidianMat);
    outerBarrel.castShadow = !isSoftwareGl;
    outerBarrel.receiveShadow = !isSoftwareGl;
    heroGroup.add(outerBarrel);

    // Front & back gold bezel trims framing the obsidian barrel
    const bezelTrimGeo = registerGeo(new THREE.TorusGeometry(2.04, 0.055, 16, 72));
    const frontTrim = new THREE.Mesh(bezelTrimGeo, brightGoldMat);
    frontTrim.position.z = 0.21;
    heroGroup.add(frontTrim);

    const backTrim = new THREE.Mesh(bezelTrimGeo, brushedGoldMat);
    backTrim.position.z = -0.21;
    heroGroup.add(backTrim);

    // Secondary machined cinema focus gear ring (Instanced gold knurled teeth)
    const toothCount = 48;
    const toothGeo = registerGeo(new THREE.BoxGeometry(0.08, 0.14, 0.34));
    const teethInstanced = new THREE.InstancedMesh(toothGeo, brushedGoldMat, toothCount);
    for (let i = 0; i < toothCount; i += 1) {
      const angle = (i / toothCount) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 2.28, Math.sin(angle) * 2.28, 0);
      _dummy.rotation.set(0, 0, angle);
      _dummy.scale.set(1, i % 4 === 0 ? 1.32 : 0.9, i % 4 === 0 ? 1.15 : 0.92);
      _dummy.updateMatrix();
      teethInstanced.setMatrixAt(i, _dummy.matrix);
    }
    teethInstanced.instanceMatrix.needsUpdate = true;
    teethInstanced.computeBoundingSphere();
    heroGroup.add(teethInstanced);

    // 2. Secondary Read: Counter-rotating machined film reel collar & ticks
    const middleCollar = new THREE.Group();
    heroGroup.add(middleCollar);

    const collarTorusGeo = registerGeo(new THREE.TorusGeometry(1.62, 0.11, 20, 64));
    const collarTorus = new THREE.Mesh(collarTorusGeo, satinGraphiteMat);
    collarTorus.position.z = 0.08;
    middleCollar.add(collarTorus);

    // 12 precision gold aperture calibration markers
    const markerGeo = registerGeo(new THREE.BoxGeometry(0.045, 0.18, 0.07));
    const markersMesh = new THREE.InstancedMesh(markerGeo, brightGoldMat, 12);
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 1.62, Math.sin(angle) * 1.62, 0.21);
      _dummy.rotation.set(0, 0, angle - Math.PI / 2);
      _dummy.scale.set(1, i % 3 === 0 ? 1.45 : 0.9, 1);
      _dummy.updateMatrix();
      markersMesh.setMatrixAt(i, _dummy.matrix);
    }
    markersMesh.instanceMatrix.needsUpdate = true;
    markersMesh.computeBoundingSphere();
    middleCollar.add(markersMesh);

    // 3. Sculpted 8-blade Interlocking Golden Aperture Iris (ExtrudeGeometry with bevels)
    const irisGroup = new THREE.Group();
    irisGroup.position.z = -0.02;
    heroGroup.add(irisGroup);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.45, -0.05);
    bladeShape.quadraticCurveTo(1.0, -0.06, 1.56, 0.25);
    bladeShape.quadraticCurveTo(1.22, 0.85, 0.56, 0.72);
    bladeShape.quadraticCurveTo(0.48, 0.36, 0.45, -0.05);
    bladeShape.closePath();

    const bladeGeo = registerGeo(
      new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
    );

    const bladeCount = 8;
    for (let i = 0; i < bladeCount; i += 1) {
      const pivot = new THREE.Group();
      const angle = (i / bladeCount) * Math.PI * 2;
      pivot.rotation.z = angle;

      const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? brushedGoldMat : matteObsidianMat);
      blade.position.z = (i % 2) * 0.026 - 0.013;
      blade.rotation.z = 0.06;
      pivot.add(blade);
      irisGroup.add(pivot);
    }

    // 4. Optical Crystal Lens Element covering the inner core
    const lensGeo = registerGeo(new THREE.CylinderGeometry(1.18, 1.18, 0.14, 48));
    lensGeo.rotateX(Math.PI / 2);
    const lensMesh = new THREE.Mesh(lensGeo, opticalGlassMat);
    lensMesh.position.z = 0.24;
    lensMesh.renderOrder = 3;
    heroGroup.add(lensMesh);

    // 5. Accent Core: Faceted Gold Royal Crown Prism
    const coreGroup = new THREE.Group();
    coreGroup.position.z = 0.02;
    heroGroup.add(coreGroup);

    const coreOctaGeo = registerGeo(new THREE.OctahedronGeometry(0.46, 0));
    const coreGem = new THREE.Mesh(coreOctaGeo, brightGoldMat);
    coreGem.scale.set(0.95, 1.22, 0.72);
    coreGroup.add(coreGem);

    const coreRingGeo = registerGeo(new THREE.TorusGeometry(0.68, 0.03, 14, 48));
    const coreRing = new THREE.Mesh(coreRingGeo, brushedGoldMat);
    coreRing.rotation.x = 0.35;
    coreGroup.add(coreRing);

    // 6. Slender orbital gimbal arcs framing the sculpture in 3D space
    const outerArcGeo = registerGeo(new THREE.TorusGeometry(2.72, 0.018, 12, 96, Math.PI * 1.45));
    const outerArc = new THREE.Mesh(outerArcGeo, brightGoldMat);
    outerArc.rotation.set(0.65, -0.35, 0.4);
    heroGroup.add(outerArc);

    const secondaryArcGeo = registerGeo(new THREE.TorusGeometry(2.96, 0.012, 10, 96, Math.PI * 0.95));
    const secondaryArc = new THREE.Mesh(secondaryArcGeo, brushedGoldMat);
    secondaryArc.rotation.set(-0.55, 0.5, 2.2);
    heroGroup.add(secondaryArc);

    // 7. Ambient golden cinema dust particles (InstancedMesh)
    const particleCount = 36;
    const particleGeo = registerGeo(new THREE.OctahedronGeometry(0.032, 0));
    const particleMat = registerMat(
      new THREE.MeshBasicMaterial({
        color: 0xeed481,
        transparent: true,
        opacity: 0.72,
      }),
    );
    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    const particleSeeds: { r: number; angle: number; z: number; speed: number; scale: number }[] = [];
    let pSeed = 9012;
    const pRand = () => {
      pSeed = (pSeed * 16807) % 2147483647;
      return (pSeed - 1) / 2147483646;
    };
    for (let i = 0; i < particleCount; i += 1) {
      particleSeeds.push({
        r: 2.3 + pRand() * 1.9,
        angle: pRand() * Math.PI * 2,
        z: (pRand() - 0.5) * 2.4,
        speed: 0.08 + pRand() * 0.16,
        scale: 0.5 + pRand() * 1.15,
      });
    }
    particles.frustumCulled = false;
    scene.add(particles);

    // Pointer parallax handler
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Responsive resize observer
    const handleResize = () => {
      if (!mountRef.current) return;
      width = Math.max(mountRef.current.clientWidth, 280);
      height = Math.max(mountRef.current.clientHeight, 280);
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.z = computeCameraZ(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Pre-compile shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pose update helper
    let startTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const updateScene = (elapsed: number) => {
      const motion = prefersReducedMotion ? 0 : elapsed;

      const targetRotY = -0.26 + Math.sin(motion * 0.34) * 0.16 + pointerTargetRef.current.x * 0.24;
      const targetRotX = 0.12 + Math.cos(motion * 0.26) * 0.08 + pointerTargetRef.current.y * 0.16;

      heroGroup.rotation.y += (targetRotY - heroGroup.rotation.y) * 0.07;
      heroGroup.rotation.x += (targetRotX - heroGroup.rotation.x) * 0.07;
      heroGroup.position.y = Math.sin(motion * 0.72) * 0.12;

      middleCollar.rotation.z = -motion * 0.12;
      irisGroup.rotation.z = motion * 0.19;
      coreGroup.rotation.y = motion * 0.58;
      coreGroup.rotation.x = Math.sin(motion * 0.45) * 0.25;
      coreRing.rotation.z = -motion * 0.42;
      outerArc.rotation.z = 0.4 + motion * 0.14;
      secondaryArc.rotation.z = 2.2 - motion * 0.11;

      for (let i = 0; i < particleCount; i += 1) {
        const s = particleSeeds[i];
        const a = s.angle + motion * s.speed;
        _dummy.position.set(
          Math.cos(a) * s.r,
          Math.sin(a) * (s.r * 0.85) + Math.sin(motion + i) * 0.08,
          s.z,
        );
        _dummy.rotation.set(motion * 0.6 + i, motion * 0.4, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 120);
      }
    };

    const tick = () => {
      if (disposed) return;
      const elapsed = (performance.now() - startTime) * 0.001;
      updateScene(elapsed);
      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    // Kick off initial frame cleanly
    heroGroup.rotation.set(0.12, -0.26, 0);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="royal-3d-canvas"
      className={`relative w-full h-full select-none ${className}`}
      aria-label="Interactive 3D Royal Edits gold cinema aperture sculpture"
    />
  );
}
