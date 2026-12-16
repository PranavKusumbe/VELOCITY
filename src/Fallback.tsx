import { useEffect, useId, useState } from "react";
import type { Options } from "./ui";
import { paints } from "./colors";
// Lightweight vector elevation for browsers without WebGL 2.
export default function Fallback({
  progress,
  zoom = 1,
  angle = 0.62,
  paint = 0,
  rim = 0,
  part = -1,
  explode,
  orbit,
  air,
  wing = 0,
  battery,
  select,
}: Options) {
  const [v, set] = useState(progress?.get() || 0),
    id = useId();
  useEffect(
    () => progress?.on("change", (x) => set(Math.round(x * 50) / 50)),
    [progress],
  );
  const a = orbit ? v * 6.28 : angle,
    f = Math.sin(a),
    side = Math.cos(a),
    end = Math.abs(f) > 0.8,
    spread = explode ? v : 0;
  const shade = (i: number) => (part < 0 || part === i ? 1 : 0.2);
  return (
    <svg
      viewBox="0 0 800 480"
      width="100%"
      height="100%"
      role="img"
      aria-label="V1 technical elevation"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".33" stopColor={paints[paint]} />
          <stop offset=".48" stopColor="#17191b" />
          <stop offset=".76" stopColor={paints[paint]} />
          <stop offset="1" stopColor="#333" />
        </linearGradient>
      </defs>
      {battery !== undefined ? (
        Array.from({ length: 4 }, (_, i) => (
          <g
            key={i}
            opacity={battery === i ? 1 : 0.3}
            onClick={() => select?.(i)}
            transform={
              "translate(400 " +
              (367 - i * 84 - (i === battery ? 25 : 0)) +
              ") skewX(-36) scale(1 .45)"
            }
          >
            <rect
              x="-230"
              y="-96"
              width="460"
              height="192"
              fill="#171a1c"
              stroke="#fff"
              strokeWidth="4"
            />
            {Array.from({ length: 10 }, (_, j) => (
              <rect
                key={j}
                x={-222 + j * 45}
                y="-82"
                width="36"
                height="164"
                fill={["#555", "#9ea7ad", "#3bcaff", "#c6ff00"][i]}
              />
            ))}
          </g>
        ))
      ) : (
        <g transform={"translate(400 255) scale(" + zoom + ")"}>
          {explode &&
            ["#68717b", "#c6ff00", "#ddd", "#678798"].map((c, i) => (
              <g
                onClick={() => select?.(i + 1)}
                key={i}
                opacity={shade(i + 1)}
                transform={"translate(0 " + spread * [0, 141, 78, 24][i] + ")"}
              >
                {[-1, 1].map((s) => (
                  <rect
                    key={s}
                    x={(i < 2 ? 78 : 203) * s - (i < 2 ? 76 : 39)}
                    y="-14"
                    width={i < 2 ? 150 : 78}
                    height="35"
                    rx={i === 2 ? 17 : 4}
                    fill={c}
                  />
                ))}
              </g>
            ))}
          <g
            transform={
              "scale(" +
              (side < 0 ? -1 : 1) * (end ? 1 : 0.8 + Math.abs(side) * 0.2) +
              " 1)"
            }
          >
            <g
              opacity={shade(0)}
              onClick={() => select?.(0)}
              transform={"translate(0 " + -110 * spread + ")"}
            >
              {end ? (
                <>
                  <path
                    d="M-185 60L-169 -17L-102 -34Q0 -134 102 -34L169 -17L185 60Z"
                    fill={"url(#" + id + ")"}
                  />
                  <path d="M-100 -30Q0 -120 100 -30Z" fill="#121417" />
                  <path d="M-155 13H155L168 55H-168Z" fill="#090909" />
                  <path
                    d={f < 0 ? "M-160 0H160" : "M-160 -4L-65 0M160 -4L65 0"}
                    stroke={f < 0 ? "red" : "white"}
                    strokeWidth="6"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M-350 68L-308 3Q-276 -36 -157 -33Q-15 -146 168 -42L298 -29L343 41L338 69Z"
                    fill={"url(#" + id + ")"}
                    stroke="#bbb"
                    strokeWidth="2"
                  />
                  <path
                    d="M-133 -34Q-14 -128 143 -40L54 -26Z M-118 58L124 -16L105 53Z"
                    fill="#090a0b"
                  />
                  <path d="M-318 6L-242 -12" stroke="white" strokeWidth="5" />
                  <path d="M294 0H330" stroke="red" strokeWidth="6" />
                </>
              )}
              <path
                d={
                  "M" +
                  (end ? 0 : 276) +
                  " -24v-" +
                  (wing * 48 + 6) +
                  "m-56 0h112"
                }
                stroke="#aaa"
                strokeWidth="7"
              />
            </g>
            <g opacity={shade(5)} onClick={() => select?.(5)}>
              {[-1, 1].map((s) => (
                <g
                  key={s}
                  transform={
                    "translate(" +
                    (end ? 155 : 210 + 88 * spread) * s +
                    " " +
                    (31 + spread * 64) +
                    ") scale(" +
                    (end ? 0.38 : 1) +
                    " 1)"
                  }
                >
                  <circle r="65" fill="#111" stroke="#666" strokeWidth="3" />
                  <circle r="49" fill="#27292b" stroke="#999" />
                  {Array.from({ length: [10, 6, 14][rim] }, (_, i) => (
                    <path
                      key={i}
                      transform={"rotate(" + (i * 360) / [10, 6, 14][rim] + ")"}
                      d="M0 0L14 46"
                      stroke={rim === 2 ? "#c8a57e" : "#999"}
                      strokeWidth={rim === 1 ? 9 : 4}
                    />
                  ))}
                </g>
              ))}
            </g>
          </g>
          {!!air &&
            Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={"M-400 0Q-270 -52 -130 -89T230 -89L400 " + (-40 - wing * 90)}
                transform={"translate(0 " + -i * 12 + ")"}
                stroke="#c6ff00"
                opacity={0.2 + air / 600}
                fill="none"
                strokeWidth="3"
                strokeDasharray="18 16"
                className="energy"
                style={{ animationDuration: 30 / air + "s" }}
              />
            ))}
        </g>
      )}
      <text
        x="400"
        y="460"
        textAnchor="middle"
        fontSize="16"
        fill="#aaa"
        letterSpacing="3"
      >
        V1 / SCHEMATIC VIEW
      </text>
    </svg>
  );
}
