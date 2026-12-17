"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
export default function Film({ name }: { name: "road" | "dusk" }) {
  const ref = useRef<HTMLVideoElement>(null),
    [playing, set] = useState(false),
    manual = useRef(false),
    [failed, fail] = useState(false);
  const id = name === "road" ? 52453 : 52455;
  function start() {
    const v = ref.current;
    if (!v) return;
    if (!v.src)
      v.src =
        "/videos/" +
        name +
        (matchMedia("(max-width: 760px)").matches ? 960 : 1920) +
        ".mp4";
    v.play().catch(() => set(false));
  }
  function fallback() {
    const v = ref.current;
    if (!v || v.src.includes("mixkit.co")) {
      fail(true);
      return;
    }
    v.src = "https://assets.mixkit.co/videos/" + id + "/" + id + "-1080.mp4";
    if (!manual.current) start();
  }
  useEffect(() => {
    const v = ref.current!,
      q = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (
        !visible ||
        document.hidden ||
        manual.current ||
        q.matches ||
        (navigator as Navigator & { connection?: { saveData: boolean } })
          .connection?.saveData
      )
        v.pause();
      else start();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    q.addEventListener("change", sync);
    return () => {
      io.disconnect();
      v.pause();
      document.removeEventListener("visibilitychange", sync);
      q.removeEventListener("change", sync);
    };
  }, [name]);
  return (
    <>
      <video
        className="film"
        aria-label={
          name === "road"
            ? "Driver’s view on a mountain highway"
            : "Sunset over the receding road"
        }
        muted
        loop
        playsInline
        ref={ref}
        preload="none"
        poster={"/posters/" + name + ".webp"}
        onPlay={() => set(true)}
        onError={fallback}
        onPause={() => set(false)}
      />
      {!failed && (
        <button
          className="play"
          aria-label={playing ? "Pause video" : "Play video"}
          onClick={() => {
            manual.current = playing;
            if (playing) ref.current?.pause();
            else start();
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      )}
    </>
  );
}
