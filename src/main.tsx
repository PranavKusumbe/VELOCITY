import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useSpring,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import Home from "./Home";
const pages = [
  Home,
  lazy(() => import("./Engineering")),
  lazy(() => import("./Experience")),
  lazy(() => import("./Configure")),
];
const paths = ["/", "/engineering", "/experience", "/configure"];
const names = ["Overview", "Engineering", "Experience", "Configure"];
function Header() {
  const { pathname } = useLocation(),
    [open, toggle] = useState(false),
    [solid, set] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => set(v > 36));
  const x = useSpring(-100),
    y = useSpring(-100),
    scale = useSpring(1);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType != "mouse") return;
      const link = (e.target as Element)
        .closest("a,button")
        ?.getBoundingClientRect();
      x.set(link && link.width < 220 ? link.x + link.width / 2 : e.clientX);
      y.set(link && link.width < 220 ? link.y + link.height / 2 : e.clientY);
      scale.set(link ? 2 : 1);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useEffect(() => toggle(false), [pathname]);
  return (
    <>
      <motion.div className="cursor" style={{ x, y, scale }} />
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
        className={open || solid ? "solid" : ""}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            document.getElementById("menu")?.focus();
          }
        }}
      >
        <Link to="/" className="logo" onClick={() => toggle(false)}>
          <img src="/mark.svg" alt="" />
          VELOCITY<sup>®</sup>
        </Link>
        <nav className={open ? "open" : ""}>
          {names.slice(0, 3).map((n, i) => (
            <Link
              key={n}
              to={paths[i]}
              onClick={() => toggle(false)}
              aria-current={pathname === paths[i] ? "page" : undefined}
            >
              {n}
              {pathname === paths[i] && <motion.i layoutId="line" />}
            </Link>
          ))}
        </nav>
        <Link to="/configure" className="cta" onClick={() => toggle(false)}>
          Configure <ArrowUpRight size={17} />
        </Link>
        <button
          className="menu"
          id="menu"
          aria-expanded={open}
          aria-label="Navigation menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </motion.header>
    </>
  );
}
function App() {
  const loc = useLocation(),
    reduce = useReducedMotion(),
    smooth = useRef<Lenis | null>(null);
  useEffect(() => {
    history.scrollRestoration = "manual";
    if (reduce || matchMedia("(pointer:coarse)").matches) return;
    const l = new Lenis({ autoRaf: true, lerp: 0.13, anchors: true });
    smooth.current = l;
    return () => {
      l.destroy();
      smooth.current = null;
    };
  }, [reduce]);
  const reset = () => {
    requestAnimationFrame(() =>
      document.querySelector("main")?.focus({ preventScroll: true }),
    );
    window.scrollTo(0, 0);
    smooth.current?.scrollTo(0, { immediate: true, force: true });
    document.querySelector("main")?.focus({ preventScroll: true });
  };
  useEffect(() => {
    document.title =
      "VELOCITY® V1 — " +
      (["Beyond Speed", ...names.slice(1)][paths.indexOf(loc.pathname)] ||
        "Overview");
  }, [loc.pathname]);
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <AnimatePresence mode="wait" onExitComplete={reset}>
        <motion.main
          tabIndex={-1}
          key={loc.pathname}
          initial={false}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reduce ? 0 : 0.24 }}
        >
          <motion.div
            className="curtain"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{
              duration: reduce ? 0 : 0.36,
              ease: [0.7, 0, 0.15, 1],
            }}
          >
            VELOCITY®
          </motion.div>
          <Suspense fallback={<div className="loading">V1 / LOADING</div>}>
            <Routes location={loc}>
              {pages.map((Page, i) => (
                <Route key={i} path={paths[i]} element={<Page />} />
              ))}
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
