import { useState } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { easeOutExpo } from "~/utils/motion";

const GREETING_CHARS = ["H", "e", "l", "l", "o", "!"] as const;

interface AboutGreetingProps {
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}

export function AboutGreeting({ pointerX, pointerY }: AboutGreetingProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState(false);

  const rawParallaxX = useTransform(pointerX, [-1, 1], [-10, 10]);
  const rawParallaxY = useTransform(pointerY, [-1, 1], [-7, 7]);
  const rawHandX = useTransform(pointerX, [-1, 1], [-16, 16]);
  const rawHandY = useTransform(pointerY, [-1, 1], [-12, 12]);

  const springConfig = { stiffness: 180, damping: 24, mass: 0.5 };
  const parallaxX = useSpring(rawParallaxX, springConfig);
  const parallaxY = useSpring(rawParallaxY, springConfig);
  const handX = useSpring(rawHandX, springConfig);
  const handY = useSpring(rawHandY, springConfig);

  return (
    <motion.div
      className={`about-greeting ${hovered ? "about-greeting--hovered" : ""}`}
      aria-label="Hello!"
      style={
        prefersReducedMotion ? undefined : { x: parallaxX, y: parallaxY }
      }
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      data-cursor="Wave"
    >
      <span className="about-greeting__word" aria-hidden="true">
        {GREETING_CHARS.map((char, index) => {
          const isAccent = char === "!";
          return (
            <motion.span
              key={`${char}-${index}`}
              className={`about-greeting__char-wrap ${
                isAccent ? "about-greeting__char-wrap--accent" : ""
              }`}
              initial={
                prefersReducedMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 38,
                      rotate: index % 2 === 0 ? -6 : 6,
                    }
              }
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.65,
                delay: index * 0.055,
                ease: easeOutExpo,
              }}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: -8,
                      rotate: index % 2 === 0 ? -4 : 4,
                      transition: { type: "spring", stiffness: 360, damping: 22 },
                    }
              }
            >
              <span
                className="about-greeting__char-float"
                style={{ animationDelay: `${index * 0.32}s` }}
              >
                {char}
              </span>
            </motion.span>
          );
        })}
      </span>

      <motion.span
        className="about-greeting__hand-stage"
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { x: handX, y: handY }}
        initial={
          prefersReducedMotion
            ? false
            : { opacity: 0, scale: 0.6, rotate: -18 }
        }
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{
          duration: 0.65,
          delay: 0.36,
          ease: easeOutExpo,
        }}
        whileHover={
          prefersReducedMotion
            ? undefined
            : {
                scale: 1.12,
                rotate: 12,
                transition: { type: "spring", stiffness: 320, damping: 18 },
              }
        }
      >
        <span className="about-greeting__hand">👋</span>
      </motion.span>
    </motion.div>
  );
}
