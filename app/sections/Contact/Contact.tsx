import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Magnetic } from "~/components/Motion/Magnetic";
import { SplitTextReveal } from "~/components/Motion/SplitTextReveal";
import { profile } from "~/data/profile";
import { revealUp, staggerSection } from "~/utils/motion";
import "./Contact.css";

interface ContactProps {
  resonance: boolean;
  onToggleResonance: () => void;
}

export function Contact({ resonance, onToggleResonance }: ContactProps) {
  const [copied, setCopied] = useState(false);
  const [pingCount, setPingCount] = useState(0);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleFooterExperiment = () => {
    setPingCount((count) => count + 1);
    onToggleResonance();
  };

  return (
    <section id="contact" className="section-shell section-shell--alt contact-section">
      <div className="section-container">
        <motion.div
          className="contact"
          variants={staggerSection}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.div className="contact__main" variants={revealUp}>
            <SplitTextReveal
              text="Let's build your next digital product together"
              as="h2"
              className="contact__heading"
            />

            <p className="contact__lead">
              Available for frontend engineering, mobile product architecture, and interactive web collaborations.
            </p>

            <div className="contact__actions">
              <Magnetic strength={0.24}>
                <a
                  href={`mailto:${profile.email}`}
                  className="btn-primary"
                  data-cursor="Mail"
                >
                  <span>{profile.email}</span>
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
                    <path d="M7 17L17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </a>
              </Magnetic>

              <button
                type="button"
                className="btn-outline"
                data-cursor="Copy"
                onClick={handleCopyEmail}
              >
                {copied ? "Copied to clipboard" : "Copy email address"}
              </button>
            </div>
          </motion.div>

          <motion.div className="contact__bottom" variants={revealUp}>
            <div className="contact__socials">
              {profile.socialLinks.map((link) => (
                <a
                  key={link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact__social-link"
                  data-cursor="Open"
                >
                  <span>{link.platform}</span>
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
              ))}
            </div>

            <footer className="contact__footer">
              <p className="tabular-nums">
                &copy; {new Date().getFullYear()} {profile.name}
              </p>
              <button
                type="button"
                className="contact__easter"
                onClick={handleFooterExperiment}
                aria-pressed={resonance}
                title="Toggle 3D core harmonic resonance"
              >
                {resonance
                  ? `Harmonic core active (${pingCount || 1})`
                  : "Engineered with R3F"}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
