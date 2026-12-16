import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  animate,
  useInView,
  useVelocity,
  useSpring,
  useMotionTemplate,
} from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { Next, Mask } from "./ui";
function Sound() {
  const audio = useRef<AudioContext | null>(null),
    [on, set] = useState(false);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  function toggle() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext());
      const gain = ctx.createGain();
      gain.gain.value = 0.026;
      gain.connect(ctx.destination);
      for (const hz of [55, 82.4, 110, 110.4, 164.81, 220.3]) {
        const osc = ctx.createOscillator();
        osc.frequency.value = hz;
        osc.connect(gain);
        osc.start();
      }
    }
    if (on) audio.current.suspend();
    else audio.current.resume();
    set(!on);
  }
  return (
    <button onClick={toggle} aria-pressed={on} className="sound">
      <span>
        {[5, 11, 18, 8, 15, 10, 5].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: i * -0.17 + "s" }} />
        ))}
      </span>
      Sound {on ? "on" : "off"}
    </button>
  );
}
const stats = [
  ["1,900", "HP", "Peak power"],
  ["1.8", "s", "0–100 km/h"],
  ["280", "km/h", "Top speed"],
  ["650", "km", "Range"],
];
function Hero() {
  const ref = useRef(null),
    { scrollYProgress: p } = useScroll({
      target: ref,
      offset: ["start start", "end start"],
    });
  const y = useTransform(p, [0, 1], ["0%", "22%"]),
    lift = useTransform(p, [0, 1], ["0%", "-40%"]),
    reduce = useReducedMotion();
  const speed = useSpring(useVelocity(p)),
    brightness = useTransform(speed, (v) =>
      Math.max(0.64, 1 - Math.abs(v) * 0.12),
    ),
    filter = useMotionTemplate`brightness(${brightness})`;
  return (
    <section className="hero" ref={ref}>
      <motion.div className="frame" style={reduce ? {} : { y, filter }}>
        <img
          className="heroImg"
          alt="Liquid titanium V1 electric hypercar"
          src="/v1.webp"
          srcSet="/v1-sm.webp 960w, /v1.webp 1672w"
          sizes="(max-width:650px) 120vw, 100vw"
          fetchPriority="high"
        />
        <motion.div className="headline" style={reduce ? {} : { y: lift }}>
          <small>Velocity V1</small>
          <h1>
            <Mask>
              BEYOND <br />
              SPEED<span>.</span>
            </Mask>
          </h1>
        </motion.div>
        <svg className="foreground" viewBox="0 0 1672 941" aria-hidden="true">
          <defs>
            <clipPath id="roof">
              <path d="M149 575 Q240 409 392 434 L522 458 Q740 304 1071 344 Q1150 352 1274 420 L1336 443 Q1505 355 1577 504 L1598 780H70Z" />
            </clipPath>
          </defs>
          <image
            href="/v1.webp"
            width="1672"
            height="941"
            clipPath="url(#roof)"
          />
        </svg>
        <i className="beam" />
      </motion.div>
      <div className="heroBottom">
        <a href="#performance">
          <ArrowDown size={18} />
          Scroll to explore
        </a>
        <div className="figures">
          {stats.slice(0, 3).map(([v, u, t]) => (
            <div key={u}>
              {v}
              <em>{u}</em>
              <small>{t}</small>
            </div>
          ))}
        </div>
        <Sound />
      </div>
    </section>
  );
}
function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null),
    visible = useInView(ref),
    reduced = useReducedMotion();
  useEffect(() => {
    if (!visible || reduced) return;
    const run = animate(0, Number(value.replace(",", "")), {
      duration: 0.58,
      onUpdate: (n) => {
        if (ref.current)
          ref.current.textContent = n.toLocaleString("en-US", {
            maximumFractionDigits: value.includes(".") ? 1 : 0,
          });
      },
    });
    return () => run.stop();
  }, [visible, value, reduced]);
  return <span ref={ref}>{value}</span>;
}
function Orbit() {
  const ref = useRef(null),
    { scrollYProgress: p } = useScroll({
      target: ref,
      offset: ["start start", "end end"],
    });
  const [index, set] = useState(0);
  useMotionValueEvent(p, "change", (v) => set(Math.min(3, Math.floor(v * 4))));
  const [v, u, t] = stats[index];
  return (
    <section ref={ref} id="performance" className="long">
      <div className="stickyStage">
        <div className="orbitLabel">
          <small>0{index + 1} / Performance</small>
          <h2 key={t}>
            <Counter value={v} /> <em>{u}</em>
          </h2>
          <p>{t}</p>
        </div>
        <AnimatePresence>
          <motion.img
            className="performanceShot"
            key={index}
            alt="V1 studio portrait"
            loading="lazy"
            src={"/" + ["front", "v1", "profile", "rear"][index] + ".webp"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        </AnimatePresence>
        <motion.div className="meter" style={{ scaleX: p }} />
      </div>
    </section>
  );
}
const details = [
  [
    "Blade lighting",
    "A single white blade traces each fender. The light sits flush with the body to keep the nose clean.",
    42,
    61,
    1.5,
  ],
  [
    "Carbon weave",
    "The exposed carbon splitter directs air around the front wheels and under the floor.",
    30,
    76,
    1.65,
  ],
  [
    "Turbine wheels",
    "Swept spokes draw cooling air past the lime brake calipers.",
    59,
    63,
    1.45,
  ],
  [
    "Light signature",
    "One continuous red line spans the rear, marking the full width of the V1.",
    75,
    55,
    1.45,
  ],
  [
    "Active wing",
    "The wing lifts into the airstream under braking, then settles back into the rear deck.",
    75,
    47,
    1.6,
  ],
] as const;
function Details() {
  const [i, set] = useState(0),
    [title, copy, x, y, z] = details[i];
  const change = (d: number) => set((i + 5 + d) % 5);
  return (
    <section className="split">
      <div className="crop">
        <AnimatePresence mode="wait">
          <motion.img
            key={i}
            src={i < 3 ? "/v1.webp" : "/rear.webp"}
            alt={title}
            loading="lazy"
            style={{
              objectPosition: x + "% " + y + "%",
              transformOrigin: x + "% " + y + "%",
            }}
            initial={{ scale: z + 0.3, clipPath: "inset(0 65% 0 0)" }}
            animate={{ scale: z, clipPath: "inset(0 0% 0 0)" }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.7 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) =>
              Math.abs(info.offset.x) > 35 && change(info.offset.x < 0 ? 1 : -1)
            }
          />
        </AnimatePresence>
      </div>
      <article>
        <small>Design details / 0{i + 1} — 05</small>
        <h2 key={i}>
          <Mask>{title}</Mask>
        </h2>
        <p>{copy}</p>
        <div className="flex gap-3 mt-8">
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d < 0 ? "Previous detail" : "Next detail"}
              className="circle"
              onClick={() => change(d)}
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Orbit />
      <Details />
      <Next to="engineering" title="The machine" />
    </>
  );
}
