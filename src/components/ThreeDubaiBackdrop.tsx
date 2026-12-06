import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThreeDubaiBackdropProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}

const _dummy = new THREE.Object3D();

export const ThreeDubaiBackdrop: React.FC<ThreeDubaiBackdropProps> = ({
  scrollProgressRef,
  mouseRef,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020806);
    scene.fog = new THREE.FogExp2(0x020806, 0.022);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 4.5, 24);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for metallic gold & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Warm Gold Key + Cool Emerald Fill
    const hemiLight = new THREE.HemisphereLight(0x10b981, 0x020806, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5d061, 1.8);
    keyLight.position.set(12, 22, 16);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.2);
    rimLight.position.set(-14, 10, -10);
    scene.add(rimLight);

    // Architectural Perspective Grid Floor (subtle emerald & gold)
    const gridGroup = new THREE.Group();
    const emeraldGrid = new THREE.GridHelper(120, 48, 0x10b981, 0x064e3b);
    emeraldGrid.position.y = -6.5;
    (emeraldGrid.material as THREE.Material).transparent = true;
    (emeraldGrid.material as THREE.Material).opacity = 0.22;
    gridGroup.add(emeraldGrid);

    const goldRingGeo = new THREE.RingGeometry(10, 10.08, 96);
    const goldRingMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.24,
    });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = -6.45;
    gridGroup.add(goldRing);
    scene.add(gridGroup);

    // Architectural Flank Monoliths (Emerald Glass + Gold Trim)
    const monolithGroup = new THREE.Group();
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    const towerGlassMat = new THREE.MeshStandardMaterial({
      color: 0x052e22,
      metalness: 0.78,
      roughness: 0.22,
      transparent: true,
      opacity: 0.68,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.26,
    });

    const towerSpecs = [
      { x: -16, z: -16, w: 2.4, h: 16, d: 2.4 },
      { x: -22, z: -26, w: 3.2, h: 24, d: 3.2 },
      { x: -12, z: -30, w: 2.0, h: 20, d: 2.0 },
      { x: 16, z: -16, w: 2.4, h: 17, d: 2.4 },
      { x: 22, z: -25, w: 3.1, h: 25, d: 3.1 },
      { x: 12, z: -32, w: 2.1, h: 21, d: 2.1 },
    ];

    const createdEdges: THREE.EdgesGeometry[] = [];
    towerSpecs.forEach((spec) => {
      const mesh = new THREE.Mesh(towerGeo, towerGlassMat);
      mesh.scale.set(spec.w, spec.h, spec.d);
      mesh.position.set(spec.x, -6.5 + spec.h / 2, spec.z);
      monolithGroup.add(mesh);

      const edges = new THREE.EdgesGeometry(towerGeo);
      createdEdges.push(edges);
      const wire = new THREE.LineSegments(edges, edgeMat);
      wire.scale.set(spec.w, spec.h, spec.d);
      wire.position.copy(mesh.position);
      monolithGroup.add(wire);
    });
    scene.add(monolithGroup);

    // Real Emerald Oval Diamonds: Faceted Oval Brilliant-Cut Geometry
    const moteCount = 24;
    const createOvalDiamondGeometry = () => {
      const segs = 16;
      const rx = 0.068;
      const rz = 0.098;

      const makeOvalRing = (scale: number, y: number, angleOffset = 0): [number, number, number][] => {
        const ring: [number, number, number][] = [];
        for (let i = 0; i < segs; i++) {
          const theta = (i / segs) * Math.PI * 2 + angleOffset;
          ring.push([rx * scale * Math.cos(theta), y, rz * scale * Math.sin(theta)]);
        }
        return ring;
      };

      const tableCenter: [number, number, number] = [0, 0.056, 0];
      const tableRing = makeOvalRing(0.54, 0.056, 0);
      const crownRing = makeOvalRing(0.82, 0.032, Math.PI / segs);
      const upperGirdle = makeOvalRing(1.0, 0.008, 0);
      const lowerGirdle = makeOvalRing(1.0, -0.006, 0);
      const pavilionRing = makeOvalRing(0.56, -0.048, Math.PI / segs);
      const culetTip: [number, number, number] = [0, -0.105, 0];

      const positions: number[] = [];
      const pushTri = (
        a: [number, number, number],
        b: [number, number, number],
        c: [number, number, number]
      ) => {
        positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      };

      const connectRings = (
        upper: [number, number, number][],
        lower: [number, number, number][]
      ) => {
        for (let i = 0; i < segs; i++) {
          const next = (i + 1) % segs;
          pushTri(upper[i], upper[next], lower[i]);
          pushTri(upper[next], lower[next], lower[i]);
        }
      };

      // Flat oval table cap
      for (let i = 0; i < segs; i++) {
        const next = (i + 1) % segs;
        pushTri(tableCenter, tableRing[next], tableRing[i]);
      }

      // Crown star & bezel facets -> thin oval girdle -> stepped pavilion facets
      connectRings(tableRing, crownRing);
      connectRings(crownRing, upperGirdle);
      connectRings(upperGirdle, lowerGirdle);
      connectRings(lowerGirdle, pavilionRing);

      // Pointed diamond culet tip
      for (let i = 0; i < segs; i++) {
        const next = (i + 1) % segs;
        pushTri(culetTip, pavilionRing[i], pavilionRing[next]);
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.computeVertexNormals();
      return geo;
    };

    const moteGeo = createOvalDiamondGeometry();
    const moteMat = new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      emissive: 0x022c22,
      emissiveIntensity: 0.28,
      metalness: 0.16,
      roughness: 0.02,
      ior: 2.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0x6ee7b7),
      flatShading: true,
      reflectivity: 1.0,
      envMapIntensity: 2.6,
      side: THREE.DoubleSide,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;

    const moteData: {
      x: number;
      y: number;
      z: number;
      speed: number;
      scale: number;
      phase: number;
      tilt: number;
    }[] = [];
    const emeraldShades = [
      new THREE.Color(0x047857),
      new THREE.Color(0x059669),
      new THREE.Color(0x10b981),
      new THREE.Color(0x065f46),
    ];

    for (let i = 0; i < moteCount; i++) {
      const x = (Math.random() - 0.5) * 44;
      const y = -5 + Math.random() * 24;
      const z = -34 + Math.random() * 44;
      const scale = 0.63 + Math.random() * 0.81;
      const speed = 0.14 + Math.random() * 0.36;
      const phase = Math.random() * Math.PI * 2;
      const tilt = (Math.random() - 0.5) * 0.65;
      moteData.push({ x, y, z, speed, scale, phase, tilt });

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(tilt, phase, tilt * 0.5);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      motes.setMatrixAt(i, _dummy.matrix);
      motes.setColorAt(i, emeraldShades[i % emeraldShades.length]);
    }
    motes.instanceMatrix.needsUpdate = true;
    if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
    motes.computeBoundingSphere();
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    }

    const renderFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const scrollP = scrollProgressRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Smooth damped camera flight synced to scroll & pointer
      const targetCamZ = 24 - scrollP * 14;
      const targetCamY = 4.5 - scrollP * 2.2 + my * 0.8;
      const targetCamX = mx * 1.6;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.5, delta);
      camera.lookAt(0, 1.5 - scrollP * 1.2, -12);

      // Gentle architectural motion
      if (!prefersReducedMotion) {
        gridGroup.rotation.y = THREE.MathUtils.damp(gridGroup.rotation.y, mx * 0.08 + scrollP * 0.2, 3, delta);
        monolithGroup.position.z = THREE.MathUtils.damp(monolithGroup.position.z, scrollP * 8, 4, delta);

        for (let i = 0; i < moteCount; i++) {
          const m = moteData[i];
          const yOffset = ((m.y + elapsed * m.speed + 5) % 24) - 5;
          _dummy.position.set(
            m.x + Math.sin(elapsed * 0.6 + m.phase) * 0.35,
            yOffset,
            m.z
          );
          _dummy.rotation.y = elapsed * 0.95 + m.phase;
          _dummy.rotation.x = m.tilt + Math.sin(elapsed * 0.5 + m.phase) * 0.25;
          _dummy.rotation.z = m.tilt * 0.5;
          _dummy.scale.setScalar(m.scale);
          _dummy.updateMatrix();
          motes.setMatrixAt(i, _dummy.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(renderFrame);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);

      gridGroup.clear();
      emeraldGrid.geometry.dispose();
      (emeraldGrid.material as THREE.Material).dispose();
      goldRingGeo.dispose();
      goldRingMat.dispose();

      towerGeo.dispose();
      towerGlassMat.dispose();
      edgeMat.dispose();
      createdEdges.forEach((e) => e.dispose());

      moteGeo.dispose();
      moteMat.dispose();
      envTexture.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef, mouseRef]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
};
