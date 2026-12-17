"use client";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Link2 } from "lucide-react";
import { initial, useConfig, decode, encode, Build } from "../../store/config";
import Photo from "../media/Photo";
const finishes = ["Titanium Silver", "Racing Red"],
  seats = ["Graphite", "Saddle"],
  angles = ["Front ¾", "Front", "Side", "Rear ¾", "Interior"];
const key = "velocity.v1.saved";
export default function Configurator() {
  const build = useConfig(),
    { paint, seat, angle } = build;
  const [message, notify] = useState(""),
    [saved, save] = useState<Build | null>(null),
    [link, show] = useState("");
  const id =
    angle === 4
      ? "seat" + seat
      : paint
        ? "red" + angle
        : ["v1", "front", "profile", "rear"][angle];
  useEffect(() => {
    function read() {
      const b = decode(new URL(location.href).searchParams.get("v"));
      if (b) useConfig.setState(b);
    }
    read();
    try {
      save(decode(localStorage.getItem(key)));
    } catch {}
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function update(change: Partial<Build>, status = "") {
    useConfig.setState(change);
    notify(status);
    show("");
    history.replaceState(
      null,
      "",
      "/configure?v=" + encode(useConfig.getState()),
    );
  }
  function persist() {
    try {
      localStorage.setItem(key, encode(build));
      save(build);
      notify("Saved on this device.");
    } catch {
      notify("Storage is unavailable. Copy a link to keep this build.");
    }
  }
  async function share() {
    const url = location.origin + "/configure?v=" + encode(build);
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied.");
    } catch {
      show(url);
      notify("Select and copy your link.");
    }
  }
  return (
    <div className="config">
      <div className="preview">
        <div className="studio">
          <AnimatePresence initial={false}>
            <motion.div
              className="absolute inset-0"
              key={id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Photo
                id={id}
                alt={
                  (angle === 4 ? seats[seat] : finishes[paint]) +
                  " V1 " +
                  angles[angle]
                }
                fit
                priority
                sizes="(max-width:900px) 100vw,65vw"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="angles">
          {angles.map((a, i) => (
            <button
              key={a}
              aria-pressed={i === angle}
              onClick={() => update({ angle: i })}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
      <section className="paper panel">
        <small>V1 / Configurator</small>
        <h1>Your V1</h1>
        {[finishes, seats].map((list, j) => (
          <fieldset key={j}>
            <legend>{j ? "Leather interior" : "Exterior paint"}</legend>
            {list.map((label, i) => (
              <button
                key={label}
                aria-pressed={(j ? seat : paint) === i}
                onClick={() =>
                  update(
                    j
                      ? { seat: i, angle: 4 }
                      : { paint: i, angle: angle === 4 ? 0 : angle },
                  )
                }
              >
                <i
                  style={{
                    background: ["#bcbec2", "#ae1725", "#242424", "#a56134"][
                      2 * j + i
                    ],
                  }}
                />
                {label}
                <span>{i ? (j ? "+$8,000" : "+$12,000") : "Included"}</span>
                {(j ? seat : paint) === i && <Check size={16} />}
              </button>
            ))}
          </fieldset>
        ))}
        <div className="summary" aria-live="polite">
          <p>
            {finishes[paint]} · {seats[seat]} leather
          </p>
          <small>Concept price / USD</small>
          <h2>
            ${(1950000 + 12000 * paint + 8000 * seat).toLocaleString("en-US")}
          </h2>
        </div>
        <button className="pill" onClick={persist}>
          Save configuration
        </button>
        <div className="row justify-between">
          <button
            disabled={!saved}
            onClick={() => saved && update(saved, "Saved build restored.")}
          >
            Restore
          </button>
          <button onClick={() => update(initial, "Default build restored.")}>
            Reset
          </button>
          <button onClick={share}>
            <Link2 size={16} /> Share
          </button>
        </div>
        <p role="status">{message}</p>
        {link && (
          <input
            aria-label="Configuration URL"
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
          />
        )}
      </section>
    </div>
  );
}
