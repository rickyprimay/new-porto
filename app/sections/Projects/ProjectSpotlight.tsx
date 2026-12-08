import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Magnetic } from "~/components/Motion/Magnetic";
import type { ProjectEntry } from "~/data/projects";
import { easeOutExpo } from "~/utils/motion";

interface ProjectSpotlightProps {
  project: ProjectEntry | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}

export function ProjectSpotlight({
  project,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}: ProjectSpotlightProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="spotlight-backdrop"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="spotlight-title"
        >
          <motion.div
            className="spotlight-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: easeOutExpo }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="spotlight-panel__bar">
              <span className="spotlight-panel__counter tabular-nums">
                {project.category} · {currentIndex + 1} / {totalCount}
              </span>

              <div className="spotlight-panel__nav">
                <button
                  type="button"
                  className="btn-outline spotlight-panel__nav-btn"
                  onClick={onPrev}
                  aria-label="Previous project"
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="btn-outline spotlight-panel__nav-btn"
                  onClick={onNext}
                  aria-label="Next project"
                >
                  Next
                </button>
                <button
                  type="button"
                  className="spotlight-panel__close"
                  onClick={onClose}
                  aria-label="Close project spotlight"
                >
                  Close
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={project.id}
                className="spotlight-panel__grid"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: easeOutExpo }}
              >
                {project.image && (
                  <div className="spotlight-panel__media">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="spotlight-panel__image"
                    />
                  </div>
                )}

                <div className="spotlight-panel__details">
                  <h3 id="spotlight-title" className="spotlight-panel__title">
                    {project.title}
                  </h3>

                  <p className="spotlight-panel__desc">{project.description}</p>

                  <div className="spotlight-panel__stack-wrap">
                    <p className="spotlight-panel__stack-label">Stack</p>
                    <p className="spotlight-panel__stack">
                      {project.techStack.join(" · ")}
                    </p>
                  </div>

                  <div className="spotlight-panel__links">
                    {project.liveUrl && (
                      <Magnetic strength={0.2}>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          <span>Open Live Release</span>
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M7 17L17 7" />
                            <path d="M7 7h10v10" />
                          </svg>
                        </a>
                      </Magnetic>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline"
                      >
                        Source Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
