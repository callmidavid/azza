"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  color: string;
  shape: "rect" | "circle" | "star";
  delay: number;
}

const COLORS = ["#0F3D2E", "#B52B27", "#E3B64B", "#FFFDF9", "#16523E", "#E7BE5E"];

function buildParticles(count = 36): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + ((i % 3) - 1) * 0.2;
    const distance = 120 + ((i * 37) % 180);
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 40,
      rotate: ((i * 73) % 360) - 180,
      scale: 0.75 + ((i * 19) % 60) / 100,
      color: COLORS[i % COLORS.length],
      shape: i % 3 === 0 ? "circle" : i % 3 === 1 ? "rect" : "star",
      delay: (i % 6) * 0.02,
    };
  });
}

export function ConfettiBurst({ trigger = true }: { trigger?: boolean }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(trigger);
  const [particles] = useState<Particle[]>(() => buildParticles(38));

  useEffect(() => {
    if (!trigger) return;
    const timer = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(timer);
  }, [trigger]);

  if (!trigger || !visible || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      <div className="relative h-0 w-0">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: p.x,
              y: [0, p.y - 30, p.y + 140],
              scale: [0, p.scale, p.scale * 0.8, 0],
              opacity: [1, 1, 0.9, 0],
              rotate: p.rotate,
            }}
            transition={{
              duration: 1.45,
              delay: p.delay,
              ease: [0.2, 0.9, 0.3, 1],
            }}
            className="absolute block"
            style={{
              width: p.shape === "rect" ? "11px" : "10px",
              height: p.shape === "rect" ? "7px" : "10px",
              borderRadius: p.shape === "circle" ? "999px" : p.shape === "rect" ? "2px" : "3px",
              backgroundColor: p.color,
              boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
