import { writeFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
await mkdir("public/videos", { recursive: true });
for (const [name, id] of [
  ["road", 52453],
  ["dusk", 52455],
]) {
  const src = "." + name + ".mp4";
  try {
    const r = await fetch(
      "https://assets.mixkit.co/videos/" + id + "/" + id + "-1080.mp4",
      { signal: AbortSignal.timeout(60000) },
    );
    if (!r.ok) throw Error("Source status " + r.status);
    await writeFile(src, Buffer.from(await r.arrayBuffer()));
    for (const w of [960, 1920]) {
      const out = "public/videos/" + name + w + ".mp4";
      execFileSync(ffmpeg.path, [
        "-loglevel",
        "error",
        "-y",
        "-ss",
        "5",
        "-i",
        src,
        "-t",
        "8",
        "-vf",
        "scale=" + w + ":-2",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "3",
        "-preset",
        "fast",
        "-crf",
        "21",
        "-movflags",
        "+faststart",
        out,
      ]);
    }
    console.log("Optimized", name);
  } catch (err) {
    console.warn("Using licensed source for", name, err.message);
  } finally {
    await rm(src, { force: true });
  }
}
