import { motion, useReducedMotion } from "framer-motion";
import { easeOutExpo } from "~/utils/motion";

interface SplitTextRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  immediate?: boolean;
  delay?: number;
}

export function SplitTextReveal({
  text,
  as = "h2",
  className = "",
  immediate = false,
  delay = 0,
}: SplitTextRevealProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const words = text.split(" ");
  const Tag = as;

  if (prefersReducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "bottom",
            maxWidth: "100%",
            marginRight: index < words.length - 1 ? "0.26em" : 0,
          }}
        >
          <motion.span
            style={{ display: "inline-block" }}
            initial={{ y: "105%", opacity: 0.01 }}
            {...(immediate
              ? { animate: { y: "0%", opacity: 1 } }
              : {
                  whileInView: { y: "0%", opacity: 1 },
                  viewport: { once: true, amount: 0.35 },
                })}
            transition={{
              duration: 0.62,
              delay: delay + index * 0.04,
              ease: easeOutExpo,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
