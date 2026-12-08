import { Component, useEffect, useState, type ReactNode, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { KineticSculpture } from "./KineticSculpture";
import { HeroFallback } from "./HeroFallback";

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export interface HeroCanvasProps {
  expanded: boolean;
  resonance: boolean;
  onToggleExpand: () => void;
  onToggleResonance: () => void;
  reducedMotion: boolean;
  pointerRef: RefObject<{ x: number; y: number }>;
  scrollProgressRef: RefObject<number>;
}

export default function HeroCanvas({
  expanded,
  resonance,
  onToggleExpand,
  onToggleResonance,
  reducedMotion,
  pointerRef,
  scrollProgressRef,
}: HeroCanvasProps) {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  if (!webglReady) {
    return <HeroFallback expanded={expanded} />;
  }

  return (
    <WebGLErrorBoundary fallback={<HeroFallback expanded={expanded} />}>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.06, 6.4], fov: 38 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
        onPointerMissed={() => {
          if (expanded) onToggleExpand();
        }}
        style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
      >
        <KineticSculpture
          expanded={expanded}
          resonance={resonance}
          onToggleExpand={onToggleExpand}
          onToggleResonance={onToggleResonance}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          scrollProgressRef={scrollProgressRef}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
