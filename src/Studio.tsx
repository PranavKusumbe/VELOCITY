import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Curves map metal luminance to six paint stops, preserving specular highlights.
// Body masks exclude glass, lamps, carbon aero parts, tyres and the studio floor.
const tones = [
  [
    [0, 1],
    [0, 1],
    [0, 1],
  ],
  [
    [0, 0.018, 0.055, 0.115, 0.34, 0.97],
    [0, 0.02, 0.061, 0.124, 0.36, 0.98],
    [0, 0.025, 0.08, 0.15, 0.4, 1],
  ],
  [
    [0, 0.43, 0.77, 0.9, 0.97, 1],
    [0, 0.44, 0.78, 0.92, 0.98, 1],
    [0, 0.46, 0.79, 0.93, 0.99, 1],
  ],
  [
    [0, 0.37, 0.68, 0.87, 0.97, 1],
    [0, 0.006, 0.012, 0.045, 0.19, 0.96],
    [0, 0.023, 0.047, 0.072, 0.22, 0.96],
  ],
  [
    [0, 0.28, 0.54, 0.72, 0.85, 1],
    [0, 0.36, 0.69, 0.9, 1, 1],
    [0, 0.002, 0.016, 0.024, 0.14, 0.97],
  ],
];
const views = [
  {
    name: "front",
    path: "M160 700 Q130 270 307 272 Q399 263 465 329 Q828 387 1207 329 Q1309 240 1410 289 Q1540 322 1510 700 L1480 679 Q1430 533 1378 530 Q1175 498 836 586 Q568 517 322 528 Q240 526 189 679Z M172 431 L553 489 L616 531 L194 478Z M1500 431 L1119 489 L1056 531 L1478 478Z",
    wheels: [],
  },
  {
    name: "v1",
    path: "M155 569 Q259 404 390 434 L520 457 L468 484 L739 472 Q933 337 1032 429 Q1165 471 1337 442 Q1485 371 1559 456 Q1481 409 1488 683 L1465 682 Q1449 504 1348 568 L1126 675 L1071 729 Q1140 516 1030 439 Q938 380 896 557 Q882 637 913 731 L842 713 Q806 591 741 600 L326 618Z M163 570 L220 599 L207 610 L145 586Z M500 598 L877 525 L856 563 L578 602Z",
    wheels: [
      [992, 599, 81, 145],
      [1545, 579, 44, 111],
    ],
  },
  {
    name: "profile",
    path: "M90 582 Q276 401 488 431 L570 449 Q749 517 1105 464 Q1262 415 1343 422 Q1466 379 1598 491 L1569 495 L1607 525 L1583 657 L1540 676 C1625 393 1236 344 1319 677 L1260 664 Q1242 515 1125 565 L696 661 L716 560 L587 693 C731 411 308 360 362 686 L310 673 Q259 550 120 615Z M129 586 L358 539 L330 567 L154 593Z",
    wheels: [
      [478, 594, 107, 111],
      [1433, 588, 104, 110],
    ],
  },
  {
    name: "rear",
    path: "M87 271 Q128 194 211 230 Q312 244 370 216 Q411 198 475 216 L567 239 L704 229 Q740 228 761 249 L452 254 L521 271 Q502 276 457 354 L437 363 C481 180 317 186 357 364 L338 357 Q326 270 291 287 L189 337 L209 267 L155 348 C172 200 100 206 95 284Z",
    factor: 2,
    wheels: [
      [121, 298, 26, 55],
      [391, 310, 37, 67],
    ],
  },
];
export function Studio({
  angle,
  paint,
  rim,
  zoom,
  studio,
}: {
  angle: number;
  paint: number;
  rim: number;
  zoom: number;
  studio: number;
}) {
  const id = useId() + paint + String(rim),
    i = ((angle % 4) + 4) % 4;
  const { name, path, wheels, factor = 1 } = views[i],
    src = "/" + name + ".webp";
  const [red, green, blue] = tones[paint];
  return (
    <div className={"prints light" + studio}>
      <AnimatePresence initial={false}>
        <motion.div
          key={name + paint + rim}
          className="print"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, scale: zoom }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32 }}
        >
          <svg
            viewBox="0 0 1672 941"
            role="img"
            aria-label={
              ["Front", "Three-quarter", "Profile", "Rear"][i] +
              " view of your V1"
            }
          >
            <defs>
              <clipPath id={id + name}>
                <path
                  d={path}
                  transform={"scale(" + factor + ")"}
                  clipRule="evenodd"
                />
              </clipPath>
              <filter id={id + name + paint} colorInterpolationFilters="sRGB">
                <feColorMatrix type="saturate" values="0" />
                <feComponentTransfer>
                  <feFuncR type="table" tableValues={red.join(" ")} />
                  <feFuncG type="table" tableValues={green.join(" ")} />
                  <feFuncB type="table" tableValues={blue.join(" ")} />
                </feComponentTransfer>
              </filter>
            </defs>
            <image href={src} width="1672" height="941" />
            {paint > 0 && (
              <image
                href={src}
                width="1672"
                height="941"
                clipPath={"url(#" + id + name + ")"}
                filter={"url(#" + id + name + paint + ")"}
              />
            )}
            {rim > 0 &&
              wheels.map(([x, y, rx, ry], j) => (
                <g
                  key={j}
                  transform={
                    "translate(" +
                    x * factor +
                    " " +
                    y * factor +
                    ") scale(" +
                    rx * factor +
                    " " +
                    ry * factor +
                    ")"
                  }
                >
                  <image
                    href={"/rim" + (rim - 1) + ".webp"}
                    x="-1"
                    y="-1"
                    width="2"
                    height="2"
                    preserveAspectRatio="none"
                    style={{
                      clipPath: "circle(48% at center)",
                      filter: "brightness(.82)",
                    }}
                  />
                </g>
              ))}
          </svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
