import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { ProjectEntry } from "~/data/projects";
import { revealFast } from "~/utils/motion";

interface ProjectCardProps {
  project: ProjectEntry;
  variant: "featured" | "compact";
  reversed?: boolean;
  onInspect: (project: ProjectEntry) => void;
}

export function ProjectCard({
  project,
  variant,
  reversed = false,
  onInspect,
}: ProjectCardProps) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rotateX, { stiffness: 220, damping: 24 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 220, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !mediaRef.current) return;
    const rect = mediaRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const nx = px / 100 - 0.5;
    const ny = py / 100 - 0.5;
    rotateY.set(nx * 7);
    rotateX.set(-ny * 7);
    if (frameRef.current) {
      frameRef.current.style.setProperty("--sheen-x", `${px.toFixed(1)}%`);
      frameRef.current.style.setProperty("--sheen-y", `${py.toFixed(1)}%`);
    }
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
      className={`project-item project-item--${variant} ${reversed ? "project-item--reversed" : ""}`}
      variants={revealFast}
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.14 }}
    >
      {project.image && (
        <div
          ref={mediaRef}
          className="project-item__media-stage"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          data-cursor="Inspect"
          data-cursor-variant="media"
        >
          <motion.div
            ref={frameRef}
            className="project-item__media-frame"
            style={
              prefersReducedMotion
                ? undefined
                : { rotateX: smoothRotateX, rotateY: smoothRotateY }
            }
          >
            <button
              type="button"
              onClick={() => onInspect(project)}
              aria-label={`Inspect ${project.title}`}
              className="project-item__media-link"
            >
              <img
                src={project.image}
                alt={project.title}
                className="project-item__image"
                loading="lazy"
              />
              <span className="project-item__sheen" aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      )}

      <div className="project-item__body">
        <p className="project-item__category">{project.category}</p>

        <h3 className="project-item__title">
          <button
            type="button"
            className="project-item__title-btn"
            data-cursor="Inspect"
            onClick={() => onInspect(project)}
          >
            {project.title}
          </button>
        </h3>

        <p className="project-item__description">{project.description}</p>

        <p className="project-item__stack">{project.techStack.join(" · ")}</p>

        <div className="project-item__links">
          <button
            type="button"
            className="link-inline"
            onClick={() => onInspect(project)}
          >
            <span>Inspect Case</span>
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-inline"
              data-cursor="Open"
            >
              <span>Live Release</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-inline"
              data-cursor="Open"
            >
              <span>Source Code</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
