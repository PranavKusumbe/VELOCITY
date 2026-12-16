import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paints } from "./colors";
type Point = [number, number, number];
const pi = Math.PI;
// Cross sections in metres, nose at negative X.
function loft(sample: (u: number, v: number) => Point, n = 96, m = 36) {
  const xyz: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      xyz.push(...sample(i / n, j / m));
      const a = i * (m + 1) + j,
        b = a + m + 1;
      if (i < n && j < m) idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export function model(rim: number, pack = false) {
  const root = new T.Group(),
    parts = Array.from({ length: 6 }, () => new T.Group());
  root.add(...parts);
  const [shell, tub, battery, drive, susp, wheels] = parts;
  const mat = (
    color: string,
    metalness = 0.6,
    roughness = 0.3,
    emissive = "#000",
  ) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      emissive,
      side: T.DoubleSide,
    });
  const paint = mat(paints[0], 0.76, 0.21),
    carbon = mat("#191b1f", 0.48, 0.34),
    glass = mat("#080b12", 0.48, 0.12),
    alloy = mat("#898e97"),
    lime = mat("#c6ff00", 0.25, 0.28, "#526500");
  const add = (
    group: T.Group,
    geometry: T.BufferGeometry,
    material: T.MeshStandardMaterial,
    p: Point = [0, 0, 0],
  ) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...p);
    group.add(mesh);
    return mesh;
  };
  const box = (group: T.Group, p: Point, size: Point, m = carbon, r = 0.025) =>
    add(group, new RoundedBoxGeometry(...size, 2, r), m, p);
  const pipe = (
    group: T.Group,
    pts: Point[],
    r: number,
    m: T.MeshStandardMaterial,
  ) =>
    add(
      group,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
        32,
        r,
        6,
      ),
      m,
    );
  if (pack) {
    const [tray, cells, cooling, bus] = parts;
    box(tray, [0, 0, 0], [4, 0.15, 2], alloy, 0.08);
    box(tray, [0, 0.07, 0], [3.85, 0.05, 1.85]);
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) {
        const x = (i - 3.5) * 0.46;
        box(cells, [x, 0.28, s * 0.45], [0.42, 0.26, 0.82], carbon);
        for (let j = 0; j < 5; j++)
          box(
            cells,
            [x, 0.411, s * 0.45 + 0.13 * (j - 2)],
            [0.36, 0.012, 0.035],
            alloy,
          );
        box(bus, [x, 0.61, s * 0.35], [0.04, 0.025, 0.7], lime);
        pipe(
          cooling,
          [
            [x - 0.14, 0.49, 0],
            [x - 0.13, 0.49, 0.8 * s],
            [x + 0.13, 0.49, 0.8 * s],
            [x + 0.14, 0.49, 0],
          ],
          0.024,
          mat("#0fb5ea", 0.3, 0.2, "#005577"),
        );
      }
    box(bus, [0, 0.61, 0], [3.85, 0.06, 0.09], lime);
    return { root, parts, paint, wing: shell };
  }
  const width = (x: number) =>
    0.93 +
    0.13 * Math.exp(-((Math.abs(x) - 1.53) ** 2) / 0.36) -
    0.16 * (x / 2.5) ** 10;
  const top = (x: number, z: number) =>
    0.755 +
    0.075 * x -
    0.166 * (x / 2.5) ** 6 +
    0.034 * Math.cos(x * 1.8) +
    (0.305 - 0.065 * x) *
      Math.exp(-((Math.abs(x) - 1.49) ** 2) / 0.59) *
      Math.exp(-((Math.abs(z) - 0.81) ** 2) / 0.085);
  const X = (u: number, z: number) =>
    u * 4.88 - 2.48 + 0.34 * (1 - u) ** 6 * z * z - 0.14 * u ** 6 * z * z;
  add(
    shell,
    loft((u, v) => {
      const z = v * 2 - 1,
        x = X(u, z);
      return [x, top(x, z), z * width(x)];
    }),
    paint,
  );
  // Tinted canopy and painted pillars
  const canopy = (u: number, v: number): Point => {
    const z = v * 2 - 1,
      x = -1.38 + u * 3 + 0.52 * z * z * (1 - 2 * u);
    return [
      x,
      0.763 + 0.07 * x + 0.505 * Math.sin(pi * u) ** 1.38 * (1 - 0.73 * z ** 4),
      z * (0.635 + 0.124 * Math.sin(pi * u)),
    ];
  };
  add(shell, loft(canopy), glass);
  add(
    shell,
    loft(
      (u, v) => {
        const [x, y, z] = canopy(0.418 + 0.24 * u, 0.16 + 0.68 * v);
        return [x, y + 0.009, z];
      },
      26,
      22,
    ),
    paint,
  );
  box(shell, [-2.19, 0.15, 0], [0.57, 0.055, 1.77], carbon);
  box(shell, [2.17, 0.15, 0], [0.41, 0.06, 1.72], carbon);
  const wing = new T.Group();
  shell.add(wing);
  box(wing, [2.19, 0.91, 0], [0.28, 0.043, 1.7], carbon);
  for (const s of [-1, 1]) {
    const flank = (u: number, v: number): Point => {
      const x = X(u, 1),
        d = Math.abs(Math.abs(x) - 1.51),
        arch = d < 0.495 ? 0.46 + Math.sqrt(0.495 ** 2 - d * d) : 0.14;
      const h = top(x, 1),
        bottom = Math.min(h - 0.02, arch);
      return [
        x,
        h * (1 - v) + bottom * v,
        s *
          (width(x) -
            0.125 * v +
            0.09 * Math.sin(pi * v) -
            0.155 * Math.sin(pi * v) * Math.exp(-((x - 0.57) ** 2) / 0.28)),
      ];
    };
    add(shell, loft(flank, 180, 12), paint);
    pipe(
      shell,
      Array.from({ length: 32 }, (_, i) =>
        canopy(i / 31, s === 1 ? 0.99 : 0.01),
      ),
      0.019,
      paint,
    );
    pipe(
      shell,
      [
        [0.25, 1.2, 0.5 * s],
        [0.54, 1.1, 0.68 * s],
        [1.19, 0.83, 0.69 * s],
      ],
      0.044,
      paint,
    );
    pipe(
      shell,
      [
        [-1.07, 0.14, 0.96 * s],
        [0, 0.13, 0.94 * s],
        [0.81, 0.23, 0.97 * s],
        [1.05, 0.45, 1 * s],
      ],
      0.06,
      carbon,
    );
    add(
      shell,
      loft(
        (u, v) => [
          0.22 + u * 0.8,
          0.19 + 0.09 * u + v * u * 0.42,
          s * (0.965 - 0.06 * v - 0.025 * u),
        ],
        10,
        8,
      ),
      carbon,
    );
    box(shell, [2.19, 0.85, s * 0.56], [0.055, 0.22, 0.04]);
    const light: Point[] = [
      [-2.47, 0.418, 0.29 * s],
      [-2.386, 0.48, 0.56 * s],
      [-2.26, 0.584, 0.789 * s],
      [-2.147, 0.658, 0.9 * s],
    ];
    pipe(shell, light, 0.042, glass);
    pipe(
      shell,
      light.map(([x, y, z]) => [x - 0.032, y + 0.015, z] as Point),
      0.017,
      mat("#fff", 0, 0, "#ffffff"),
    );
    for (const a of [-1, 1]) {
      const x = a * 1.51;
      const w = new T.Group();
      w.position.set(x, 0.46, s * 0.927);
      wheels.add(w);
      const tire = mat("#101012", 0.04, 0.67),
        spoke = mat(["#454852", "#111215", "#ad9674"][rim]);
      add(w, new T.CylinderGeometry(0.456, 0.456, 0.29, 64), tire).rotation.x =
        pi / 2;
      for (const [r, t, m] of [
        [0.405, 0.051, tire],
        [0.367, 0.015, spoke],
        [0.352, 0.008, alloy],
        [0.08, 0.018, spoke],
      ] as const)
        add(w, new T.TorusGeometry(r, t, 10, 64), m, [0, 0, 0.152 * s]);
      add(w, new T.CylinderGeometry(0.305, 0.305, 0.022, 48), alloy, [
        0,
        0,
        0.15 * s,
      ]).rotation.x = pi / 2;
      box(w, [0.216, 0.02, 0.17 * s], [0.09, 0.26, 0.04], lime);
      const count = [10, 6, 14][rim];
      for (let j = 0; j < count; j++) {
        const t = (j * 2 * pi) / count;
        box(
          w,
          [0.195 * Math.sin(t), 0.195 * Math.cos(t), 0.199 * s],
          [[0.054, 0.085, 0.026][rim], 0.34, 0.04],
          spoke,
          0.009,
        ).rotation.z = -t + 0.23;
      }
      add(w, new T.CylinderGeometry(0.079, 0.079, 0.06, 32), carbon, [
        0,
        0,
        s * 0.21,
      ]).rotation.x = pi / 2;
      add(drive, new T.CylinderGeometry(0.153, 0.153, 0.48, 32), alloy, [
        x,
        0.355,
        s * 0.35,
      ]).rotation.x = pi / 2;
      for (let j = 0; j < 5; j++)
        add(drive, new T.TorusGeometry(0.153, 0.012, 8, 28), lime, [
          x,
          0.355,
          s * (0.21 + j * 0.07),
        ]);
      for (const v of [-1, 1])
        pipe(
          susp,
          [
            [x + 0.33 * v, 0.28, 0.4 * s],
            [x, 0.32, 0.93 * s],
            [x + 0.26 * v, 0.65, 0.46 * s],
          ],
          0.034,
          alloy,
        );
      for (let j = 0; j < 7; j++)
        add(susp, new T.TorusGeometry(0.076, 0.016, 6, 18), lime, [
          x,
          0.31 + j * 0.044,
          0.71 * s,
        ]).rotation.x = pi / 2;
    }
  }
  for (const end of [0, 1]) {
    add(
      shell,
      loft(
        (u, v) => {
          const z = u * 2 - 1,
            x = X(end, z);
          return [
            x + 0.065 * Math.sin(pi * v),
            top(x, z) * (1 - v) + 0.12 * v,
            z * width(x),
          ];
        },
        60,
        8,
      ),
      carbon,
    );
    for (let j = -4; j <= 4; j++)
      box(
        shell,
        [end ? 2.29 : -2.31, 0.2, j * 0.18],
        [0.28, 0.2, 0.026],
        carbon,
      ).rotation.x = j * 0.065;
  }
  pipe(
    shell,
    [
      [-2.18, 0.102, -0.96],
      [-2.49, 0.09, -0.52],
      [-2.54, 0.09, 0],
      [-2.49, 0.09, 0.52],
      [-2.18, 0.102, 0.96],
    ],
    0.04,
    carbon,
  );
  pipe(
    shell,
    [
      [2.25, 0.68, -0.91],
      [2.4, 0.71, -0.55],
      [2.43, 0.71, 0],
      [2.4, 0.71, 0.55],
      [2.25, 0.68, 0.91],
    ],
    0.023,
    mat("#ff2121", 0, 0, "#ff0000"),
  );
  box(tub, [0, 0.32, 0], [2.29, 0.21, 1.59]);
  for (const s of [-1, 1]) {
    box(tub, [0, 0.5, 0.68 * s], [2.3, 0.42, 0.21]);
    box(tub, [0.48, 0.61, s * 0.33], [0.19, 0.8, 0.48]).rotation.z = -0.2;
  }
  for (let i = -5; i <= 5; i++)
    box(battery, [i * 0.211, 0.2, 0], [0.19, 0.14, 1.49], alloy);
  box(battery, [0, 0.124, 0], [2.38, 0.05, 1.57], lime);
  return { root, parts, paint, wing };
}
