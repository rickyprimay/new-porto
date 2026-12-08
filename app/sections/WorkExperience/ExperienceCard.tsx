import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ExperienceEntry } from "~/data/experiences";
import { easeOutExpo } from "~/utils/motion";

interface ExperienceCardProps {
  experience: ExperienceEntry;
  expanded: boolean;
  onToggle: () => void;
}

export function ExperienceCard({
  experience,
  expanded,
  onToggle,
}: ExperienceCardProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <article className={`exp-row ${expanded ? "exp-row--expanded" : ""}`}>
      <button
        type="button"
        className="exp-row__trigger"
        data-cursor={expanded ? "Less" : "Read"}
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <div className="exp-row__primary">
          <h3 className="exp-row__role">{experience.role}</h3>
          <p className="exp-row__company">{experience.company}</p>
        </div>

        <div className="exp-row__meta">
          <span className="exp-row__period tabular-nums">{experience.period}</span>
          {(experience.location || experience.workMode) && (
            <span className="exp-row__location">
              {experience.location}
              {experience.location && experience.workMode ? " · " : ""}
              {experience.workMode ?? ""}
            </span>
          )}
        </div>

        <span className="exp-row__toggle" aria-hidden="true">
          {expanded ? "Less" : "Details"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            className="exp-row__details"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: easeOutExpo }}
          >
            <div className="exp-row__details-inner">
              <p className="exp-row__description">{experience.description}</p>

              <ul className="exp-row__highlights">
                {experience.highlights.map((highlight, i) => (
                  <li key={i} className="exp-row__highlight">
                    {highlight}
                  </li>
                ))}
              </ul>

              {experience.techStack && experience.techStack.length > 0 && (
                <p className="exp-row__stack">
                  {experience.techStack.join(" · ")}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
