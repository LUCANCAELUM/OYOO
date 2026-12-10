import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OYOO } from "../oyoo/oyoo";
import { CosmicAudioSynth } from "../oyoo/audioSynth";

interface CosmicField3DProps {
  oyoo: OYOO;
  synth: CosmicAudioSynth;
  selectedNodeId: number | null;
  onSelectNode: (id: number | null) => void;
}

const MAX_NODES = 64;
const WAVE_SAMPLES = 128;

// Pre-allocated math helpers (zero GC inside render loop)
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _mouse = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CosmicField3D: React.FC<CosmicField3DProps> = ({
  oyoo,
  synth,
  selectedNodeId,
  onSelectNode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectedIdRef = useRef<number | null>(selectedNodeId);
  const onSelectRef = useRef(onSelectNode);

  useEffect(() => {
    selectedIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    onSelectRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06080f);
    scene.fog = new THREE.FogExp2(0x06080f, 0.028);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 150);
    camera.position.set(0, 9.5, 16.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Mandatory Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 7;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0.5, 0);

    // Balanced 3-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdca8, 2.2);
    keyLight.position.set(8, 14, 10);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.1);
    rimLight.position.set(-10, 6, -9);
    scene.add(rimLight);

    // Holographic Shader Field Disc
    const fieldGeo = new THREE.PlaneGeometry(24, 24, 64, 64);
    fieldGeo.rotateX(-Math.PI / 2);
    const fieldMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.75 },
        uSync: { value: 0.85 },
        uWaveAmp: { value: 0.25 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uEnergy;
        uniform float uWaveAmp;
        varying vec2 vUv;
        varying float vHeight;

        void main() {
          vUv = uv;
          vec3 pos = position;
          float r = length(pos.xz);
          float ripple = sin(r * 1.4 - uTime * (1.5 + uEnergy * 1.5)) * exp(-r * 0.09);
          float harmonic = cos(pos.x * 0.7 + uTime) * sin(pos.z * 0.7 - uTime * 0.8) * 0.14;
          pos.y += (ripple * (0.35 + uWaveAmp * 1.4) + harmonic * uEnergy) - 0.6;
          vHeight = pos.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSync;
        varying vec2 vUv;
        varying float vHeight;

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float dist = length(centered);
          if (dist > 1.0) discard;

          vec2 grid = abs(fract(vUv * 24.0 - 0.5) - 0.5);
          float line = min(grid.x, grid.y);
          float gridAlpha = smoothstep(0.055, 0.0, line);

          float ring = smoothstep(0.03, 0.0, abs(fract(dist * 4.0 - uTime * 0.18) - 0.5));
          float fade = smoothstep(1.0, 0.25, dist);

          vec3 baseCol = mix(vec3(0.05, 0.45, 0.75), vec3(0.95, 0.75, 0.18), clamp((vHeight + 0.7) * 0.9, 0.0, 1.0));
          vec3 finalCol = baseCol + vec3(0.2, 0.85, 0.95) * ring * 0.65 * uSync;
          float alpha = (gridAlpha * 0.35 + ring * 0.35 + 0.08) * fade;
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
    });
    const fieldMesh = new THREE.Mesh(fieldGeo, fieldMat);
    scene.add(fieldMesh);

    // Composite 6-Part Holographic Core (OYOO Trinity Spindle)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.6, 0);

    const innerGeo = new THREE.OctahedronGeometry(0.62, 0);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      metalness: 0.2,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerCore);

    const gimbal1Geo = new THREE.TorusGeometry(1.1, 0.045, 16, 64);
    const goldMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      metalness: 0.92,
      roughness: 0.22,
    });
    const gimbal1 = new THREE.Mesh(gimbal1Geo, goldMetalMat);
    coreGroup.add(gimbal1);

    const gimbal2Geo = new THREE.TorusGeometry(1.42, 0.035, 16, 64);
    const cyanMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.75,
      roughness: 0.48,
    });
    const gimbal2 = new THREE.Mesh(gimbal2Geo, cyanMetalMat);
    gimbal2.rotation.x = Math.PI / 3;
    coreGroup.add(gimbal2);

    const equatorialGeo = new THREE.TorusGeometry(1.85, 0.025, 12, 72);
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.42,
    });
    const equatorialRing = new THREE.Mesh(equatorialGeo, darkSteelMat);
    equatorialRing.rotation.x = Math.PI / 2;
    coreGroup.add(equatorialRing);

    const emitterGeo = new THREE.ConeGeometry(0.16, 0.44, 16);
    const emitterMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.5,
      metalness: 0.6,
      roughness: 0.2,
    });
    const topEmitter = new THREE.Mesh(emitterGeo, emitterMat);
    topEmitter.position.y = 1.65;
    topEmitter.rotation.x = Math.PI;
    coreGroup.add(topEmitter);

    const bottomEmitter = new THREE.Mesh(emitterGeo, emitterMat);
    bottomEmitter.position.y = -1.65;
    coreGroup.add(bottomEmitter);

    scene.add(coreGroup);

    // Real-Time Audio Waveform Ring (128 samples)
    const wavePositions = new Float32Array(WAVE_SAMPLES * 3);
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(wavePositions, 3)
    );
    const waveMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });
    const waveRing = new THREE.LineLoop(waveGeo, waveMat);
    waveRing.position.y = 1.6;
    scene.add(waveRing);

    const waveBuffer = new Float32Array(WAVE_SAMPLES);

    // Instanced Cosmic Nodes (max 64)
    const nodeGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.65,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, MAX_NODES);
    instancedNodes.frustumCulled = false;
    instancedNodes.count = 0;
    scene.add(instancedNodes);

    // Aetherion-Piny Mesh Link Loop
    const linkPositions = new Float32Array(MAX_NODES * 3);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(linkPositions, 3)
    );
    const linkMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.32,
    });
    const linkLoop = new THREE.LineLoop(linkGeo, linkMat);
    linkLoop.frustumCulled = false;
    scene.add(linkLoop);

    // Click Raycasting onto InstancedMesh
    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_mouse, camera);
      const hits = _raycaster.intersectObject(instancedNodes, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        const node = oyoo.cosmos.nodes[hits[0].instanceId];
        if (node) {
          onSelectRef.current(node.id);
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(200, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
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
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const cosmos = oyoo.cosmos;
      const energyNorm = cosmos.creation_energy / 100;
      const syncNorm = cosmos.mesh_sync / 100;

      // Update Audio Waveform Ring
      const hasLiveAudio = synth.getWaveformData(waveBuffer);
      let rms = 0;
      const baseRadius = 3.2;
      for (let i = 0; i < WAVE_SAMPLES; i++) {
        const angle = (i / WAVE_SAMPLES) * Math.PI * 2;
        let amp = 0;
        if (hasLiveAudio) {
          amp = waveBuffer[i] * 2.2;
          rms += waveBuffer[i] * waveBuffer[i];
        } else {
          // Synthesized harmonic preview based on active fundamental & energy
          const freqRatio = synth.baseHz / 144;
          amp =
            Math.sin(angle * 4 * freqRatio + elapsed * 3.0) * 0.22 * energyNorm +
            Math.cos(angle * 6 - elapsed * 2.2) * 0.12 * syncNorm;
        }
        const r = baseRadius + amp * 0.85;
        wavePositions[i * 3] = Math.cos(angle) * r;
        wavePositions[i * 3 + 1] = amp * 0.75;
        wavePositions[i * 3 + 2] = Math.sin(angle) * r;
      }
      waveGeo.attributes.position.needsUpdate = true;
      rms = hasLiveAudio ? Math.sqrt(rms / WAVE_SAMPLES) : 0.18 * energyNorm;

      // Update Shader Uniforms
      fieldMat.uniforms.uTime.value = elapsed;
      fieldMat.uniforms.uEnergy.value = energyNorm;
      fieldMat.uniforms.uSync.value = syncNorm;
      fieldMat.uniforms.uWaveAmp.value = Math.min(1.0, rms * 2.4);

      // Animate Core Gimbal Assembly
      innerCore.rotation.y += dt * (0.7 + energyNorm * 1.1);
      innerCore.rotation.x += dt * 0.4;
      const coreScale = 1 + Math.sin(elapsed * 2.5) * 0.06 + rms * 0.25;
      innerCore.scale.setScalar(coreScale);

      gimbal1.rotation.x += dt * 0.65;
      gimbal1.rotation.y += dt * 0.42;
      gimbal2.rotation.y -= dt * 0.55;
      gimbal2.rotation.z += dt * 0.38;
      equatorialRing.rotation.z += dt * 0.25;

      // Update Cosmic Nodes InstancedMesh + Link Loop
      const nodes = cosmos.nodes;
      const count = Math.min(nodes.length, MAX_NODES);
      instancedNodes.count = count;

      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        const wx = ((n.x - 50) / 50) * 9.5;
        const wz = ((n.y - 50) / 50) * 9.5;
        const wy = 0.65 + Math.sin(n.pulse_phase + elapsed * 1.5) * 0.45;
        const isPlus = n.atr_polarity === "+ATR";
        const isSelected = n.id === selectedIdRef.current;
        const scale =
          (isPlus ? 1.25 : 0.9) *
          (isSelected ? 1.55 : 1 + 0.15 * Math.sin(n.pulse_phase));

        _dummy.position.set(wx, wy, wz);
        _dummy.scale.setScalar(scale);
        _dummy.rotation.set(n.pulse_phase * 0.5, elapsed * 0.8, 0);
        _dummy.updateMatrix();
        instancedNodes.setMatrixAt(i, _dummy.matrix);

        if (isSelected) {
          _color.setHex(0xffffff);
        } else if (isPlus) {
          _color.setHex(0xfacc15);
        } else if (n.stability < 40) {
          _color.setHex(0xf87171);
        } else {
          _color.setHex(0x38bdf8);
        }
        instancedNodes.setColorAt(i, _color);

        linkPositions[i * 3] = wx;
        linkPositions[i * 3 + 1] = wy;
        linkPositions[i * 3 + 2] = wz;
      }

      if (count > 0) {
        instancedNodes.instanceMatrix.needsUpdate = true;
        if (instancedNodes.instanceColor) {
          instancedNodes.instanceColor.needsUpdate = true;
        }
        linkGeo.setDrawRange(0, count);
        linkGeo.attributes.position.needsUpdate = true;
      } else {
        linkGeo.setDrawRange(0, 0);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      controls.dispose();

      fieldGeo.dispose();
      fieldMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      gimbal1Geo.dispose();
      gimbal2Geo.dispose();
      equatorialGeo.dispose();
      emitterGeo.dispose();
      goldMetalMat.dispose();
      cyanMetalMat.dispose();
      darkSteelMat.dispose();
      emitterMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      linkGeo.dispose();
      linkMat.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [oyoo, synth]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[360px] rounded-lg border border-slate-800 overflow-hidden bg-[#06080F] cursor-grab active:cursor-grabbing"
    />
  );
};
