import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Magnetic } from "~/components/Motion/Magnetic";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import { profile } from "~/data/profile";
import { revealUp, staggerSection, uiSpring } from "~/utils/motion";
import "./Skills.css";

const DISCIPLINES = [
  "All",
  "Frontend",
  "Mobile",
  "Backend",
  "Tools & DevOps",
  "Architecture",
] as const;

type DisciplineFilter = (typeof DISCIPLINES)[number];

export function Skills() {
  const [discipline, setDiscipline] = useState<DisciplineFilter>("All");
  const prefersReducedMotion = useReducedMotion() ?? false;

  const visibleSkillGroups =
    discipline === "All"
      ? profile.skills
      : discipline === "Architecture"
        ? []
        : profile.skills.filter((group) => group.category === discipline);

  const showArchitecture = discipline === "All" || discipline === "Architecture";

  return (
    <section id="skills" className="section-shell">
      <div className="section-container">
        <motion.div
          className="skills"
          variants={staggerSection}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
        >
          <motion.div className="skills__header" variants={revealUp}>
            <div>
              <SplitTextReveal
                text="Technical stack and architectural foundations"
                as="h2"
                className="section-heading skills__heading"
              />
              <p className="skills__subtitle">
                Core languages, frameworks, and structural patterns used across shipped web, mobile, and backend systems.
              </p>
            </div>

            <div className="skills__controls">
              <div
                className="skills__tabs"
                role="tablist"
                aria-label="Filter technical capabilities"
              >
                {DISCIPLINES.map((item) => {
                  const selected = discipline === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`skills__tab ${selected ? "skills__tab--active" : ""}`}
                      onClick={() => setDiscipline(item)}
                    >
                      {selected && (
                        <motion.span
                          layoutId="skillsTabPill"
                          className="skills__tab-pill"
                          transition={uiSpring}
                          aria-hidden="true"
                        />
                      )}
                      <span className="skills__tab-label">{item}</span>
                    </button>
                  );
                })}
              </div>

              <Magnetic strength={0.22}>
                <a
                  href={profile.resumeUrl}
                  download
                  className="btn-primary"
                  data-cursor="PDF"
                  aria-label="Download full CV as PDF"
                >
                  <span>Download Full CV</span>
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
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
              </Magnetic>
            </div>
          </motion.div>

          {/* Editorial Capability Matrix */}
          <motion.div className="skills__matrix" variants={revealUp}>
            {visibleSkillGroups.map((group) => (
              <div key={group.category} className="skills__row">
                <h3 className="skills__row-label">{group.category}</h3>
                <ul className="skills__row-list">
                  {group.items.map((item) => (
                    <li key={item} className="skills__row-item">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {showArchitecture && (
              <>
                <div className="skills__row">
                  <h3 className="skills__row-label">Mobile Architecture</h3>
                  <ul className="skills__row-list">
                    {profile.architecture.mobile.map((pattern) => (
                      <li key={pattern} className="skills__row-item">
                        {pattern}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="skills__row">
                  <h3 className="skills__row-label">Web Architecture</h3>
                  <ul className="skills__row-list">
                    {profile.architecture.web.map((pattern) => (
                      <li key={pattern} className="skills__row-item">
                        {pattern}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </motion.div>

          {/* Academic & Community Ledger */}
          <motion.div className="skills__credentials" variants={revealUp}>
            <div className="skills__cred-column">
              <h3 className="skills__cred-heading">Academic Background</h3>
              {profile.education.map((edu) => (
                <div key={edu.institution} className="skills__cred-entry">
                  <div className="skills__cred-top">
                    <p className="skills__cred-title">{edu.degree}</p>
                    <span className="skills__cred-year tabular-nums">{edu.year}</span>
                  </div>
                  <p className="skills__cred-sub">
                    {edu.institution}
                    {edu.gpa ? ` · GPA ${edu.gpa}` : ""}
                  </p>
                  {edu.description && (
                    <p className="skills__cred-desc">{edu.description}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="skills__cred-column">
              <h3 className="skills__cred-heading">Organizations &amp; Certifications</h3>
              {profile.certifications.map((cert) => (
                <div key={cert.name} className="skills__cred-entry">
                  <div className="skills__cred-top">
                    <p className="skills__cred-title">{cert.name}</p>
                    <span className="skills__cred-year tabular-nums">{cert.year}</span>
                  </div>
                  <p className="skills__cred-sub">{cert.issuer}</p>
                </div>
              ))}

              {profile.organizationAndCommunities.map((org) => (
                <div key={org.name} className="skills__cred-entry">
                  <div className="skills__cred-top">
                    <p className="skills__cred-title">{org.name}</p>
                    <span className="skills__cred-year tabular-nums">{org.year}</span>
                  </div>
                  <p className="skills__cred-sub">{org.position}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
