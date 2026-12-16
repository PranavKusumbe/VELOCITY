import { useRef, useState, useEffect, type CSSProperties } from "react";
import {
  motion,
  LayoutGroup,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
  useInView,
  AnimatePresence,
} from "framer-motion";
import { ChevronsUp } from "lucide-react";
import { Next, Caption, Mask } from "./ui";
import { Explore } from "./Cabin";
import { track, profiles, advance } from "./road";
const modes = profiles.map((p) => p.name);
function Launch() {
  const [mode, set] = useState(1),
    held = useRef(false),
    speed = useRef(0),
    timer = useRef(0),
    distance = useRef(0),
    canvas = useRef<HTMLCanvasElement>(null);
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
    const road = track(canvas.current!);
    const profile = profiles[mode];
    let dirty = true;
    const resize = new ResizeObserver(() => {
      road.resize();
      dirty = true;
    });
    resize.observe(canvas.current!);
    let last = performance.now(),
      frame = 0;
    const run = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.12));
      last = now;
      const before = speed.current;
      const s = advance(before, dt, mode, held.current);
      if (held.current && s > before) timer.current += dt;
      speed.current = s;
      if (!reduced) distance.current += ((before + s) * dt) / 7.2;
      if (dirty || (!reduced && (s > 0 || before > 0))) {
        road.draw(distance.current, s, profile.accent);
        dirty = false;
      }
      const pct =
        held.current && s <= profile.limit
          ? Math.round(profile.output * (1 - 0.68 * (s / profile.limit) ** 6))
          : 0;
      if (meter.current && power.current && time.current && root.current) {
        meter.current.textContent = String(Math.round(s)).padStart(3, "0");
        time.current.textContent = timer.current.toFixed(2) + " s";
        power.current.textContent = pct + "%";
        const style = root.current.style;
        style.setProperty("--speed", String(s / 280));
        style.setProperty("--power", pct + "%");
      }
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, [visible, mode, reduced]);
  return (
    <section
      ref={root}
      className={"launch mode" + mode}
      style={{ "--accent": profiles[mode].accent } as CSSProperties}
    >
      <div className="road" />
      <canvas ref={canvas} className="tarmac" aria-hidden="true" />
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
          profiles[mode].limit +
          " km/h limit   ·   0–100 in " +
          profiles[mode].hundred.toFixed(1) +
          " s"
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
    scenes = ["alpine", "city", "rear"];
  useMotionValueEvent(p, "change", (v) => set(Math.min(2, Math.floor(v * 3))));
  return (
    <section className="long" ref={ref}>
      <div className="stickyStage journey">
        <AnimatePresence>
          <motion.img
            key={i}

            src={"/" + scenes[i] + ".webp"}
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
            <Mask>{["Alpine pass", "City lights", "After dark"][i]}</Mask>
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
