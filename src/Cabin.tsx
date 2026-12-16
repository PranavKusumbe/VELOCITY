import { motion } from "framer-motion";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Caption, Switch } from "./ui";
const points = [
  [
    "Steering wheel",
    26,
    54,
    "A compact, flat-bottom wheel leaves a clear view of the speed readout.",
  ],
  [
    "Instruments",
    30,
    40,
    "The digital cluster puts speed at the centre, with power and recovery beside it.",
  ],
  [
    "Carbon dash",
    66,
    43,
    "A single carbon-fibre panel sweeps from door to door.",
  ],
  [
    "Bucket seats",
    84,
    89,
    "High side bolsters hold the driver in position through quick changes of direction.",
  ],
  [
    "Ambient light",
    78,
    50,
    "A thin strip follows the dashboard and continues into both doors.",
  ],
] as const;
export const lamps = ["#bcff00", "#55dfff", "#ba84ff", "#ff6950"];
export function Cabin({
  trim = 0,
  light = 0,
  focus = -1,
  select,
  zoom = 1,
  pan = 0,
}: {
  trim?: number;
  light?: number;
  focus?: number;
  select?: (i: number) => void;
  zoom?: number;
  pan?: number;
}) {
  const [, x, y] = points[focus] || ["", 50, 50],
    color = lamps[light];
  return (
    <div className="cabin">
      <motion.div
        animate={{
          scale: focus < 0 ? zoom : 1.52,
          x: focus < 0 ? pan + "%" : (50 - x) * 0.5 + "%",
          y: (50 - y) * 0.5 + "%",
        }}
        transition={{ type: "spring", stiffness: 80, damping: 19 }}
      >
        <img
          src="/cabin.webp"
          alt="V1 cockpit with a panoramic carbon dashboard"
          loading="lazy"
        />
        <img
          className="seats"
          src="/cabin.webp"
          alt=""
          loading="lazy"
          style={{
            filter: [
              "brightness(.33)",
              "brightness(2.6)",
              "sepia(1) saturate(3.5) hue-rotate(-20deg) brightness(1.36)",
            ][trim],
          }}
        />
        <i style={{ background: color, boxShadow: "0 0 12px 2px " + color }} />
        {select &&
          points.map(([name, x, y], i) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={i === focus}
              className="hot"
              style={{ left: x + "%", top: y + "%" }}
              onClick={() => select(focus === i ? -1 : i)}
            >
              <Plus size={16} />
            </button>
          ))}
      </motion.div>
    </div>
  );
}
export function Explore() {
  const [focus, set] = useState(-1),
    [light, color] = useState(0);
  return (
    <section className="explore">
      <small>02 / Interior</small>
      <h2>Inside the V1</h2>
      <Cabin focus={focus} light={light} select={set} />
      <div className="exploreRow">
        <div>
          <Switch
            index={focus + 1}
            items={["Panorama", ...points.map((p) => p[0])]}
            onChange={(i) => set(i - 1)}
          />
          <Caption
            text={
              points[focus]?.[3] ||
              "Choose a hotspot for a closer look at the cockpit."
            }
          />
        </div>
        <div>
          <small>Ambient light</small>
          <Switch
            items={["Lime", "Ice", "Violet", "Coral"]}
            index={light}
            onChange={color}
          />
        </div>
      </div>
    </section>
  );
}
