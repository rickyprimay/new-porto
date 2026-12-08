import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import { experiences } from "~/data/experiences";
import { ExperienceCard } from "./ExperienceCard";
import { revealUp, staggerSection } from "~/utils/motion";
import "./WorkExperience.css";

export function WorkExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [expandedId, setExpandedId] = useState<string>(experiences[0]?.id ?? "");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const ledgerProgress = useTransform(scrollYProgress, [0.1, 0.85], [0, 1]);

  const handleToggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? "" : id));
  };

  return (
    <section id="experience" ref={sectionRef} className="section-shell">
      <div className="section-container">
        <motion.div
          className="experience"
          variants={staggerSection}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          <motion.div className="experience__intro" variants={revealUp}>
            <SplitTextReveal
              text="Production engineering across banking, social apps, and web platforms"
              as="h2"
              className="section-heading experience__heading"
            />
            <p className="experience__summary">
              Delivering microfrontends, cross-platform mobile releases on App Store and Google Play, and scalable API architectures.
            </p>
            <div className="experience__meter" aria-hidden="true">
              <motion.div
                className="experience__meter-fill"
                style={prefersReducedMotion ? undefined : { scaleX: ledgerProgress }}
              />
            </div>
          </motion.div>

          <div className="experience__ledger">
            {experiences.map((exp, index) => (
              <ExperienceCard
                key={`${exp.id}-${index}`}
                experience={exp}
                expanded={expandedId === exp.id}
                onToggle={() => handleToggle(exp.id)}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
