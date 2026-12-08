import { useEffect, useState } from "react";

const SECTION_IDS = ["hero", "about", "experience", "projects", "skills", "contact"] as const;

export function useActiveSection(): string {
  const [activeSection, setActiveSection] = useState<string>("hero");

  useEffect(() => {
    let rafId: number | null = null;

    const checkActiveSection = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY + viewportHeight >= docHeight - 16) {
        setActiveSection(SECTION_IDS[SECTION_IDS.length - 1]);
        return;
      }

      const probeY = scrollY + viewportHeight * 0.35;
      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.offsetTop;
        const bottom = top + element.offsetHeight;
        if (probeY >= top && probeY < bottom) {
          setActiveSection(id);
          return;
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        checkActiveSection();
        rafId = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    checkActiveSection();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return activeSection;
}

export { SECTION_IDS };
