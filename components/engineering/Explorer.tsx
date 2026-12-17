"use client";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Photo from "../media/Photo";
const parts = [
  [
    "LED headlights",
    "A narrow light strip traces the front fenders, leaving the intake below uninterrupted.",
    24,
    63,
    "part0",
  ],
  [
    "Aerodynamic bodywork",
    "The roof drops behind the cockpit, guiding air toward the active wing.",
    48,
    40,
    "profile",
  ],
  [
    "Performance wheels",
    "Open spokes let heat escape from the brakes during repeated stops.",
    59,
    68,
    "part1",
  ],
  [
    "Rear spoiler",
    "The wing rises into the airflow to increase rear grip at speed.",
    89,
    44,
    "part3",
  ],
  [
    "Carbon fibre",
    "A stiff, lightweight carbon lip shapes the lower edge of the side intake.",
    76,
    71,
    "part2",
  ],
] as const;
export default function Explorer() {
  const [i, set] = useState(0);
  return (
    <section className="pad paper">
      <h2>Explore the exterior.</h2>
      <LayoutGroup>
        <div className="parts">
          <div className="car">
            <Photo id="v1" alt="V1 exterior with five inspection points" />
            {parts.map(([name, , x, y], j) => (
              <button
                className="dot"
                style={{ left: x + "%", top: y + "%" }}
                key={name}
                aria-label={j + 1 + " " + name}
                aria-pressed={i === j}
                onClick={() => set(j)}
              >
                {i === j && <motion.i layoutId="dot" />}
                {j + 1}
              </button>
            ))}
          </div>
          <div className="inspection" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <figure>
                  <Photo id={parts[i][4]} sizes="(max-width:800px) 90vw,30vw" />
                </figure>
                <h3>{parts[i][0]}</h3>
                <p>{parts[i][1]}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </LayoutGroup>
    </section>
  );
}
