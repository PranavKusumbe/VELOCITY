import { useState, useRef, useEffect } from "react";
import { create } from "zustand";
import { motion } from "framer-motion";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Share2,
  Check,
  MoveHorizontal,
} from "lucide-react";
import { Studio } from "./Studio";
import { Switch } from "./ui";
import { Cabin, lamps } from "./Cabin";
import { paints } from "./colors";
const finishes = [
    "Liquid Titanium",
    "Obsidian Black",
    "Arctic White",
    "Crimson Red",
    "Electric Lime",
  ],
  rims = ["Aero Performance", "Carbon Sport", "Track Edition"],
  trims = ["Midnight Black", "Alpine White", "Cognac Leather"],
  lights = ["Lime", "Ice", "Violet", "Coral"],
  studios = ["Dark studio", "Daylight showroom", "Night studio"];
const defaults = {
  paint: 0,
  rim: 0,
  trim: 0,
  light: 0,
  studio: 0,
  telemetry: 0,
  audio: 0,
};
type Config = typeof defaults;
const keys = Object.keys(defaults) as (keyof Config)[];
const encode = (c: Config) => keys.map((k) => c[k]).join("");
function decode(s: string | null): Config | null {
  if (!s || !/^[0-4][0-2][0-2][0-3][0-2][01]{2}$/.test(s)) return null;
  return Object.fromEntries(keys.map((k, i) => [k, +s[i]])) as Config;
}
function read(key: string) {
  try {
    return decode(localStorage.getItem("velocity-v1-" + key));
  } catch {
    return null;
  }
}
function write(key: string, c: Config) {
  try {
    localStorage.setItem("velocity-v1-" + key, encode(c));
    return true;
  } catch {
    return false;
  }
}
const useBuild = create<{
  car: Config;
  change: (values: Partial<Config>) => void;
}>((set) => ({
  car: read("draft") || defaults,
  change: (values) => set(({ car }) => ({ car: { ...car, ...values } })),
}));
const money = (n: number) => "$" + n.toLocaleString("en-US");
export default function Configure() {
  const { car, change } = useBuild(),
    { paint, rim, trim, light, studio, telemetry, audio } = car;
  const [panel, setPanel] = useState(0),
    [inside, view] = useState(false),
    [angle, rotate] = useState(1),
    [zoom, scale] = useState(1),
    [pan, move] = useState(0);
  const [message, notify] = useState(""),
    [url, setUrl] = useState("");
  const start = useRef(0),
    initial = useRef(0);
  const price =
    1850000 +
    [0, 6000, 9500, 15500, 18500][paint] +
    [0, 12000, 22500][rim] +
    [0, 8500, 11000][trim] +
    telemetry * 18500 +
    audio * 6500;
  useEffect(() => {
    const shared = decode(new URLSearchParams(location.search).get("v1"));
    if (shared) {
      change(shared);
      notify("Shared build loaded");
    }
  }, [change]);
  useEffect(() => {
    write("draft", car);
    setUrl("");
    if (location.search)
      history.replaceState(history.state, "", location.pathname);
  }, [car]);
  useEffect(() => {
    const id = setTimeout(() => notify(""), 3500);
    return () => clearTimeout(id);
  }, [message]);
  function camera(i: boolean) {
    view(i);
    scale(1);
    move(0);
  }
  function choose(n: number) {
    setPanel(n);
    if (n < 4) camera(n === 2);
    if (n === 1) rotate(2);
  }
  function reset(c: Config) {
    change(c);
    camera(false);
    rotate(1);
    setPanel(0);
  }
  async function share() {
    const link = location.origin + "/configure?v1=" + encode(car);
    try {
      await navigator.clipboard.writeText(link);
      notify("Build link copied");
    } catch {
      setUrl(link);
      notify("Copy the link below");
    }
  }
  const adjust = (n: number) => {
    scale(Math.max(1, Math.min(1.8, +(zoom + n).toFixed(2))));
    move(0);
  };
  return (
    <div className="config">
      <div className={"studio studio" + studio}>
        <div className="toolbar">
          <Switch
            items={["Exterior", "Interior"]}
            index={inside ? 1 : 0}
            onChange={(n) => choose(n ? 2 : 0)}
          />
          <button
            className="circle"
            aria-label="Reset camera"
            onClick={() => {
              camera(inside);
              rotate(1);
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
        <motion.div
          className="display"
          aria-label={inside ? "Interior panorama" : "V1 photo gallery"}
          tabIndex={0}
          role="group"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = e.clientX;
            initial.current = inside ? pan : angle;
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const d = (e.clientX - start.current) / e.currentTarget.clientWidth;
            if (inside)
              move(
                Math.max(
                  -50 * (zoom - 1),
                  Math.min(50 * (zoom - 1), initial.current + d * 100),
                ),
              );
            else rotate((initial.current - Math.round(d * 3) + 8) % 4);
          }}
          onKeyDown={(e) => {
            const d =
              e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
            if (d) {
              e.preventDefault();
              if (inside)
                move(
                  Math.min(
                    50 * (zoom - 1),
                    Math.max(-50 * (zoom - 1), pan + d * 5),
                  ),
                );
              else rotate((angle + d + 4) % 4);
            }
          }}
        >
          {inside ? (
            <Cabin trim={trim} light={light} zoom={zoom} pan={pan} />
          ) : (
            <Studio {...{ paint, rim, studio, angle, zoom }} />
          )}
        </motion.div>
        <div className="tools">
          <div className="flex gap-2">
            <button
              className="circle"
              onClick={() => adjust(-0.2)}
              disabled={zoom <= 1}
              aria-label="Zoom out"
            >
              <ZoomOut size={18} />
            </button>
            <button
              className="circle"
              onClick={() => adjust(0.2)}
              disabled={zoom >= 1.8}
              aria-label="Zoom in"
            >
              <ZoomIn size={18} />
            </button>
          </div>
          {!inside ? (
            <Switch
              items={["Front", "Hero", "Side", "Rear"]}
              index={angle}
              onChange={(i) => rotate(i)}
            />
          ) : (
            <small>{trims[trim]}</small>
          )}
        </div>
        <span className="hint">
          <MoveHorizontal size={15} />
          {inside ? "Zoom in to pan" : "Swipe or drag for angles"}
        </span>
      </div>
      <aside className="options" data-lenis-prevent>
        <small>V1 / Configurator</small>
        <h1>Make it yours</h1>
        <div className="tabs">
          {["Paint", "Wheels", "Cabin", "Studio", "Extras"].map((v, i) => (
            <button
              key={v}
              aria-pressed={panel === i}
              onClick={() => choose(i)}
            >
              {v}
              {panel === i && <motion.i layoutId="tab" />}
            </button>
          ))}
        </div>
        <motion.div
          className="choices"
          key={panel}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {panel === 0 && (
            <>
              <h3>{finishes[paint]}</h3>
              <div className="swatches">
                {finishes.map((n, i) => (
                  <button
                    key={n}
                    title={n}
                    aria-label={n}
                    aria-pressed={i === paint}
                    style={{ backgroundColor: paints[i] }}
                    onClick={() => change({ paint: i })}
                  />
                ))}
              </div>
            </>
          )}
          {panel === 1 && (
            <Switch
              items={rims}
              index={rim}
              onChange={(rim) => change({ rim })}
            />
          )}
          {panel === 2 && (
            <>
              <Switch
                items={trims}
                index={trim}
                onChange={(trim) => change({ trim })}
              />
              <small>Ambient light / {lights[light]}</small>
              <div className="swatches lights">
                {lamps.map((c, i) => (
                  <button
                    key={c}
                    aria-pressed={i === light}
                    aria-label={lights[i]}
                    style={{ backgroundColor: c }}
                    onClick={() => change({ light: i })}
                  />
                ))}
              </div>
            </>
          )}
          {panel === 3 && (
            <Switch
              items={studios}
              index={studio}
              onChange={(studio) => {
                camera(false);
                change({ studio });
              }}
            />
          )}
          {panel === 4 && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={!!telemetry}
                  onChange={() => change({ telemetry: 1 - telemetry })}
                />{" "}
                Track telemetry · +$18,500
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!audio}
                  onChange={() => change({ audio: 1 - audio })}
                />{" "}
                Spatial audio · +$6,500
              </label>
            </>
          )}
        </motion.div>
        <div className="summary">
          <small>Your V1</small>
          {Object.entries({
            Exterior: finishes[paint],
            Wheels: rims[rim],
            Interior: trims[trim],
            Lighting: lights[light],
            Upgrades:
              [telemetry ? "Telemetry" : "", audio ? "Spatial audio" : ""]
                .filter(Boolean)
                .join(" + ") || "None",
          }).map(([k, v]) => (
            <div key={k}>
              {k}
              <span>{v}</span>
            </div>
          ))}
          <div className="price">
            Concept price · USD<h3>{money(price)}</h3>
          </div>
        </div>
        <div className="actions">
          <button
            className="cta"
            onClick={() =>
              notify(
                write("saved", car)
                  ? "Build saved on this device"
                  : "Storage unavailable",
              )
            }
          >
            Save build <Check size={16} />
          </button>
          <button
            onClick={() => {
              const c = read("saved");
              if (c) reset(c);
              notify(
                c ? "Saved build restored" : "No saved build on this device",
              );
            }}
          >
            Restore
          </button>
          <button
            onClick={() => {
              reset(defaults);
              notify("Draft reset");
            }}
          >
            Reset
          </button>
          <button className="circle" aria-label="Share build" onClick={share}>
            <Share2 size={17} />
          </button>
        </div>
        <div className="notice" role="status">
          {message}
        </div>
        {url && (
          <input
            className="w-full"
            aria-label="Shareable URL"
            value={url}
            readOnly
            onFocus={(e) => e.target.select()}
          />
        )}
      </aside>
    </div>
  );
}
