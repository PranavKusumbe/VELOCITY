"use client";
import {
  m as motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  animate,
} from "framer-motion";
import { useRef, useState } from "react";
import Photo from "../media/Photo";
const exterior = [
  [
    "front",
    "Light signature",
    "A thin LED blade follows the leading edge of each fender.",
  ],
  [
    "profile",
    "Low by design",
    "A floor-mounted battery leaves room for a low roofline.",
  ],
  ["rear", "Active aero", "A raised wing adds downforce at speed."],
];
const interior = [
  [
    "cabin",
    "In clear view",
    "The instruments sit directly in the driver’s line of sight.",
  ],
  [
    "seat0",
    "Lateral support",
    "Deep side bolsters support the shoulders through each turn.",
  ],
  [
    "seat1",
    "Saddle leather",
    "Warm leather meets exposed carbon along the centre console.",
  ],
];
export function Story({ inside = false }) {
  const [ready, prepare] = useState(false);
  const ref = useRef(null),
    [i, set] = useState(0),
    reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const scale = useTransform(p, [0, 1], [1, 1.04]),
    y = useTransform(p, [0, 1], ["2%", "-2%"]),
    progress = useSpring(p, { stiffness: 120, damping: 26 });
  useMotionValueEvent(p, "change", (v) =>
    set(Math.max(0, Math.min(2, Math.floor(v * 3)))),
  );
  const list = inside ? interior : exterior;
  return (
    <div ref={ref} className="story">
      <motion.section
        className="stage"
        viewport={{ once: true, margin: "300px" }}
        onViewportEnter={() => prepare(true)}
      >
        <motion.div className="showcase" style={reduce ? {} : { scale, y }}>
          {list.map(([id, title], j) => (
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: i === j ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.48 }}
              key={id}
            >
              {(ready || i === j) && <Photo id={id} fit alt={title} />}
            </motion.div>
          ))}
        </motion.div>
        <div className="caption">
          <small>0{i + 1} / 03</small>
          <h2 key={i}>{list[i][1]}</h2>
          <p>{list[i][2]}</p>
        </div>
        <motion.div
          style={{ scaleX: reduce ? (i + 1) / 3 : progress }}
          className="progress"
        />
      </motion.section>
    </div>
  );
}
function NumberStat({
  value,
  unit,
  label,
}: {
  value: number;
  unit: string;
  label: string;
}) {
  const mv = useMotionValue(0),
    [num, set] = useState(0),
    reduce = useReducedMotion();
  useMotionValueEvent(mv, "change", set);
  return (
    <motion.div
      viewport={{ once: true }}
      onViewportEnter={() => {
        if (reduce) set(value);
        else animate(mv, value, { duration: 1.1, ease: "easeOut" });
      }}
    >
      <h3>
        {num.toLocaleString("en-US", {
          maximumFractionDigits: value === 1.8 ? 1 : 0,
        })}{" "}
        <span>{unit}</span>
      </h3>
      {label}
    </motion.div>
  );
}
export function Stats() {
  return (
    <section className="paper pad">
      <small>V1 / Fictional concept specifications</small>
      <div className="stats">
        <NumberStat value={1900} unit="hp" label="Peak output" />
        <NumberStat value={1.8} unit="s" label="0–100 km/h" />
        <NumberStat value={280} unit="km/h" label="Electronically limited" />
        <NumberStat value={650} unit="km" label="Estimated range" />
      </div>
    </section>
  );
}
export function Detail({ id, alt }: { id: string; alt: string }) {
  return (
    <motion.figure
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.75 }}
    >
      <Photo id={id} alt={alt} sizes="(max-width:700px) 95vw,45vw" />
    </motion.figure>
  );
}
