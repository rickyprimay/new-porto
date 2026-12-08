import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Route } from "./+types/home";
import { Navbar } from "~/components/Navbar";
import { CustomCursor } from "~/components/Motion/CustomCursor";
import { Hero } from "~/sections/Hero/Hero";
import { About } from "~/sections/About/About";
import { WorkExperience } from "~/sections/WorkExperience/WorkExperience";
import { Projects } from "~/sections/Projects/Projects";
import { Skills } from "~/sections/Skills/Skills";
import { Contact } from "~/sections/Contact/Contact";
import { useKonamiCode } from "~/hooks/useKonamiCode";
import { easeOutExpo } from "~/utils/motion";

export function meta({}: Route.MetaArgs) {
  const title = "Ricky Primayuda Putra | Software Engineer";
  const description =
    "Portfolio of Ricky Primayuda Putra, Software Engineer crafting modern digital products with clean architecture, and thoughtful user experiences.";
  const image = "https://www.rickyprimay.tech/assets/me.jpeg";
  const url = "https://www.rickyprimay.tech/";

  return [
    { title },
    { name: "description", content: description },
    {
      name: "keywords",
      content:
        "Ricky Primayuda Putra, Software Engineer, Mobile Developer, Web Developer, React, Next.js, Flutter, Three.js, Portfolio, Frontend Engineer, Full Stack Developer",
    },
    { name: "author", content: "Ricky Primayuda Putra" },
    { name: "robots", content: "index, follow" },

    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:site_name", content: "Ricky Primayuda Putra" },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:creator", content: "@rickyprimay" },
  ];
}

export default function Home() {
  const [resonance, setResonance] = useState(false);

  const toggleResonance = useCallback(() => {
    setResonance((prev) => !prev);
  }, []);

  useKonamiCode(toggleResonance);

  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <Hero resonance={resonance} onToggleResonance={toggleResonance} />
        <About />
        <WorkExperience />
        {/* <Projects /> */}
        <Skills />
        <Contact resonance={resonance} onToggleResonance={toggleResonance} />
      </main>

      <AnimatePresence>
        {resonance && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: easeOutExpo }}
            style={{
              position: "fixed",
              right: "1.25rem",
              bottom: "1.25rem",
              zIndex: 120,
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.625rem 1rem",
              backgroundColor: "rgba(17, 18, 20, 0.96)",
              border: "1px solid rgba(201, 247, 58, 0.5)",
              borderRadius: "999px",
              fontSize: "0.875rem",
              color: "#f2efe9",
            }}
          >
            <span>Harmonic resonance active</span>
            <button
              type="button"
              onClick={toggleResonance}
              style={{
                color: "#c9f73a",
                fontWeight: 600,
                fontSize: "0.875rem",
              }}
            >
              Reset
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
