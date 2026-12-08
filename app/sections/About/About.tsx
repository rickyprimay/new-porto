import { useCallback, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Magnetic } from "~/components/Motion/Magnetic";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import { profile } from "~/data/profile";
import { easeOutExpo, revealUp, staggerSection } from "~/utils/motion";
import { AboutGreeting } from "./AboutGreeting";
import "./About.css";

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const pointerMotionX = useMotionValue(0);
  const pointerMotionY = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerMotionX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
      pointerMotionY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
    },
    [pointerMotionX, pointerMotionY]
  );

  const handlePointerLeave = useCallback(() => {
    pointerMotionX.set(0);
    pointerMotionY.set(0);
  }, [pointerMotionX, pointerMotionY]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-shell section-shell--alt"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="section-container">
        <motion.div
          className="about"
          variants={staggerSection}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.18 }}
        >
          <motion.div className="about__media" variants={revealUp}>
            <motion.div
              className="about__portrait-frame"
              initial={prefersReducedMotion ? false : { clipPath: "inset(8% 0% 8% 0%)", opacity: 0.7 }}
              whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: easeOutExpo }}
              style={prefersReducedMotion ? undefined : { y: portraitY }}
            >
              <img
                src={profile.profileImage}
                alt={profile.name}
                className="about__portrait"
                loading="lazy"
              />
            </motion.div>
            <div className="about__caption">
              <span>{profile.title}</span>
              <span className="tabular-nums">Indonesia</span>
            </div>
          </motion.div>

          <motion.div className="about__content" variants={revealUp}>
            <SplitTextReveal
              text="Engineering systems where clean architecture meets tactile craft"
              as="h2"
              className="section-heading about__heading"
            />

            <AboutGreeting pointerX={pointerMotionX} pointerY={pointerMotionY} />

            <div className="about__prose">
              <p>{profile.bio}</p>
              <p>{profile.philosophy}</p>
            </div>

            <div className="about__ledger">
              {profile.education.map((edu) => (
                <div key={edu.institution} className="about__ledger-item">
                  <h3 className="about__ledger-title">Education</h3>
                  <p className="about__ledger-primary">{edu.degree}</p>
                  <p className="about__ledger-meta tabular-nums">
                    {edu.institution} · {edu.year}
                    {edu.gpa ? ` · GPA ${edu.gpa}` : ""}
                  </p>
                </div>
              ))}
            </div>

            <div className="about__footer">
              <Magnetic strength={0.2}>
                <a
                  href={profile.resumeUrl}
                  download
                  className="btn-outline"
                  data-cursor="PDF"
                >
                  Download CV (PDF)
                </a>
              </Magnetic>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
