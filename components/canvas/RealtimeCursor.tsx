"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

interface RealtimeCursorProps {
  containerRef: RefObject<HTMLDivElement | null>;
}

const SPRING = { stiffness: 700, damping: 48, mass: 0.35 };

export default function RealtimeCursor({ containerRef }: RealtimeCursorProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, SPRING);
  const springY = useSpring(pointerY, SPRING);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const hasPosition = useRef(false);
  const isVisible = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const bounds = container.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      if (!hasPosition.current) {
        springX.jump(x);
        springY.jump(y);
        hasPosition.current = true;
      }

      pointerX.set(x);
      pointerY.set(y);
      if (!isVisible.current) {
        isVisible.current = true;
        setVisible(true);
      }
    };

    const onPointerLeave = () => {
      hasPosition.current = false;
      isVisible.current = false;
      setVisible(false);
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    return () => {
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [containerRef, pointerX, pointerY, springX, springY]);

  return (
    <motion.div
      aria-hidden="true"
      className={`realtime-cursor pointer-events-none absolute left-0 top-0 z-[60] transition-opacity duration-100 motion-reduce:transition-none ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      style={{ x: reduceMotion ? pointerX : springX, y: reduceMotion ? pointerY : springY }}
    >
      <svg width="58" height="42" viewBox="0 0 58 42" fill="none">
        <path
          d="M2 2v20l6-6 4 9 4-2-5-9 8-1L2 2Z"
          fill="#ff6b45"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
        <rect x="14" y="20" width="41" height="19" rx="9.5" fill="#ff6b45" />
        <text
          x="34.5"
          y="33"
          fill="white"
          fontFamily="Arial, sans-serif"
          fontSize="11"
          fontWeight="600"
          textAnchor="middle"
        >
          You
        </text>
      </svg>
    </motion.div>
  );
}
