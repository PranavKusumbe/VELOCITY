import { motion, AnimatePresence } from "framer-motion";
const carDots = [
  [718, 148],
  [864, 420],
  [875, 809],
  [592, 595],
  [1203, 553],
  [1429, 645],
];
const batteryDots = [
  [859, 764],
  [871, 490],
  [754, 285],
  [970, 117],
];
export function Exhibit({
  labels,
  focus,
  change,
  pack = false,
}: {
  labels: string[];
  focus: number;
  change: (i: number) => void;
  pack?: boolean;
}) {
  const coords = pack ? batteryDots : carDots;
  const [cx, cy] = coords[focus] || [836, 470];
  return (
    <div className="stage plate">
      <div className="plateInner">
        <motion.div
          className="hardware"
          animate={{
            scale: focus === -1 ? 1 : pack ? 1.14 : 1.23,
            x: ((836 - cx) * 0.18) / 16.72 + "%",
            y: ((470 - cy) * 0.18) / 9.41 + "%",
          }}
          transition={{ type: "spring", damping: 27, stiffness: 126 }}
        >
          <img
            alt={pack ? "Four battery layers" : "V1 exploded assembly"}
            src={pack ? "/battery.webp" : "/assembly.webp"}
            loading={pack ? "lazy" : "eager"}
          />
          {focus >= 0 && (
            <motion.div
              className="spot"
              animate={{
                background:
                  "radial-gradient(ellipse " +
                  (pack ? "57% 21%" : "26% 25%") +
                  " at " +
                  cx / 16.72 +
                  "% " +
                  cy / 9.41 +
                  "%, transparent 25%, #0009 100%)",
              }}
            />
          )}
          {coords.map(([x, y], i) => (
            <button
              key={i}
              aria-label={"Inspect " + labels[i]}
              aria-pressed={i === focus}
              onClick={() => change(i === focus && !pack ? -1 : i)}
              className="pin"
              style={{ left: x / 16.72 + "%", top: y / 9.41 + "%" }}
            >
              {i + 1}
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
const aero = [
  {
    name: "profile",
    bridge: [1495, 440],
    path: "M-50 586 C278 390 365 410 500 412 S824 252 1184 362 Q1330 405 1490 387",
  },
  {
    name: "v1",
    bridge: [1468, 421],
    path: "M-50 576 C291 367 319 432 500 408 S822 227 1155 345 Q1314 400 1450 375",
  },
] as const;
export function Air({
  angle,
  wing,
  speed,
  show,
}: {
  angle: number;
  wing: number;
  speed: number;
  show: boolean;
}) {
  const {
    name,
    bridge: [x, y],
    path,
  } = aero[angle];
  return (
    <div className="stage plate">
      <div className="plateInner">
        <AnimatePresence>
          <motion.img
            key={name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            src={"/" + name + ".webp"}
            alt="V1 airflow study"
            loading="lazy"
          />
        </AnimatePresence>
        <svg viewBox="0 0 1672 941" className="absolute inset-0">
          <g transform={"translate(" + x + " " + y + ")"}>
            <path
              d={"M0 0L24 " + (-24 - wing) + " M64 0L82 " + (-24 - wing)}
              stroke="#78787a"
              strokeWidth="7"
            />
            <path
              d="M-92 2 Q35 -28 131 -5L124 8Q12 -2 -92 11Z"
              transform={
                "translate(0 " + (-23 - wing) + ")rotate(" + -wing * 0.14 + ")"
              }
              fill="#25262a"
              stroke="#ddd"
              strokeWidth="3"
            />
          </g>
          {show &&
            Array.from({ length: 8 }, (_, i) => {
              const d =
                path + " Q1560 " + (391 - wing) + " 1780 " + (408 - wing * 1.8);
              return (
                <g
                  key={i}
                  transform={"translate(0 " + (-i * 26 - 21) + ")"}
                  fill="none"
                >
                  <path
                    d={d}
                    stroke="#c6ff00"
                    opacity={0.09 + speed / 1350}
                    strokeWidth="2"
                  />
                  <path
                    className="wind"
                    d={d}
                    stroke={i % 3 === 0 ? "white" : "#c6ff00"}
                    strokeWidth="3"
                    opacity={0.44 + speed / 550}
                    strokeDasharray="29 171"
                    style={{
                      animationDuration: 88 / speed + "s",
                      animationDelay: -i * 0.17 + "s",
                    }}
                  />
                </g>
              );
            })}
        </svg>
      </div>
    </div>
  );
}
