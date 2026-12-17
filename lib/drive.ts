// Solve dv/dt = a(1 - v/ceiling), calibrated to the standing 100 km/h time.
export function speedAfter(
  speed: number,
  dt: number,
  mode: { max: number; time: number },
  held: boolean,
) {
  if (!held) return Math.max(0, speed - dt * (18 + speed * 0.16));
  const ceiling = mode.max * 1.25;
  return Math.min(
    280,
    mode.max,
    ceiling - (ceiling - speed) * Math.pow(1 - 100 / ceiling, dt / mode.time),
  );
}
