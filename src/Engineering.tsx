import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Stage, Next, Caption, Switch, Mask } from "./ui";
const parts = [
  "Exterior body",
  "Monocoque",
  "Battery platform",
  "Quad motors",
  "Suspension",
  "Wheels",
];
const copy = [
  "The sculpted outer shell guides air from the low nose into deep channels along the doors.",
  "A rigid carbon-fibre passenger cell carries suspension loads around the cockpit.",
  "The flat pack sits between the axles to keep mass low and close to the centre.",
  "Four independent motors let each wheel request a different amount of torque.",
  "Double wishbones control wheel alignment as the springs compress through a turn.",
  "Lightweight turbine spokes let air reach the brake discs while limiting rotating mass.",
];
function Assembly() {
  const ref = useRef(null),
    { scrollYProgress: p } = useScroll({
      target: ref,
      offset: ["start start", "end end"],
    });
  const [part, set] = useState(-1);
  const last = useRef(-1);
  useMotionValueEvent(p, "change", (v) => {
    const i = Math.min(5, Math.floor(v * 7) - 1);
    if (i !== last.current) {
      set(i);
      last.current = i;
    }
  });
  return (
    <section className="long" ref={ref}>
      <div className="stickyStage machine">
        <article>
          <small>01 / Architecture</small>
          <h1>
            <Mask>The machine</Mask>
          </h1>
          <Caption
            text={
              copy[part] ||
              "Scroll to separate the V1 into six assemblies, or select a component to inspect it."
            }
          />
        </article>
        <Stage
          explode
          progress={p}
          part={part}
          select={(i) => set(i === part ? -1 : i)}
        />
        <div className="parts">
          <Switch
            items={["Assembly", ...parts]}
            index={part + 1}
            onChange={(i) => set(i - 1)}
          />
        </div>
        <motion.div className="meter" style={{ scaleX: p }} />
      </div>
    </section>
  );
}
function Wind() {
  const [speed, setSpeed] = useState(180),
    [wing, setWing] = useState(35),
    [angle, setAngle] = useState(12),
    [show, toggle] = useState(true);
  return (
    <section className="split lab">
      <div className="rig">
        <Stage
          air={show ? speed : 0}
          angle={(angle * Math.PI) / 180}
          wing={wing / 100}
        />
      </div>
      <article>
        <small>02 / Aerodynamics</small>
        <h2>
          <Mask>Wind tunnel</Mask>
        </h2>
        {(
          [
            ["Air speed", speed, setSpeed, 20, 420, " km/h"],
            ["Active wing", wing, setWing, 0, 100, "%"],
            ["View angle", angle, setAngle, -90, 90, "°"],
          ] as const
        ).map(([label, n, set, min, max, u]) => (
          <label key={label}>
            {label}{" "}
            <output>
              {n}
              {u}
            </output>
            <input
              type="range"
              min={min}
              max={max}
              value={n}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={show}
            onChange={() => toggle(!show)}
          />{" "}
          Show airflow
        </label>
        <p>
          Illustrative airflow only. The paths are artistic approximations and
          have not been validated by CFD.
        </p>
      </article>
    </section>
  );
}
function Drive() {
  const [index, set] = useState(0),
    power = [
      [23, 23, 27, 27],
      [16, 30, 19, 35],
      [32, 32, 18, 18],
    ][index];
  return (
    <section className="split drive">
      <svg
        viewBox="0 0 500 510"
        role="img"
        aria-label={
          "Power distribution, front left clockwise " +
          [power[0], power[1], power[3], power[2]].join(", ") +
          " percent"
        }
      >
        <path
          d="M142 105Q150 32 250 32T358 105L337 260L363 419Q360 480 250 480T137 419L163 260Z"
          stroke="#666"
          fill="#121417"
        />
        <rect
          x="177"
          y="177"
          width="146"
          height="156"
          fill="#080808"
          stroke="#555"
        />
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            x="187"
            y={186 + i * 16}
            width="126"
            height="12"
            fill="#323538"
            key={i}
          />
        ))}
        {power.map((v, i) => {
          const x = i % 2 ? 368 : 132,
            y = i < 2 ? 110 : 400;
          return (
            <g key={i}>
              <rect
                x={x - 22}
                y={y - 46}
                width="44"
                height="92"
                rx="11"
                fill="#222"
                stroke="#aaa"
              />
              <path
                d={"M250 255 V" + y + " H" + x}
                stroke="#c6ff00"
                strokeWidth={v / 6}
                strokeDasharray="8 9"
                fill="none"
                className="energy"
                style={{
                  animationDirection: index === 2 ? "reverse" : "normal",
                  animationDuration: 12 / v + "s",
                }}
              />
              <circle cx={x} cy={y} r={v * 0.55} fill="#c6ff00" />
              <text
                x={x + (i % 2 ? 67 : -67)}
                y={y + 6}
                textAnchor="middle"
                fill="white"
                fontFamily="monospace"
                fontSize="19"
              >
                {v}%
              </text>
            </g>
          );
        })}
      </svg>
      <article>
        <small>03 / Quad motors</small>
        <h2>
          <Mask>Power split</Mask>
        </h2>
        <Switch
          items={["Accelerate", "Corner", "Regenerate"]}
          index={index}
          onChange={set}
        />
        <Caption
          text={
            [
              "Straight-line acceleration sends a little more power to the rear as weight transfers backwards.",
              "In a left turn, the outside wheels receive more torque to help rotate the car.",
              "Lift off the accelerator and energy returns to the battery. The front motors recover the larger share.",
            ][index] + " Illustrative distribution."
          }
        />
      </article>
    </section>
  );
}
function Battery() {
  const [index, set] = useState(1);
  return (
    <section className="split lab">
      <div className="rig">
        <Stage battery={index} angle={0.48} select={set} />
        <i className="charge" />
      </div>
      <article>
        <small>04 / Battery</small>
        <h2>
          <Mask>Layer by layer</Mask>
        </h2>
        <Switch
          items={["Enclosure", "Modules", "Cooling", "Electrical"]}
          index={index}
          onChange={set}
        />
        <Caption
          text={
            [
              "A shallow enclosure protects the modules and joins the pack to the floor.",
              "Sixteen modules sit in two parallel banks, leaving room for a central electrical connection.",
              "Coolant loops pass over each pair of modules to carry heat out of the pack.",
              "A central high-voltage bus connects the two banks to the four motor inverters.",
            ][index]
          }
        />
      </article>
    </section>
  );
}
export default function Engineering() {
  return (
    <>
      <Assembly />
      <Wind />
      <Drive />
      <Battery />
      <Next to="experience" title="Beyond speed" />
    </>
  );
}
