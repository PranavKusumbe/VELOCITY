import { useRef, useState, useEffect, type CSSProperties } from "react";
import {
  motion,
  LayoutGroup,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
  useTransform,
  useInView,
  AnimatePresence,
} from "framer-motion";
import { ChevronsUp } from "lucide-react";
import { Next, Caption, Mask } from "./ui";
import { Explore } from "./Cabin";
const modes = ["Urban", "Sport", "Track"];
function Launch() {
  const [mode, set] = useState(1),
    held = useRef(false),
    speed = useRef(0),
    timer = useRef(0),
    phase = useRef(0);
  const root = useRef<HTMLElement>(null),
    meter = useRef<HTMLSpanElement>(null),
    time = useRef<HTMLElement>(null),
    power = useRef<HTMLElement>(null),
    visible = useInView(root),
    reduced = useReducedMotion();
  function release() {
    held.current = false;
    root.current?.classList.remove("pressed");
  }
  function hold() {
    if (speed.current === 0) timer.current = 0;
    held.current = true;
    root.current?.classList.add("pressed");
  }
  useEffect(() => {
    if (!visible) {
      release();
      return;
    }
    const down = (e: KeyboardEvent) => {
      if (
        (e.code === "Space" || e.code === "ArrowUp") &&
        (!(
          e.target instanceof HTMLButtonElement ||
          e.target instanceof HTMLAnchorElement
        ) ||
          !!e.target.closest(".modes"))
      ) {
        e.preventDefault();
        if (!e.repeat) hold();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp"].includes(e.code)) release();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    let last = performance.now(),
      frame = 0;
    const run = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      const limit = [160, 320, 420][mode],
        rate = [19, 37, 55.56][mode];
      let s = speed.current;
      if (held.current) {
        timer.current += dt;
        s =
          s > limit
            ? Math.max(limit, s - 48 * dt)
            : Math.min(
                limit,
                s + dt * rate * Math.max(0.22, 1 - Math.max(0, s - 100) / 400),
              );
      } else s = Math.max(0, s - dt * (25 + s * 0.12));
      speed.current = s;
      const pct = held.current
        ? Math.round(
            [45, 77, 100][mode] * Math.min(1, 1.3 - (s / limit) * 0.42),
          )
        : 0;
      if (meter.current && power.current && time.current && root.current) {
        meter.current.textContent = String(Math.round(s)).padStart(3, "0");
        time.current.textContent = timer.current.toFixed(2) + " s";
        power.current.textContent = pct + "%";
        const style = root.current.style;
        style.setProperty("--speed", String(s / 420));
        style.setProperty("--power", pct + "%");
        if (!reduced) {
          phase.current = (phase.current + (dt * s) / 190) % 1;
          style.setProperty("--phase", String(phase.current));
        }
      }
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, [visible, mode, reduced]);
  return (
    <section
      ref={root}
      className={"launch mode" + mode}
      style={
        { "--accent": ["#86deff", "#c6ff00", "#ff5134"][mode] } as CSSProperties
      }
    >
      <div className="road" />
      <div className="road rush" />
      <div className="shade" />
      <small>V1 / Launch simulation</small>
      <h1 className="sr-only">Beyond speed</h1>
      <LayoutGroup>
        <div className="modes">
          {modes.map((m, i) => (
            <button key={m} aria-pressed={mode === i} onClick={() => set(i)}>
              {m}
              {mode === i && <motion.i layoutId="mode" />}
            </button>
          ))}
        </div>
      </LayoutGroup>
      <Caption
        text={
          [
            "Quiet response for city streets.",
            "Sharper response for the open road.",
            "Full output. Closed circuit.",
          ][mode]
        }
      />
      <div className="cluster">
        <div>
          <small>Elapsed</small>
          <b ref={time}>0.00 s</b>
        </div>
        <div>
          <span ref={meter}>000</span>
          <small>km/h</small>
        </div>
        <div>
          <small>Power</small>
          <b ref={power}>0%</b>
        </div>
      </div>
      <div className="power" />
      <button
        className="hold"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          hold();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (["Space", "Enter", "ArrowUp"].includes(e.code)) {
            e.preventDefault();
            if (!e.repeat) hold();
          }
        }}
        onBlur={release}
        onKeyUp={release}
      >
        <ChevronsUp /> Hold to accelerate
      </button>
      <small>Illustrative simulation · Hold Space or ↑</small>
    </section>
  );
}
function Journey() {
  const ref = useRef(null),
    { scrollYProgress: p } = useScroll({
      target: ref,
      offset: ["start start", "end end"],
    });
  const [i, set] = useState(0),
    scale = useTransform(p, [0, 0.33, 0.66, 1], [1, 1.17, 1, 1.17]);
  useMotionValueEvent(p, "change", (v) => set(Math.min(2, Math.floor(v * 3))));
  return (
    <section className="long" ref={ref}>
      <div className="stickyStage journey">
        <AnimatePresence>
          <motion.img
            key={i}
            style={{ scale }}
            src={"/road" + i + ".webp"}
            alt=""
            loading="lazy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />
        </AnimatePresence>
        <article>
          <small>03 / On the road — 0{i + 1}</small>
          <h2 key={i}>
            <Mask>{["Alpine pass", "City lights", "Desert run"][i]}</Mask>
          </h2>
        </article>
      </div>
    </section>
  );
}
export default function Experience() {
  return (
    <>
      <Launch />
      <Explore />
      <Journey />
      <h2 className="statement">
        <Mask>
          POWER IS NOTHING WITHOUT PURPOSE<span>.</span>
        </Mask>
      </h2>
      <Next to="configure" title="Make it yours" />
    </>
  );
}
