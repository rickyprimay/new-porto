import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cursorSpring } from "~/utils/motion";
import "./CustomCursor.css";

interface CursorMeta {
  active: boolean;
  label: string;
  variant: "default" | "action" | "media";
}

export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [meta, setMeta] = useState<CursorMeta>({
    active: false,
    label: "",
    variant: "default",
  });

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, cursorSpring);
  const y = useSpring(rawY, cursorSpring);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)");
    const updateCapability = () => setEnabled(finePointer.matches);
    updateCapability();
    finePointer.addEventListener("change", updateCapability);
    return () => finePointer.removeEventListener("change", updateCapability);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const resolveTarget = (target: EventTarget | null): CursorMeta => {
      if (!(target instanceof Element)) {
        return { active: false, label: "", variant: "default" };
      }

      const labeled = target.closest<HTMLElement>("[data-cursor]");
      if (labeled) {
        const label = labeled.dataset.cursor ?? "";
        const variant =
          labeled.dataset.cursorVariant === "media"
            ? "media"
            : "action";
        return { active: true, label, variant };
      }

      const interactive = target.closest("a, button, [role='tab'], [role='button']");
      if (interactive) {
        return { active: true, label: "", variant: "action" };
      }

      return { active: false, label: "", variant: "default" };
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const nextMeta = resolveTarget(e.target);
      setMeta((prev) =>
        prev.active === nextMeta.active &&
        prev.label === nextMeta.label &&
        prev.variant === nextMeta.variant
          ? prev
          : nextMeta
      );
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const hasLabel = meta.label.length > 0;
  const ringScale = pressed ? 0.85 : hasLabel ? 1.8 : meta.active ? 1.45 : 1;

  return (
    <motion.div
      className={`custom-cursor ${visible ? "custom-cursor--visible" : ""} ${
        meta.active ? "custom-cursor--active" : ""
      } ${hasLabel ? "custom-cursor--labeled" : ""}`}
      style={{ x, y }}
      aria-hidden="true"
    >
      <motion.div
        className="custom-cursor__ring"
        animate={{
          scale: ringScale,
          borderColor: hasLabel
            ? "rgba(201, 247, 58, 0.9)"
            : meta.active
              ? "rgba(201, 247, 58, 0.65)"
              : "rgba(242, 239, 233, 0.35)",
          backgroundColor: hasLabel
            ? "rgba(10, 10, 11, 0.88)"
            : "rgba(10, 10, 11, 0)",
        }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence mode="wait">
          {hasLabel && (
            <motion.span
              key={meta.label}
              className="custom-cursor__label"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.14 }}
            >
              {meta.label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      {!hasLabel && <span className="custom-cursor__dot" />}
    </motion.div>
  );
}
