import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { HeroFallback } from "~/components/Hero3D/HeroFallback";
import { Magnetic } from "~/components/Motion/Magnetic";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import { easeOutExpo } from "~/utils/motion";
import { profile } from "~/data/profile";
import "./Hero.css";

const HeroCanvas = lazy(() => import("~/components/Hero3D/HeroCanvas"));

interface HeroProps {
  resonance: boolean;
  onToggleResonance: () => void;
}

export function Hero({ resonance, onToggleResonance }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      scrollProgressRef.current = latest;
    });
  }, [scrollYProgress]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, []);

  const handleToggleExpand = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Full-bleed 3D Studio Stage */}
      <div
        className="hero__stage"
        data-cursor="Drag"
        data-cursor-variant="media"
      >
        {mounted ? (
          <Suspense fallback={<HeroFallback expanded={expanded} />}>
            <HeroCanvas
              expanded={expanded}
              resonance={resonance}
              onToggleExpand={handleToggleExpand}
              onToggleResonance={onToggleResonance}
              reducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
            />
          </Suspense>
        ) : (
          <HeroFallback expanded={expanded} />
        )}
      </div>

      {/* Foreground Architectural Typography */}
      <div className="hero__inner">
        <div className="hero__copy">
          <SplitTextReveal
            text={profile.name}
            as="h1"
            className="hero__name"
            immediate
          />

          <motion.p
            className="hero__lead"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: easeOutExpo }}
          >
            Software engineer crafting resilient web platforms, and native mobile apps.
          </motion.p>

          <motion.div
            className="hero__actions"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.34, ease: easeOutExpo }}
          >
            <Magnetic strength={0.24}>
              <button
                type="button"
                className="btn-primary"
                data-cursor="Explore"
                onClick={() => scrollToSection("projects")}
              >
                <span>Explore Projects</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </Magnetic>

            <a
              href="#contact"
              className="link-inline"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact");
              }}
            >
              Contact me
            </a>

            <Magnetic strength={0.18}>
              <button
                type="button"
                className="hero__scene-toggle"
                onClick={handleToggleExpand}
                aria-pressed={expanded}
              >
                <span className="hero__scene-dot" aria-hidden="true" />
                <span>{expanded ? "Collapse 3D core" : "Inspect 3D core"}</span>
              </button>
            </Magnetic>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
