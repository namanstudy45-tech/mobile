import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { INTRO_DURATION } from '../data/slides';

interface WebGLStageProps {
  introKey: number;
  introFinished: boolean;
  currentSlide: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onIntroProgress: (progress: number, caption: string) => void;
  onShellReveal: () => void;
  onIntroComplete: () => void;
}

function smoothstep(min: number, max: number, val: number): number {
  const x = Math.max(0, Math.min(1, (val - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

function createGlowTexture(c1: string, c2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, c1);
    g.addColorStop(0.35, c2);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

function createRayTexture(): THREE.CanvasTexture {
  const rayCanvas = document.createElement('canvas');
  rayCanvas.width = 256;
  rayCanvas.height = 512;
  const rCtx = rayCanvas.getContext('2d');
  if (rCtx) {
    const hGrad = rCtx.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0, 'rgba(84,200,255,0)');
    hGrad.addColorStop(0.5, 'rgba(84,200,255,0.16)');
    hGrad.addColorStop(1, 'rgba(84,200,255,0)');
    rCtx.fillStyle = hGrad;
    rCtx.fillRect(0, 0, 256, 512);
    rCtx.globalCompositeOperation = 'destination-in';
    const vGrad = rCtx.createLinearGradient(0, 0, 0, 512);
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(0.35, 'rgba(0,0,0,1)');
    vGrad.addColorStop(1, 'rgba(0,0,0,0)');
    rCtx.fillStyle = vGrad;
    rCtx.fillRect(0, 0, 256, 512);
  }
  return new THREE.CanvasTexture(rayCanvas);
}

export function WebGLStage({
  introKey,
  introFinished,
  currentSlide,
  pointerRef,
  onIntroProgress,
  onShellReveal,
  onIntroComplete,
}: WebGLStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    introFinished,
    introElapsed: 0,
    shellRevealed: false,
    lastCaption: '',
    lastProgressUpdate: 0,
    slideTargetYaw: (currentSlide - 2.5) * 0.14,
  });
  const callbacksRef = useRef({
    onIntroProgress,
    onShellReveal,
    onIntroComplete,
  });

  useEffect(() => {
    callbacksRef.current = { onIntroProgress, onShellReveal, onIntroComplete };
  }, [onIntroProgress, onShellReveal, onIntroComplete]);

  useEffect(() => {
    stateRef.current.introFinished = introFinished;
    if (introFinished) {
      stateRef.current.introElapsed = INTRO_DURATION;
      stateRef.current.shellRevealed = true;
    }
  }, [introFinished]);

  useEffect(() => {
    stateRef.current.introElapsed = 0;
    stateRef.current.shellRevealed = false;
    stateRef.current.lastCaption = '';
    stateRef.current.lastProgressUpdate = 0;
  }, [introKey]);

  useEffect(() => {
    stateRef.current.slideTargetYaw = (currentSlide - 2.5) * 0.14;
  }, [currentSlide]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      callbacksRef.current.onIntroComplete();
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onIntroComplete();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060911, 0.024);

    const getSize = () => {
      const parent = canvas.parentElement;
      return {
        width: parent?.clientWidth || window.innerWidth || 390,
        height: parent?.clientHeight || window.innerHeight || 884,
      };
    };

    const initialSize = getSize();
    const camera = new THREE.PerspectiveCamera(
      54,
      initialSize.width / initialSize.height,
      0.1,
      240,
    );
    camera.position.set(0, 8, 30);
    renderer.setSize(initialSize.width, initialSize.height, false);

    const cyanGlowTex = createGlowTexture(
      'rgba(184,233,255,0.95)',
      'rgba(23,105,232,0.35)',
    );
    const mintGlowTex = createGlowTexture(
      'rgba(165,232,209,0.95)',
      'rgba(84,200,255,0.28)',
    );
    const rayTex = createRayTexture();

    // Lighting (3-point studio calibration)
    scene.add(new THREE.AmbientLight(0x1769e8, 0.75));
    const keyLight = new THREE.DirectionalLight(0x54c8ff, 2.6);
    keyLight.position.set(14, 28, 18);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xa5e8d1, 1.5);
    rimLight.position.set(-16, 12, -14);
    scene.add(rimLight);
    const impactLight = new THREE.PointLight(0x54c8ff, 0, 35);
    impactLight.position.set(0, -9.5, -4);
    scene.add(impactLight);

    // 1. Holographic Globe
    const globeGroup = new THREE.Group();
    const globeCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 44, 44),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b244d,
        emissive: 0x1769e8,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.7,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.92,
      }),
    );

    const nodeCount = 900;
    const nodePos = new Float32Array(nodeCount * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const rad = 2.22 + (i % 7 === 0 ? 0.08 : 0);
      nodePos[i * 3] = Math.cos(theta) * r * rad;
      nodePos[i * 3 + 1] = y * rad;
      nodePos[i * 3 + 2] = Math.sin(theta) * r * rad;
    }
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
    const globeNodes = new THREE.Points(
      nodeGeo,
      new THREE.PointsMaterial({
        color: 0xb8e9ff,
        size: 0.085,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      }),
    );

    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x54c8ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    });
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xa5e8d1,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const gRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.9, 0.028, 12, 90),
      ringMat1,
    );
    gRing1.rotation.x = Math.PI / 2.4;
    const gRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.02, 12, 90),
      ringMat2,
    );
    gRing2.rotation.y = Math.PI / 3;
    gRing2.rotation.x = -Math.PI / 4;
    const gRing3 = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.015, 12, 90),
      ringMat1,
    );
    gRing3.rotation.y = -Math.PI / 5;

    const globeHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cyanGlowTex,
        color: 0x54c8ff,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    globeHalo.scale.set(10.5, 10.5, 1);

    globeGroup.add(globeCore, globeNodes, gRing1, gRing2, gRing3, globeHalo);
    scene.add(globeGroup);

    // 2. God-Ray Midnight Forest
    const forestGroup = new THREE.Group();
    forestGroup.position.y = -11;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0x060a12,
        roughness: 0.25,
        metalness: 0.8,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    forestGroup.add(ground);

    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x54c8ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const shockwave = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.75, 64),
      shockwaveMat,
    );
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.set(0, 0.08, -4);
    forestGroup.add(shockwave);

    const rayMat = new THREE.MeshBasicMaterial({
      map: rayTex,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let i = 0; i < 4; i++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 28), rayMat);
      ray.position.set(-7.5 + i * 5.0, 12, -10 - (i % 3) * 4);
      ray.rotation.z = -0.22;
      forestGroup.add(ray);
    }

    const treeMatA = new THREE.MeshStandardMaterial({
      color: 0x0a162b,
      roughness: 0.45,
      metalness: 0.35,
      flatShading: true,
    });
    const treeMatB = new THREE.MeshStandardMaterial({
      color: 0x10284f,
      roughness: 0.35,
      metalness: 0.45,
      flatShading: true,
    });
    const trunkMat = new THREE.MeshBasicMaterial({ color: 0x04060b });

    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2 + (i % 5) * 0.14;
      const radius = 6.5 + (i % 8) * 3.6;
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius - 5;
      if (Math.abs(tx) < 5.5 && tz > -7) continue;
      const scale = 0.85 + (i % 6) * 0.32;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 1.5 * scale, 6),
        trunkMat,
      );
      trunk.position.y = 0.75 * scale;
      const c1 = new THREE.Mesh(
        new THREE.ConeGeometry(1.45 * scale, 3.0 * scale, 7),
        i % 2 === 0 ? treeMatA : treeMatB,
      );
      c1.position.y = 2.4 * scale;
      const c2 = new THREE.Mesh(
        new THREE.ConeGeometry(1.1 * scale, 2.6 * scale, 7),
        treeMatB,
      );
      c2.position.y = 3.8 * scale;
      const c3 = new THREE.Mesh(
        new THREE.ConeGeometry(0.7 * scale, 2.0 * scale, 7),
        treeMatA,
      );
      c3.position.y = 5.0 * scale;
      tree.add(trunk, c1, c2, c3);
      tree.position.set(tx, 0, tz);
      forestGroup.add(tree);
    }
    scene.add(forestGroup);

    // 3. Sculpted 3D Crystal Falcon
    const birdGroup = new THREE.Group();
    const birdMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f8ff,
      emissive: 0x1769e8,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.6,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x54c8ff,
      transparent: true,
      opacity: 0.85,
    });

    const bodyGeo = new THREE.ConeGeometry(0.24, 2.0, 6).rotateX(Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, birdMat);
    const headMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.65, 5).rotateX(-Math.PI / 2),
      birdMat,
    );
    headMesh.position.set(0, 0.08, 1.18);
    const tailMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.1, 4).rotateX(-Math.PI / 2),
      birdMat,
    );
    tailMesh.position.z = -1.15;
    tailMesh.scale.y = 0.18;

    const innerShape = new THREE.Shape();
    innerShape.moveTo(0, 0.42);
    innerShape.lineTo(1.35, 0.25);
    innerShape.lineTo(1.25, -0.42);
    innerShape.lineTo(0, -0.32);
    innerShape.closePath();
    const innerGeo = new THREE.ShapeGeometry(innerShape);
    innerGeo.rotateX(-Math.PI / 2);

    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, 0.25);
    outerShape.lineTo(1.75, -0.35);
    outerShape.lineTo(1.45, -0.58);
    outerShape.lineTo(0, -0.42);
    outerShape.closePath();
    const outerGeo = new THREE.ShapeGeometry(outerShape);
    outerGeo.rotateX(-Math.PI / 2);

    const makeWingSide = (flipX: boolean) => {
      const innerPivot = new THREE.Group();
      if (flipX) innerPivot.scale.x = -1;
      const innerMesh = new THREE.Mesh(innerGeo, birdMat);
      const innerEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(innerGeo),
        edgeMat,
      );
      const outerPivot = new THREE.Group();
      outerPivot.position.x = 1.3;
      const outerMesh = new THREE.Mesh(outerGeo, birdMat);
      const outerEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(outerGeo),
        edgeMat,
      );
      const tipMarker = new THREE.Object3D();
      tipMarker.position.set(1.7, 0, -0.35);
      outerPivot.add(outerMesh, outerEdge, tipMarker);
      innerPivot.add(innerMesh, innerEdge, outerPivot);
      return { innerPivot, outerPivot, tipMarker };
    };

    const rightWing = makeWingSide(false);
    const leftWing = makeWingSide(true);

    const birdGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: mintGlowTex,
        color: 0x54c8ff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    birdGlow.scale.set(5.5, 5.5, 1);

    birdGroup.add(
      bodyMesh,
      headMesh,
      tailMesh,
      rightWing.innerPivot,
      leftWing.innerPivot,
      birdGlow,
    );
    birdGroup.visible = false;
    scene.add(birdGroup);

    const TRAIL_LEN = 70;
    const createTrail = (colorHex: number) => {
      const arr = new Float32Array(TRAIL_LEN * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          map: cyanGlowTex,
          color: colorHex,
          size: 0.42,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      pts.frustumCulled = false;
      pts.visible = false;
      scene.add(pts);
      return { pts, arr };
    };
    const leftTrail = createTrail(0x54c8ff);
    const rightTrail = createTrail(0xa5e8d1);
    const tipVec = new THREE.Vector3();

    const pushTrail = (
      trail: { pts: THREE.Points; arr: Float32Array },
      marker: THREE.Object3D,
    ) => {
      marker.getWorldPosition(tipVec);
      const a = trail.arr;
      for (let i = TRAIL_LEN - 1; i > 0; i--) {
        a[i * 3] = a[(i - 1) * 3];
        a[i * 3 + 1] = a[(i - 1) * 3 + 1];
        a[i * 3 + 2] = a[(i - 1) * 3 + 2];
      }
      a[0] = tipVec.x;
      a[1] = tipVec.y;
      a[2] = tipVec.z;
      trail.pts.geometry.attributes.position.needsUpdate = true;
    };

    // 4. Holographic Portal & Prism
    const portalGroup = new THREE.Group();
    const pRingMat1 = new THREE.MeshBasicMaterial({
      color: 0x54c8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const pRingMat2 = new THREE.MeshBasicMaterial({
      color: 0xa5e8d1,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const pRingMat3 = new THREE.MeshBasicMaterial({
      color: 0x1769e8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });

    const pRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.045, 16, 90),
      pRingMat1,
    );
    const pRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.9, 0.032, 16, 90),
      pRingMat2,
    );
    const pRing3 = new THREE.Mesh(
      new THREE.TorusGeometry(3.6, 0.024, 16, 90),
      pRingMat3,
    );

    const prismGeo = new THREE.OctahedronGeometry(0.9, 0);
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0x1769e8,
      emissive: 0x54c8ff,
      emissiveIntensity: 0.9,
      roughness: 0.1,
      metalness: 0.5,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    });
    const portalPrism = new THREE.Mesh(prismGeo, prismMat);
    const prismEdgeMat = new THREE.LineBasicMaterial({
      color: 0xb8e9ff,
      transparent: true,
      opacity: 0,
    });
    portalPrism.add(
      new THREE.LineSegments(new THREE.EdgesGeometry(prismGeo), prismEdgeMat),
    );

    const portalGlowMat = new THREE.SpriteMaterial({
      map: cyanGlowTex,
      color: 0x54c8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const portalGlowSprite = new THREE.Sprite(portalGlowMat);
    portalGlowSprite.scale.set(11, 11, 1);

    portalGroup.add(pRing1, pRing2, pRing3, portalPrism, portalGlowSprite);
    portalGroup.position.set(0, 0, 4.8);
    portalGroup.visible = false;
    scene.add(portalGroup);

    const BURST_COUNT = 140;
    const burstDirs: { angle: number; speed: number; vz: number }[] = [];
    const burstPos = new Float32Array(BURST_COUNT * 3);
    for (let i = 0; i < BURST_COUNT; i++) {
      const a = (i / BURST_COUNT) * Math.PI * 2 + (i % 3) * 0.2;
      const speed = 1.4 + (i % 7) * 0.5;
      burstDirs.push({ angle: a, speed, vz: Math.sin(i * 1.7) * 1.1 });
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      map: mintGlowTex,
      color: 0xb8e9ff,
      size: 0.52,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstParticles = new THREE.Points(burstGeo, burstMat);
    burstParticles.position.set(0, 0, 4.8);
    burstParticles.visible = false;
    scene.add(burstParticles);

    // 5. Bioluminescent Ambient Particles
    const pCount = 520;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 60;
      pPos[i * 3 + 1] = (Math.random() - 0.25) * 48;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        map: cyanGlowTex,
        color: 0x54c8ff,
        size: 0.45,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    scene.add(particles);

    const handleResize = () => {
      const { width, height } = getSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(handleResize)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener('resize', handleResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const clock = new THREE.Clock();
    let rafId = 0;

    const emitIntroState = (t: number, caption: string) => {
      const progress = Math.min(100, (t / INTRO_DURATION) * 100);
      if (
        caption !== stateRef.current.lastCaption ||
        t - stateRef.current.lastProgressUpdate > 0.04
      ) {
        stateRef.current.lastCaption = caption;
        stateRef.current.lastProgressUpdate = t;
        callbacksRef.current.onIntroProgress(progress, caption);
      }
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (contextLost) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const state = stateRef.current;

      particles.rotation.y += dt * 0.035;

      if (!state.introFinished) {
        state.introElapsed += dt;
        const t = state.introElapsed;

        if (t < 2.6) {
          emitIntroState(t, 'Entering Klyven Orbit');
          const p = smoothstep(0, 2.6, t);
          globeGroup.visible = true;
          birdGroup.visible = false;
          leftTrail.pts.visible = false;
          rightTrail.pts.visible = false;
          portalGroup.visible = false;
          burstParticles.visible = false;
          shockwaveMat.opacity = 0;
          impactLight.intensity = 0;
          forestGroup.visible = true;
          camera.fov = 54;
          camera.updateProjectionMatrix();

          globeGroup.position.set(
            Math.sin(p * Math.PI) * -3.5,
            7 - p * 11.2,
            -12 + p * 9,
          );
          globeGroup.rotation.y += dt * 1.1;
          gRing1.rotation.z += dt * 0.8;
          gRing2.rotation.z -= dt * 1.1;
          gRing3.rotation.x += dt * 0.6;
          globeGroup.scale.setScalar(0.9);

          camera.position.set(
            Math.sin(p * 1.3) * 2.5,
            9.0 - p * 10.0,
            28 - p * 9,
          );
          camera.lookAt(
            globeGroup.position.x * 0.45,
            globeGroup.position.y * 0.55,
            -2,
          );
        } else if (t < 4.7) {
          emitIntroState(t, 'Descending into the Forest');
          const p = smoothstep(2.6, 4.7, t);
          forestGroup.visible = true;
          globeGroup.visible = p < 0.78;
          globeGroup.position.set(0, -4.2 - p * 6.5, -3);
          globeGroup.rotation.y += dt * (2 + p * 6);
          globeGroup.scale.setScalar(
            Math.max(0.01, 0.9 * (1 - smoothstep(0.5, 0.78, p))),
          );

          if (p > 0.45) {
            const sw = (p - 0.45) / 0.55;
            shockwave.scale.setScalar(1 + sw * 24);
            shockwaveMat.opacity = (1 - sw) * 0.9;
            impactLight.intensity = (1 - sw) * 6;
          }

          camera.position.set(
            Math.sin(p * Math.PI) * 1.8,
            -1 - p * 5.0,
            19 - p * 4,
          );
          camera.lookAt(0, -7.8, -4);
        } else if (t < 8.0) {
          forestGroup.visible = true;
          globeGroup.visible = false;
          shockwaveMat.opacity = 0;
          impactLight.intensity = 0;

          if (t < 6.6) {
            emitIntroState(t, 'A Messenger Takes Flight');
            birdGroup.visible = true;
            leftTrail.pts.visible = true;
            rightTrail.pts.visible = true;
            portalGroup.visible = false;
            burstParticles.visible = false;

            const fp = smoothstep(4.7, 6.6, t);
            const bx = Math.sin(fp * Math.PI * 1.5) * 1.6 * (1 - fp);
            const by = -5.8 + fp * 6.0;
            const bz = -4.5 + fp * 9.3;
            birdGroup.position.set(bx, by, bz);
            birdGroup.rotation.y =
              Math.cos(fp * Math.PI * 1.5) * 0.32 * (1 - fp);
            birdGroup.rotation.z =
              -Math.cos(fp * Math.PI * 1.5) * 0.28 * (1 - fp);
            birdGroup.rotation.x = -0.15 * (1 - fp);

            const flap = Math.sin(t * 14);
            rightWing.innerPivot.rotation.z = flap * 0.58;
            rightWing.outerPivot.rotation.z = Math.sin(t * 14 - 0.8) * 0.52;
            leftWing.innerPivot.rotation.z = -flap * 0.58;
            leftWing.outerPivot.rotation.z = -Math.sin(t * 14 - 0.8) * 0.52;
            birdGroup.scale.setScalar(0.75 + fp * 0.38);

            birdGroup.updateMatrixWorld(true);
            pushTrail(leftTrail, leftWing.tipMarker);
            pushTrail(rightTrail, rightWing.tipMarker);

            camera.position.set(bx * 0.2, -3.5 + fp * 3.5, 16.0);
            camera.lookAt(bx * 0.4, by * 0.55, bz * 0.2);
          } else {
            emitIntroState(t, 'Igniting Klyven Portal');
            const mp = smoothstep(6.6, 8.0, t);

            birdGroup.visible = mp < 0.72;
            leftTrail.pts.visible = mp < 0.65;
            rightTrail.pts.visible = mp < 0.65;
            const spiralR = (1 - mp) * 2.0;
            const spiralA = mp * Math.PI * 2.5;
            birdGroup.position.set(
              Math.cos(spiralA) * spiralR,
              Math.sin(spiralA) * spiralR * 0.6,
              4.8 + (1 - mp) * 1.2,
            );
            birdGroup.rotation.z = -spiralA * 0.4;
            birdGroup.rotation.y = Math.sin(spiralA) * 0.5;
            birdGroup.scale.setScalar(Math.max(0.05, 1.1 * (1 - mp * 1.25)));
            if (birdGroup.visible) {
              birdGroup.updateMatrixWorld(true);
              pushTrail(leftTrail, leftWing.tipMarker);
              pushTrail(rightTrail, rightWing.tipMarker);
            }

            portalGroup.visible = true;
            portalGroup.position.set(0, 0, 4.8);
            portalGroup.scale.setScalar(0.32 + mp * 0.58);
            pRing1.rotation.z += dt * 1.8;
            pRing1.rotation.x = (1 - mp) * 0.8;
            pRing2.rotation.z -= dt * 2.4;
            pRing2.rotation.y = (1 - mp) * -0.7;
            pRing3.rotation.z += dt * 1.2;
            portalPrism.rotation.y += dt * 3.0;
            portalPrism.rotation.x += dt * 1.6;
            portalPrism.scale.setScalar(mp);

            pRingMat1.opacity = mp * 0.92;
            pRingMat2.opacity = mp * 0.85;
            pRingMat3.opacity = mp * 0.72;
            prismMat.opacity = mp * 0.92;
            prismEdgeMat.opacity = mp * 0.95;
            portalGlowMat.opacity = mp * 0.75;

            burstParticles.visible = true;
            burstMat.opacity = mp * 0.9;
            const bArr = burstGeo.attributes.position.array as Float32Array;
            for (let i = 0; i < BURST_COUNT; i++) {
              const a = burstDirs[i].angle + mp * 3.2;
              const rad = (0.5 + burstDirs[i].speed * 0.95) * mp;
              bArr[i * 3] = Math.cos(a) * rad;
              bArr[i * 3 + 1] = Math.sin(a) * rad * 0.75;
              bArr[i * 3 + 2] = burstDirs[i].vz * (1 - mp * 0.5);
            }
            burstGeo.attributes.position.needsUpdate = true;

            camera.position.set(0, 0, 15.5);
            camera.lookAt(0, 0, 0);
          }
        } else if (t < INTRO_DURATION) {
          emitIntroState(t, 'Entering Annual Meeting');
          const p = smoothstep(8.0, INTRO_DURATION, t);

          birdGroup.visible = false;
          leftTrail.pts.visible = false;
          rightTrail.pts.visible = false;
          portalGroup.visible = true;
          burstParticles.visible = p < 0.75;
          burstMat.opacity = Math.max(0, (1 - p / 0.75) * 0.85);

          camera.position.set(0, 0, 15.5 - p * 14.0);
          camera.fov = 54 + Math.sin(p * Math.PI) * 22;
          camera.updateProjectionMatrix();
          camera.lookAt(0, 0, 0);

          portalGroup.scale.setScalar(0.9 + p * 2.2);
          pRing1.rotation.z += dt * 3.2;
          pRing2.rotation.z -= dt * 4.0;
          pRing3.rotation.z += dt * 2.2;
          portalPrism.rotation.y += dt * 5.0;
          portalPrism.scale.setScalar(1 + p * 1.4);

          const fadeOut = 1 - smoothstep(0.35, 0.95, p);
          pRingMat1.opacity = 0.92 * fadeOut;
          pRingMat2.opacity = 0.85 * fadeOut;
          pRingMat3.opacity = 0.72 * fadeOut;
          prismMat.opacity = 0.92 * fadeOut;
          prismEdgeMat.opacity = 0.95 * fadeOut;
          portalGlowMat.opacity = 0.75 * fadeOut;

          if (p > 0.28 && !state.shellRevealed) {
            state.shellRevealed = true;
            callbacksRef.current.onShellReveal();
          }
        } else {
          portalGroup.visible = false;
          burstParticles.visible = false;
          camera.fov = 54;
          camera.updateProjectionMatrix();
          state.introFinished = true;
          state.shellRevealed = true;
          callbacksRef.current.onIntroComplete();
        }
      } else {
        // Live 3D Backdrop reacting to pointer & active slide
        const mouseNX = pointerRef.current.x;
        const mouseNY = pointerRef.current.y;
        const slideYaw = state.slideTargetYaw;

        globeGroup.visible = true;
        forestGroup.visible = true;
        birdGroup.visible = false;
        leftTrail.pts.visible = false;
        rightTrail.pts.visible = false;
        portalGroup.visible = false;
        burstParticles.visible = false;

        if (camera.fov !== 54) {
          camera.fov = 54;
          camera.updateProjectionMatrix();
        }

        globeGroup.position.set(
          2.8 + mouseNX * 0.6 - slideYaw * 3,
          5.2 - mouseNY * 0.4,
          -10.5,
        );
        globeGroup.scale.setScalar(0.65);
        globeGroup.rotation.y += dt * 0.32;
        gRing1.rotation.z += dt * 0.35;
        gRing2.rotation.z -= dt * 0.45;

        camera.position.x +=
          (mouseNX * 0.9 + slideYaw * 2.5 - camera.position.x) * 0.05;
        camera.position.y += (-mouseNY * 0.6 - camera.position.y) * 0.05;
        camera.position.z += (21.5 - camera.position.z) * 0.05;
        camera.lookAt(0, -0.5, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      cyanGlowTex.dispose();
      mintGlowTex.dispose();
      rayTex.dispose();
      renderer.dispose();
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
