import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { extend, useFrame } from "@react-three/fiber";
import { Edges, Environment, Lightformer, shaderMaterial } from "@react-three/drei";
import {
  Color,
  MathUtils,
  type Group,
  type Mesh,
  type MeshStandardMaterial,
  type PointLight,
  type Points,
} from "three";

// Custom Fresnel + harmonic displacement shader for the inner architectural core.
// No backticks or template interpolation inside GLSL strings.
const KineticCoreMaterial = shaderMaterial(
  {
    uTime: 0,
    uExpand: 0,
    uHover: 0,
    uResonance: 0,
    uBaseColor: new Color("#101216"),
    uSilverColor: new Color("#8d929d"),
    uAccentColor: new Color("#c9f73a"),
    uWarmColor: new Color("#e87b35"),
  },
  `
    uniform float uTime;
    uniform float uExpand;
    uniform float uHover;
    uniform float uResonance;
    varying vec3 vNormalView;
    varying vec3 vViewDir;
    varying float vDisplacement;

    float waveField(vec3 p, float t, float res) {
      float freq = mix(3.1, 6.2, res);
      float a = sin(p.x * freq + t * 0.9) * cos(p.y * (freq * 0.88) - t * 0.7);
      float b = sin(p.z * (freq * 1.15) + t * 0.65) * cos(p.x * 2.2 + t * 0.5);
      return (a + b) * 0.5;
    }

    void main() {
      float amp = 0.055 + uExpand * 0.045 + uHover * 0.015 + uResonance * 0.03;
      float disp = waveField(position, uTime, uResonance) * amp;
      vDisplacement = disp;

      vec3 displaced = position + normal * disp;
      vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
      vNormalView = normalize(normalMatrix * normal);
      vViewDir = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  `
    uniform vec3 uBaseColor;
    uniform vec3 uSilverColor;
    uniform vec3 uAccentColor;
    uniform vec3 uWarmColor;
    uniform float uExpand;
    uniform float uHover;
    uniform float uResonance;
    varying vec3 vNormalView;
    varying vec3 vViewDir;
    varying float vDisplacement;

    void main() {
      vec3 n = normalize(vNormalView);
      vec3 v = normalize(vViewDir);
      float ndotv = clamp(dot(n, v), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.5);

      vec3 col = uBaseColor;
      col = mix(col, uSilverColor, fresnel * 0.54);

      float crest = smoothstep(0.014, 0.075, vDisplacement);
      col = mix(col, uWarmColor, crest * (0.28 + 0.18 * fresnel + 0.22 * uResonance));

      float rimAccent = smoothstep(0.42, 0.94, fresnel);
      col = mix(col, uAccentColor, rimAccent * (0.38 + 0.32 * uExpand + 0.18 * uHover + 0.34 * uResonance));

      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

const KineticCoreShader = extend(KineticCoreMaterial);

function createSpatialFieldPositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const u = nextRand();
    const v = nextRand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = 2.65 + nextRand() * 2.55;
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  return positions;
}

interface KineticSculptureProps {
  expanded: boolean;
  resonance: boolean;
  onToggleExpand: () => void;
  onToggleResonance: () => void;
  reducedMotion: boolean;
  pointerRef: RefObject<{ x: number; y: number }>;
  scrollProgressRef: RefObject<number>;
}

export function KineticSculpture({
  expanded,
  resonance,
  onToggleExpand,
  onToggleResonance,
  reducedMotion,
  pointerRef,
  scrollProgressRef,
}: KineticSculptureProps) {
  const rootGroupRef = useRef<Group>(null);
  const outerCageRef = useRef<Mesh>(null);
  const innerLatticeRef = useRef<Mesh>(null);
  const cageMatRef = useRef<MeshStandardMaterial>(null);
  const ringOneRef = useRef<Group>(null);
  const ringTwoRef = useRef<Group>(null);
  const ringThreeRef = useRef<Mesh>(null);
  const fieldRef = useRef<Points>(null);
  const trackingLightRef = useRef<PointLight>(null);
  const coreMatRef = useRef<InstanceType<typeof KineticCoreMaterial>>(null);

  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    targetYaw: 0,
    targetPitch: 0,
  });

  const [hovered, setHovered] = useState(false);
  const [nodeHovered, setNodeHovered] = useState(false);

  const particlePositions = useMemo(() => createSpatialFieldPositions(320), []);

  useEffect(() => {
    document.body.style.cursor = hovered || nodeHovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, nodeHovered]);

  useEffect(() => {
    const handlePointerUp = () => {
      dragRef.current.active = false;
    };
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const pointer = pointerRef.current;
    const scrollProgress = scrollProgressRef.current;
    const targetExpand = expanded ? 1 : 0;
    const targetHover = hovered ? 1 : 0;
    const targetResonance = resonance ? 1 : 0;

    // Smooth camera parallax + scroll-driven camera elevation/dolly
    if (!reducedMotion) {
      const targetCamX = pointer.x * 0.42;
      const targetCamY = 0.06 - pointer.y * 0.28 + scrollProgress * 0.85;
      const targetCamZ = 6.4 + scrollProgress * 1.15 - targetExpand * 0.25;

      state.camera.position.x = MathUtils.damp(state.camera.position.x, targetCamX, 3.8, delta);
      state.camera.position.y = MathUtils.damp(state.camera.position.y, targetCamY, 3.8, delta);
      state.camera.position.z = MathUtils.damp(state.camera.position.z, targetCamZ, 3.8, delta);
      state.camera.lookAt(0, 0, 0);
    }

    // Dynamic pointer-tracking accent light
    if (trackingLightRef.current) {
      trackingLightRef.current.position.x = MathUtils.damp(
        trackingLightRef.current.position.x,
        pointer.x * 3.8 + 1.5,
        5,
        delta
      );
      trackingLightRef.current.position.y = MathUtils.damp(
        trackingLightRef.current.position.y,
        -pointer.y * 3.2 + 1.2,
        5,
        delta
      );
      trackingLightRef.current.intensity = MathUtils.damp(
        trackingLightRef.current.intensity,
        1.4 + targetHover * 0.8 + targetResonance * 1.1,
        5,
        delta
      );
    }

    if (coreMatRef.current) {
      if (!reducedMotion) {
        coreMatRef.current.uTime += delta * (1 + targetResonance * 0.85);
      }
      coreMatRef.current.uExpand = MathUtils.damp(
        coreMatRef.current.uExpand,
        targetExpand,
        5,
        delta
      );
      coreMatRef.current.uHover = MathUtils.damp(
        coreMatRef.current.uHover,
        targetHover,
        7,
        delta
      );
      coreMatRef.current.uResonance = MathUtils.damp(
        coreMatRef.current.uResonance,
        targetResonance,
        4.5,
        delta
      );
    }

    if (cageMatRef.current) {
      cageMatRef.current.roughness = MathUtils.damp(
        cageMatRef.current.roughness,
        0.24 - targetExpand * 0.08 - targetResonance * 0.06,
        5,
        delta
      );
      cageMatRef.current.opacity = MathUtils.damp(
        cageMatRef.current.opacity,
        0.34 - targetExpand * 0.14,
        5,
        delta
      );
    }

    if (rootGroupRef.current) {
      if (!dragRef.current.active) {
        dragRef.current.targetYaw = MathUtils.damp(dragRef.current.targetYaw, 0, 1.4, delta);
        dragRef.current.targetPitch = MathUtils.damp(dragRef.current.targetPitch, 0, 1.4, delta);
      }

      const targetRotY =
        pointer.x * 0.34 + scrollProgress * 0.72 + dragRef.current.targetYaw;
      const targetRotX =
        -pointer.y * 0.24 - scrollProgress * 0.32 + dragRef.current.targetPitch;
      const targetZ = -scrollProgress * 1.1;

      rootGroupRef.current.rotation.y = MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        4.8,
        delta
      );
      rootGroupRef.current.rotation.x = MathUtils.damp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        4.8,
        delta
      );
      rootGroupRef.current.position.z = MathUtils.damp(
        rootGroupRef.current.position.z,
        targetZ,
        4.5,
        delta
      );
    }

    if (outerCageRef.current) {
      const targetScale = 1 + targetExpand * 0.25 + targetHover * 0.05;
      const s = MathUtils.damp(outerCageRef.current.scale.x, targetScale, 5.5, delta);
      outerCageRef.current.scale.setScalar(s);
      if (!reducedMotion) {
        outerCageRef.current.rotation.y += delta * (expanded || resonance ? 0.24 : 0.11);
        outerCageRef.current.rotation.z -= delta * 0.06;
      }
    }

    if (innerLatticeRef.current) {
      const targetInnerScale = 0.85 + targetExpand * 0.32 + targetResonance * 0.18;
      const si = MathUtils.damp(innerLatticeRef.current.scale.x, targetInnerScale, 5, delta);
      innerLatticeRef.current.scale.setScalar(si);
      if (!reducedMotion) {
        innerLatticeRef.current.rotation.x -= delta * (0.14 + targetResonance * 0.2);
        innerLatticeRef.current.rotation.y -= delta * 0.16;
      }
    }

    if (ringOneRef.current) {
      const targetRingOneScale = 1 + targetExpand * 0.16 + targetResonance * 0.08;
      const s1 = MathUtils.damp(ringOneRef.current.scale.x, targetRingOneScale, 5, delta);
      ringOneRef.current.scale.setScalar(s1);
      if (!reducedMotion) {
        ringOneRef.current.rotation.z += delta * (0.28 + targetResonance * 0.4);
      }
    }

    if (ringTwoRef.current) {
      const targetRingTwoScale = 1 + targetExpand * 0.22 + targetResonance * 0.12;
      const s2 = MathUtils.damp(ringTwoRef.current.scale.x, targetRingTwoScale, 5, delta);
      ringTwoRef.current.scale.setScalar(s2);
      if (!reducedMotion) {
        ringTwoRef.current.rotation.z -= delta * (0.2 + targetResonance * 0.35);
      }
    }

    if (ringThreeRef.current) {
      const targetRingThreeScale = 1 + targetExpand * 0.28 + targetResonance * 0.15;
      const s3 = MathUtils.damp(ringThreeRef.current.scale.x, targetRingThreeScale, 4.5, delta);
      ringThreeRef.current.scale.setScalar(s3);
      if (!reducedMotion) {
        ringThreeRef.current.rotation.y += delta * 0.09;
      }
    }

    if (fieldRef.current && !reducedMotion) {
      fieldRef.current.rotation.y = state.clock.elapsedTime * 0.025 + pointer.x * 0.08;
    }
  });

  return (
    <>
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#f2efe9"
          position={[4, 5, 3]}
          scale={[6, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#b9bec9"
          position={[-5, 2, -2]}
          scale={[5, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#e87b35"
          position={[0, -4, 2]}
          scale={[4, 4, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={2.4}
        color="#f2efe9"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-normalBias={0.02}
      />
      <pointLight position={[-3.5, -2.5, 3]} intensity={1.9} color="#e87b35" distance={10} />
      <pointLight
        ref={trackingLightRef}
        position={[2.5, 1.5, 3]}
        intensity={1.4}
        color={resonance ? "#e87b35" : "#c9f73a"}
        distance={10}
      />

      <group
        ref={rootGroupRef}
        position={[0, 0, 0]}
        onPointerDown={(e) => {
          dragRef.current.active = true;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.moved = 0;
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lastX;
          const dy = e.clientY - dragRef.current.lastY;
          dragRef.current.lastX = e.clientX;
          dragRef.current.lastY = e.clientY;
          dragRef.current.moved += Math.hypot(dx, dy);
          dragRef.current.targetYaw += dx * 0.0085;
          dragRef.current.targetPitch = MathUtils.clamp(
            dragRef.current.targetPitch + dy * 0.006,
            -0.8,
            0.8
          );
        }}
      >
        {/* Interactive shader core */}
        <mesh
          name="kinetic-core"
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => {
            e.stopPropagation();
            if (dragRef.current.moved < 8) {
              onToggleExpand();
            }
          }}
        >
          <icosahedronGeometry args={[0.92, 4]} />
          <KineticCoreShader ref={coreMatRef} key={KineticCoreMaterial.key} />
        </mesh>

        {/* Inner harmonic lattice visible cleanly when expanded or in resonance mode */}
        <mesh ref={innerLatticeRef}>
          <dodecahedronGeometry args={[1.18, 0]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          <Edges
            threshold={15}
            color={resonance ? "#e87b35" : "#c9f73a"}
          />
        </mesh>

        {/* Faceted brushed-titanium architectural cage */}
        <mesh ref={outerCageRef} castShadow receiveShadow>
          <icosahedronGeometry args={[1.45, 0]} />
          <meshStandardMaterial
            ref={cageMatRef}
            color="#191b20"
            metalness={0.92}
            roughness={0.24}
            transparent
            opacity={0.34}
          />
          <Edges
            threshold={15}
            color={resonance ? "#c9f73a" : expanded ? "#c9f73a" : hovered ? "#f2efe9" : "#6b707c"}
          />
        </mesh>

        {/* Primary tilted steel orbital ring + hidden interactive harmonic node */}
        <group rotation={[Math.PI / 3.1, Math.PI / 7, 0]}>
          <group ref={ringOneRef}>
            <mesh>
              <torusGeometry args={[1.95, 0.013, 16, 128]} />
              <meshStandardMaterial color="#9196a1" metalness={0.94} roughness={0.2} />
            </mesh>
            <mesh
              position={[1.95, 0, 0]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setNodeHovered(true);
              }}
              onPointerOut={() => setNodeHovered(false)}
              onClick={(e) => {
                e.stopPropagation();
                onToggleResonance();
              }}
            >
              <sphereGeometry args={[nodeHovered || resonance ? 0.08 : 0.055, 16, 16]} />
              <meshStandardMaterial
                color={resonance ? "#e87b35" : "#c9f73a"}
                emissive={resonance ? "#e87b35" : "#c9f73a"}
                emissiveIntensity={resonance ? 2.1 : 1.25}
                roughness={0.2}
              />
            </mesh>
          </group>
        </group>

        {/* Orthogonal copper-alloy orbital ring + warm amber node */}
        <group rotation={[-Math.PI / 3.6, -Math.PI / 4.2, Math.PI / 5]}>
          <group ref={ringTwoRef}>
            <mesh>
              <torusGeometry args={[2.32, 0.01, 16, 128]} />
              <meshStandardMaterial color="#b97548" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[-2.32, 0, 0]}>
              <sphereGeometry args={[0.045, 16, 16]} />
              <meshStandardMaterial
                color="#e87b35"
                emissive="#e87b35"
                emissiveIntensity={resonance ? 1.6 : 0.9}
                roughness={0.25}
              />
            </mesh>
          </group>
        </group>

        {/* Outer architectural reference ring */}
        <mesh ref={ringThreeRef} rotation={[Math.PI / 2.2, 0.35, 0]}>
          <torusGeometry args={[2.72, 0.006, 12, 128]} />
          <meshStandardMaterial color="#4f535d" metalness={0.85} roughness={0.35} />
        </mesh>

        {/* Deterministic subtle spatial dust */}
        <points ref={fieldRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color={resonance ? "#c9f73a" : "#d8d6d0"}
            size={resonance ? 0.032 : 0.025}
            sizeAttenuation
            transparent
            opacity={resonance ? 0.65 : 0.45}
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}
