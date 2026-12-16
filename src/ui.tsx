import {
  motion,
  useInView,
  AnimatePresence,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { lazy, Suspense, useRef, Component, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
export function Next({ to, title }: { to: string; title: string }) {
  return (
    <Link to={"/" + to} className="next">
      <small>Next / {to}</small>
      <h2>
        {title}
        <ArrowUpRight />
      </h2>
    </Link>
  );
}
export function Mask({ children }: { children: ReactNode }) {
  return (
    <motion.span
      className="block"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.span>
  );
}
export function Switch({
  items,
  index,
  onChange,
}: {
  items: string[];
  index: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="switch">
      {items.map((s, i) => (
        <button key={s} aria-pressed={i === index} onClick={() => onChange(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
export function Caption({ text }: { text: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={text}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
      >
        {text}
      </motion.p>
    </AnimatePresence>
  );
}
export type Options = {
  progress?: MotionValue<number>;
  angle?: number;
  zoom?: number;
  paint?: number;
  rim?: number;
  studio?: number;
  part?: number;
  wing?: number;
  air?: number;
  battery?: number;
  explode?: boolean;
  orbit?: boolean;
  select?: (n: number) => void;
};
const Scene = lazy(() => import("./Scene"));
class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
let supported: boolean | undefined;
export function Stage(props: Options) {
  const ref = useRef(null),
    visible = useInView(ref, { margin: "-1px" }),
    reduced = useReducedMotion();
  if (supported === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  const fallback = <Fallback {...props} />;
  return (
    <div className="stage" ref={ref}>
      {visible &&
        (supported ? (
          <Boundary fallback={fallback}>
            <Suspense fallback={<div className="loading">V1 / LOADING</div>}>
              <Scene {...props} reduced={!!reduced} />
            </Suspense>
          </Boundary>
        ) : (
          fallback
        ))}
    </div>
  );
}
import Fallback from "./Fallback";
