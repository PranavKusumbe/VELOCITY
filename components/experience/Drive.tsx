"use client";
import { AnimatePresence, motion, LayoutGroup } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { modes } from "../../data/modes";
import { speedAfter } from "../../lib/drive";
import Photo from "../media/Photo";
import Film from "../media/Film";
function Meter({ index }: { index: number }) {
  const mode = modes[index],
    held = useRef(false),
    [state, set] = useState({ speed: 0, time: 0 });
  function stop() {
    held.current = false;
  }
  useEffect(() => {
    let id = 0,
      prev = performance.now(),
      speed = 0,
      time = 0;
    function frame(now: number) {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (held.current || speed > 0) {
        if (held.current) {
          if (!speed) time = 0;
          if (speed < mode.max) time += dt;
        }
        speed = speedAfter(speed, dt, mode, held.current);
        set({ speed, time });
      }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [mode]);
  return (
    <section className="meter">
      <Film name="road" />
      <div className="read">
        <small>{mode.name} / Simulated speed</small>
        <div className="digits">
          {Math.round(state.speed)} <span>km/h</span>
        </div>
        <div className="rail">
          <div style={{ width: (100 * state.speed) / mode.max + "%" }} />
        </div>
        <div className="row mono justify-between">
          <span>{state.time.toFixed(2)} s</span>
          <span>{mode.max} km/h</span>
        </div>
        <button
          className="pill hold"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = true;
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onContextMenu={(e) => e.preventDefault()}
          onBlur={stop}
          onKeyDown={(e) => {
            if ([" ", "Enter", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              held.current = true;
            }
          }}
          onKeyUp={stop}
        >
          Hold to accelerate
        </button>
        <p>
          Hold the button or focus it and hold Space. Release to coast. Film
          speed is independent of the simulation.
        </p>
      </div>
    </section>
  );
}
function Switch({
  list,
  value,
  set,
}: {
  list: string[];
  value: number;
  set: (i: number) => void;
}) {
  return (
    <LayoutGroup>
      <div className="switch">
        {list.map((label, i) => (
          <button aria-pressed={value === i} key={label} onClick={() => set(i)}>
            {value === i && <motion.i layoutId="choice" />}
            {label}
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}
function Fade({ id, alt }: { id: string; alt: string }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        className="absolute inset-0"
        key={id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Photo id={id} alt={alt} />
      </motion.div>
    </AnimatePresence>
  );
}
export function Drive() {
  const [i, set] = useState(0),
    m = modes[i];
  return (
    <div id="modes">
      <section className="pad paper modes">
        <h2>Driving modes</h2>
        <Switch list={modes.map((m) => m.name)} value={i} set={set} />
        <figure>
          <Fade id={m.image} alt={m.name + " mode"} />
        </figure>
        <div className="details" aria-live="polite">
          <p>{m.text}</p>
          <span>{m.max} km/h limit</span>
          <span>0–100 in {m.time} s</span>
        </div>
      </section>
      <Meter key={i} index={i} />
    </div>
  );
}
export function Cabin() {
  const [i, set] = useState(0);
  return (
    <section className="pad paper modes">
      <h2>Inside the V1</h2>
      <Switch list={["Cockpit", "Seats", "Controls"]} value={i} set={set} />
      <figure className={i === 2 ? "zoom" : ""}>
        <Fade
          id={["cabin", "seat0", "cabin"][i]}
          alt={["Instrument panel", "Bucket seats", "Steering controls"][i]}
        />
      </figure>
    </section>
  );
}
