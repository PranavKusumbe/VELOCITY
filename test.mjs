import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
const browser = process.env.BROWSER || "chromium";
const server = await preview({ preview: { host: "127.0.0.1", port: 4173 } });
const base = server.resolvedUrls.local[0];
let b;
try {
  b = await { chromium, firefox, webkit }[browser].launch({
    executablePath: process.env.BROWSER_PATH,
    args: process.env.BROWSER_ARGS ? JSON.parse(process.env.BROWSER_ARGS) : [],
  });
  const p = await b.newPage({
    reducedMotion: browser === "firefox" ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err.message);
  });
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : get.call(this, type, ...args);
    };
  });
  for (const route of ["", "engineering", "experience", "configure"]) {
    await p.goto(base + route);
    await p.waitForSelector("h1", { state: "attached" });
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [844, 390],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(90);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + " overflow " + width,
      );
    }
    console.log(route || "overview", "layout passed");
  }
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = async (name) => button(name).click();
  for (const n of [
    "Crimson Red",
    "Wheels",
    "Track Edition",
    "Cabin",
    "Cognac Leather",
    "Ice",
    "Studio",
    "Night studio",
    "Extras",
  ])
    await click(n);
  await p.getByLabel(/Track telemetry/).check();
  await click("Save build");
  assert.equal(await p.locator(".price h3").innerText(), "$1,917,500");
  await click("Reset");
  assert.equal(await p.locator(".price h3").innerText(), "$1,850,000");
  await click("Restore");
  await p.reload();
  await p.getByText("$1,917,500").waitFor();
  await p.goto(base + "configure?v1=4000000");
  await p.getByText("$1,868,500").waitFor();
  await click("Rear");
  await click("Zoom in");
  await click("Reset camera");
  console.log("configurator passed");
  await p.getByRole("link", { name: "Experience", exact: true }).click();
  await click("Track");
  await p.waitForTimeout(400);
  await p.keyboard.down("Space");
  await p.waitForTimeout(750);
  await p.keyboard.up("Space");
  const read = async () =>
    Number(await p.locator(".cluster span").textContent());
  const s = await read();
  assert.ok(s > 0);
  await p.waitForTimeout(450);
  assert.ok((await read()) < s);
  await click("Steering wheel");
  await click("Coral");
  console.log("launch and cockpit passed");
  await p.getByRole("link", { name: "Engineering", exact: true }).click();
  await click("Monocoque");
  await p.getByText(/A rigid carbon/).waitFor();
  await p.getByLabel("Show airflow").uncheck();
  await click("Regenerate");
  await p.getByText(/Lift off/).waitFor();
  await click("Cooling");
  await p.getByText(/Coolant loops/).waitFor();
  await p.setViewportSize({ width: 320, height: 620 });
  await click("Navigation menu");
  await p.getByRole("link", { name: "Overview" }).click();
  await click("Next detail");
  await p.getByText("Carbon weave").waitFor();
  assert.deepEqual(errors, []);
  console.log(browser, "all smoke tests passed");
} finally {
  await b?.close();
  server.httpServer.close();
}
