"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";

const HEARTS = [
  { left: "6%", top: "18%", size: 18, delay: 0, duration: 7, color: "#FF8FB1" },
  { left: "16%", top: "72%", size: 14, delay: 1.4, duration: 8.5, color: "#B69CFF" },
  { left: "84%", top: "22%", size: 20, delay: 0.8, duration: 6.5, color: "#FF4F87" },
  { left: "91%", top: "68%", size: 16, delay: 2.1, duration: 9, color: "#FFC6A8" },
  { left: "48%", top: "12%", size: 12, delay: 1.9, duration: 7.5, color: "#8B5CF6" },
  { left: "73%", top: "82%", size: 15, delay: 0.4, duration: 8, color: "#FF8FB1" },
];

export function FloatingHearts({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 ${className}`}
    >
      {HEARTS.map((h, i) => (
        <motion.div
          key={i}
          initial={{ y: 0, opacity: 0.2 }}
          animate={{
            y: [-16, 16, -16],
            x: [-8, 8, -8],
            opacity: [0.18, 0.42, 0.18],
            rotate: [-8, 8, -8],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ left: h.left, top: h.top }}
          className="absolute"
        >
          <Heart
            style={{ width: h.size, height: h.size, color: h.color }}
            className="fill-current drop-shadow-sm"
          />
        </motion.div>
      ))}
    </div>
  );
}
