import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

type CameraPreset = 'aerial' | 'spire' | 'waterfront';
type LightingMood = 'emerald' | 'gold';

const PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  aerial: { pos: [16, 13, 18], target: [0, 4.5, 0], label: 'Aerial Panorama' },
  spire: { pos: [7.5, 9.2, 8.5], target: [0, 7.2, 0], label: 'Burj Spire' },
  waterfront: { pos: [-11, 4.2, 14], target: [0, 2.5, 0], label: 'Marina Basin' },
};

export const InteractiveSkylineViewer: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>('aerial');
  const [mood, setMood] = useState<LightingMood>('emerald');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const presetRef = useRef<CameraPreset>('aerial');
  const moodRef = useRef<LightingMood>('emerald');
  const transitionActiveRef = useRef(false);
  const requestRenderFnRef = useRef<() => void>(() => {});

  useEffect(() => {
    presetRef.current = preset;
    transitionActiveRef.current = true;
    requestRenderFnRef.current();
  }, [preset]);

  useEffect(() => {
    moodRef.current = mood;
    requestRenderFnRef.current();
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030c09);
    scene.fog = new THREE.FogExp2(0x030c09, 0.018);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 180);
    camera.position.set(...PRESETS.aerial.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...PRESETS.aerial.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 34;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x10b981, 0x020806, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5d061, 2.2);
    keyLight.position.set(14, 24, 14);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.4);
    rimLight.position.set(-14, 12, -12);
    scene.add(rimLight);

    // Materials
    const brushedGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.18,
    });
    const emeraldGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x064e3b,
      metalness: 0.35,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x071a13,
      metalness: 0.15,
      roughness: 0.72,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x032219,
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1.0,
    });

    // Ground Basin & Reflective Waterfront
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(16, 16.4, 0.4, 64), darkStoneMat);
    basePlinth.position.y = -0.22;
    basePlinth.receiveShadow = true;
    scene.add(basePlinth);

    const waterBasin = new THREE.Mesh(new THREE.RingGeometry(3.4, 15.6, 64), waterMat);
    waterBasin.rotation.x = -Math.PI / 2;
    waterBasin.position.y = 0.02;
    waterBasin.receiveShadow = true;
    scene.add(waterBasin);

    // Composite 12-part Procedural Burj Khalifa Centerpiece (THREE.Group)
    const burjGroup = new THREE.Group();
    const tierSpecs = [
      { r: 1.45, h: 1.6, y: 0.8, wings: 3, mat: darkStoneMat },
      { r: 1.18, h: 2.2, y: 1.9, wings: 3, mat: emeraldGlassMat },
      { r: 0.96, h: 2.4, y: 3.1, wings: 3, mat: emeraldGlassMat },
      { r: 0.78, h: 2.2, y: 4.5, wings: 3, mat: emeraldGlassMat },
      { r: 0.60, h: 2.0, y: 5.9, wings: 3, mat: brushedGoldMat },
      { r: 0.44, h: 1.8, y: 7.2, wings: 3, mat: emeraldGlassMat },
      { r: 0.30, h: 1.5, y: 8.4, wings: 3, mat: brushedGoldMat },
      { r: 0.19, h: 1.4, y: 9.5, wings: 3, mat: emeraldGlassMat },
    ];

    tierSpecs.forEach((t, idx) => {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.68, t.r * 0.78, t.h, 12), t.mat);
      core.position.y = t.y;
      core.castShadow = true;
      core.receiveShadow = true;
      burjGroup.add(core);

      // 3 Y-shaped setback wings rotated per tier
      for (let w = 0; w < t.wings; w++) {
        const angle = (w * Math.PI * 2) / 3 + idx * 0.14;
        const wing = new THREE.Mesh(
          new THREE.CylinderGeometry(t.r * 0.32, t.r * 0.42, t.h * 0.92, 8),
          idx % 2 === 0 ? emeraldGlassMat : brushedGoldMat
        );
        wing.position.set(
          Math.cos(angle) * t.r * 0.52,
          t.y - t.h * 0.04,
          Math.sin(angle) * t.r * 0.52
        );
        wing.castShadow = true;
        burjGroup.add(wing);
      }

      // Gold setback ring accent
      const ring = new THREE.Mesh(new THREE.TorusGeometry(t.r * 0.72, 0.025, 8, 32), brushedGoldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = t.y + t.h / 2;
      burjGroup.add(ring);
    });

    // Needle Spire + Aviation Beacon
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 2.8, 12), brushedGoldMat);
    spire.position.y = 11.4;
    burjGroup.add(spire);

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xf5e1a4,
      emissive: 0xd4af37,
      emissiveIntensity: 2.2,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), beaconMat);
    beacon.position.y = 12.85;
    burjGroup.add(beacon);

    scene.add(burjGroup);

    // Surrounding District Towers
    const districtGroup = new THREE.Group();
    const surrounding = [
      { x: -4.8, z: -2.2, w: 1.2, h: 5.4, d: 1.2 },
      { x: -6.5, z: 2.4, w: 1.4, h: 4.2, d: 1.4 },
      { x: 4.6, z: -3.2, w: 1.3, h: 6.1, d: 1.3 },
      { x: 6.2, z: 2.6, w: 1.5, h: 4.8, d: 1.5 },
      { x: -2.8, z: 5.6, w: 1.1, h: 3.9, d: 1.1 },
      { x: 3.1, z: 5.8, w: 1.2, h: 4.5, d: 1.2 },
      { x: -8.2, z: -4.8, w: 1.6, h: 3.4, d: 1.6 },
      { x: 8.4, z: -4.5, w: 1.5, h: 3.8, d: 1.5 },
    ];

    surrounding.forEach((b, i) => {
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        i % 2 === 0 ? emeraldGlassMat : darkStoneMat
      );
      tower.position.set(b.x, b.h / 2, b.z);
      tower.castShadow = true;
      tower.receiveShadow = true;
      districtGroup.add(tower);

      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 1.03, 0.1, b.d * 1.03),
        brushedGoldMat
      );
      crown.position.set(b.x, b.h + 0.05, b.z);
      districtGroup.add(crown);
    });
    scene.add(districtGroup);

    // Contact shadow grounding plane
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.03;
    scene.add(shadowDisc);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    const targetPosVec = new THREE.Vector3();
    const targetLookVec = new THREE.Vector3();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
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

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);

        // Apply lighting mood
        if (moodRef.current === 'gold') {
          keyLight.color.setHex(0xffe08a);
          keyLight.intensity = 2.8;
          hemiLight.color.setHex(0xd4af37);
          hemiLight.intensity = 0.95;
          rimLight.color.setHex(0x10b981);
        } else {
          keyLight.color.setHex(0xf5d061);
          keyLight.intensity = 1.9;
          hemiLight.color.setHex(0x10b981);
          hemiLight.intensity = 1.15;
          rimLight.color.setHex(0x34d399);
        }

        // Smooth camera preset damping
        if (transitionActiveRef.current) {
          const p = PRESETS[presetRef.current];
          targetPosVec.set(...p.pos);
          targetLookVec.set(...p.target);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPosVec.x, 5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPosVec.y, 5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPosVec.z, 5, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookVec.x, 5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookVec.y, 5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookVec.z, 5, delta);

          if (camera.position.distanceTo(targetPosVec) < 0.08) {
            transitionActiveRef.current = false;
          } else {
            renderDirty = true;
          }
        }

        const stillDamping = controls.update();
        if (stillDamping && !isSoftwareGl) {
          renderDirty = true;
        }

        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderFnRef.current = requestRender;

    const handleControlStart = () => {
      transitionActiveRef.current = false;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
        }
      });
      brushedGoldMat.dispose();
      emeraldGlassMat.dispose();
      darkStoneMat.dispose();
      waterMat.dispose();
      beaconMat.dispose();
      (shadowDisc.material as THREE.Material).dispose();
      envTex.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section id="skyline-3d" className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono-data tracking-[0.22em] uppercase text-[#10B981]">
            02. Interactive 3D Architectural Massing
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F6F4] tracking-tight text-balance">
            Downtown Spire &amp; District <span className="text-gold-metallic">Perspective</span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#94A3B8] max-w-sm">
          Drag to orbit, scroll inside the viewport to zoom, or select a camera elevation below.
        </p>
      </div>

      {/* Unobstructed 3D Viewport + Collapsible Bottom Dock */}
      <div className="relative w-full h-[480px] sm:h-[580px] rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-[#030C09]">
        <div ref={mountRef} className="w-full h-full" aria-label="Interactive 3D Dubai Skyline Model" />

        {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
        <div
          className={`absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center transition-transform duration-300 max-w-[94vw] ${
            dockCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#05150F] border border-b-0 border-[#D4AF37]/35 text-[11px] font-medium text-[#F5E1A4] cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2.5 rounded-xl bg-[#04110C]/95 border border-[#D4AF37]/35 shadow-xl">
            {/* Camera Presets */}
            <div className="flex items-center gap-1">
              {(Object.keys(PRESETS) as CameraPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    preset === key
                      ? 'bg-[#10B981]/25 text-[#F5E1A4] border border-[#D4AF37]/45'
                      : 'text-[#94A3B8] hover:text-[#F4F6F4] border border-transparent'
                  }`}
                >
                  {PRESETS[key].label}
                </button>
              ))}
            </div>

            <span className="hidden sm:inline-block w-px h-5 bg-[#D4AF37]/20" aria-hidden="true" />

            {/* Lighting Mood */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMood('emerald')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mood === 'emerald'
                    ? 'bg-[#047857] text-[#F4F6F4]'
                    : 'text-[#94A3B8] hover:text-[#F4F6F4]'
                }`}
              >
                Emerald Night
              </button>
              <button
                type="button"
                onClick={() => setMood('gold')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mood === 'gold'
                    ? 'bg-[#D4AF37] text-[#020806] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F4F6F4]'
                }`}
              >
                Twilight Gold
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPreset('aerial');
                transitionActiveRef.current = true;
                requestRenderFnRef.current();
              }}
              aria-label="Reset camera view"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4AF37]/25 text-xs text-[#CBD5E1] hover:text-[#F5E1A4] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
