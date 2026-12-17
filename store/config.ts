import { create } from "zustand";
export const initial = { paint: 0, seat: 0, angle: 0 };
export type Build = typeof initial;
export const useConfig = create<Build>(() => initial);
export function decode(code: string | null) {
  if (!code || !/^([01])([01])([0-4])$/.test(code)) return null;
  return { paint: +code[0], seat: +code[1], angle: +code[2] };
}
export function encode({ paint, seat, angle }: Build) {
  return "" + paint + seat + angle;
}
