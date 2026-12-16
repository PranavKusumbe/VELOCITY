// Each input is measured in seconds, km/h or metres. Exact integration of
// the torque taper keeps the launch repeatable across refresh rates.
export const profiles = [
  { name: "Urban", limit: 120, hundred: 6.4, output: 45, accent: "#9cefff" },
  { name: "Sport", limit: 210, hundred: 3.5, output: 78, accent: "#c6ff00" },
  { name: "Track", limit: 280, hundred: 1.8, output: 100, accent: "#ff7148" },
];
export function advance(
  speed: number,
  dt: number,
  mode: number,
  held: boolean,
) {
  const { hundred, limit } = profiles[mode];
  if (!held) return Math.max(0, (speed + 180) * Math.exp(-0.112 * dt) - 180);
  if (speed > limit) return Math.max(limit, speed - 65 * dt);
  const rate = 100 / hundred;
  const flat = Math.min(dt, Math.max(0, 100 - speed) / rate);
  const base = speed + flat * rate;
  return Math.min(
    limit,
    dt === flat
      ? base
      : 375 - (375 - base) * Math.exp((-rate * (dt - flat)) / 275),
  );
}
export function track(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  let w = 0,
    h = 0,
    horizon = 0,
    focus = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    w = canvas.width = Math.round(canvas.clientWidth * dpr);
    h = canvas.height = Math.round(canvas.clientHeight * dpr);
    horizon = h * 0.493;
    focus = Math.max(w * 0.54, h * 0.52);
  }
  resize();
  function draw(distance: number, speed: number, color: string) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, horizon);
    // Project road space onto a fixed virtual windscreen. Segments wrap behind the camera.
    const rect = (
      x: number,
      z: number,
      width: number,
      length: number,
      fill: string,
    ) => {
      const near = focus / Math.max(0.35, z),
        far = focus / (z + length);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x * near, near);
      ctx.lineTo((x + width) * near, near);
      ctx.lineTo((x + width) * far, far);
      ctx.lineTo(x * far, far);
      ctx.closePath();
      ctx.fill();
    };
    for (let i = 25; i >= 0; i--) {
      const z = i * 12 - (distance % 12);
      if (z + 4 < 0.4) continue;
      ctx.globalAlpha = Math.min(1, (300 - z) / 160) * 0.88;
      for (const sign of [-1, 1]) {
        rect(1.86 * sign - 0.066, z, 0.132, 3.85, "#fff4df");
        if (z < 1) continue;
        const r = focus / z;
        const x = 5.0 * r * sign;
        if (Math.abs(x) > w * 0.54) continue;
        ctx.fillStyle = "#171518";
        ctx.fillRect(x - r * 0.054, r * 0.14, r * 0.108, r * 0.86);
        ctx.fillStyle = "#e0d5be";
        ctx.fillRect(x - r * 0.05, r * 0.15, r * 0.1, r * 0.33);
        ctx.fillStyle = color;
        ctx.fillRect(x - r * 0.043, r * 0.21, r * 0.086, r * 0.135);
        ctx.fillStyle = "#0005";
        ctx.fillRect(x - r * 0.09, r, r * 0.22, r * 0.03);
      }
    }
    // Fine aggregate on the road surface moves in the same perspective as the lines.
    for (let i = 0; i < 640; i++) {
      const z = 1 + ((i * 13.31 - (distance % 36) + 36) % 36),
        x = ((i * 1.719) % 7) - 3.5;
      ctx.globalAlpha = 0.21;
      rect(
        x,
        z,
        0.007 + (i % 5) * 0.003,
        0.02 + speed * 0.00045,
        i % 2 ? "#ffdeb3" : "#160e0a",
      );
    }
    ctx.restore();
  }
  return { draw, resize };
}
