import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import {
  projects,
  projectCategories,
  type ProjectCategory,
  type ProjectEntry,
} from "~/data/projects";
import { ProjectCard } from "./ProjectCard";
import { ProjectSpotlight } from "./ProjectSpotlight";
import { easeOutExpo, revealUp, staggerSection, uiSpring } from "~/utils/motion";
import "./Projects.css";

export function Projects() {
  const [filter, setFilter] = useState<ProjectCategory>("All");
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const filteredProjects = useMemo(
    () =>
      filter === "All"
        ? projects
        : projects.filter((project) => project.category === filter),
    [filter]
  );

  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const archiveProjects = filteredProjects.filter((p) => !p.featured);

  const spotlightIndex = spotlightId
    ? filteredProjects.findIndex((p) => p.id === spotlightId)
    : -1;
  const activeSpotlight: ProjectEntry | null =
    spotlightIndex >= 0 ? filteredProjects[spotlightIndex] : null;

  const handleInspect = (project: ProjectEntry) => {
    setSpotlightId(project.id);
  };

  const handlePrev = () => {
    if (filteredProjects.length === 0) return;
    const nextIdx =
      (spotlightIndex - 1 + filteredProjects.length) % filteredProjects.length;
    setSpotlightId(filteredProjects[nextIdx].id);
  };

  const handleNext = () => {
    if (filteredProjects.length === 0) return;
    const nextIdx = (spotlightIndex + 1) % filteredProjects.length;
    setSpotlightId(filteredProjects[nextIdx].id);
  };

  return (
    <section id="projects" className="section-shell section-shell--alt">
      <div className="section-container">
        <motion.div
          className="projects__header"
          variants={staggerSection}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          <div>
            <SplitTextReveal
              text="Selected work shipped to production"
              as="h2"
              className="section-heading projects__heading"
            />
            <motion.p className="projects__subtitle" variants={revealUp}>
              From App Store and Google Play social platforms to full-stack web marketplaces and AI-integrated tools.
            </motion.p>
          </div>

          <motion.div
            className="projects__tabs"
            role="tablist"
            aria-label="Filter projects by platform"
            variants={revealUp}
          >
            {projectCategories.map((cat) => {
              const selected = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`projects__tab ${selected ? "projects__tab--active" : ""}`}
                  onClick={() => setFilter(cat)}
                >
                  {selected && (
                    <motion.span
                      layoutId="projectTabPill"
                      className="projects__tab-pill"
                      transition={uiSpring}
                      aria-hidden="true"
                    />
                  )}
                  <span className="projects__tab-label">{cat}</span>
                </button>
              );
            })}
          </motion.div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: easeOutExpo }}
          >
            {featuredProjects.length > 0 && (
              <div className="projects__showcase">
                {featuredProjects.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="featured"
                    reversed={index % 2 === 1}
                    onInspect={handleInspect}
                  />
                ))}
              </div>
            )}

            {archiveProjects.length > 0 && (
              <div className="projects__archive">
                <h3 className="projects__archive-heading">Additional Builds</h3>
                <div className="projects__archive-grid">
                  {archiveProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      variant="compact"
                      onInspect={handleInspect}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <ProjectSpotlight
        project={activeSpotlight}
        onClose={() => setSpotlightId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        currentIndex={spotlightIndex}
        totalCount={filteredProjects.length}
      />
    </section>
  );
}
