import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import binary from "@sparticuz/chromium";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const url = "http://127.0.0.1:3221";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3221", "-H", "127.0.0.1"],
  { stdio: "inherit" },
);
let browser;
try {
  await mkdir("reviews", { recursive: true });
  await wait(1800);
  const executablePath =
    process.env.CHROME_PATH || (await binary.executablePath());
  browser = await chromium.launch({
    executablePath,
    args: binary.args.filter((a) => a !== "--single-process"),
    headless: true,
  });
  const context = await browser.newContext();
  const p = await context.newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => console.log("Page error", e.message));
  for (const route of ["", "design", "experience", "configure"]) {
    await p.goto(url + "/" + route, { timeout: 30000 });
    await p.waitForTimeout(1000);
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920, 2560]) {
      const height =
        width < 750
          ? 844
          : width === 768
            ? 1024
            : Math.max(800, Math.round(width * 0.625));
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(200);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        route + " overflow " + width,
      );
      if (width === 390 || width === 1440) {
        await p.waitForTimeout(550);
        await p.screenshot({
          path: "reviews/" + (route || "home") + width + ".jpg",
          quality: 85,
        });
      }
    }
    console.log(
      "Image check",
      route,
      await p.evaluate(() =>
        Array.from(document.images)
          .filter((i) => i.complete && !i.naturalWidth)
          .map((i) => i.alt),
      ),
    );
    console.log("Widths passed", route || "home");
    const issues = (await new AxeBuilder({ page: p }).analyze()).violations;
    console.log(
      "Axe",
      route || "home",
      JSON.stringify(issues.map((x) => [x.id, x.nodes.length])),
    );
    await p.setViewportSize({ width: 1440, height: 900 });
    if (!route) {
      await p.setViewportSize({ width: 375, height: 812 });
      await p.getByRole("button", { name: "Menu" }).click();
      await p.locator(".drawer").getByText("Experience").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".drawer").waitFor({ state: "detached" });
      await p.locator(".menu").click();
      await p.locator("main[inert]").waitFor();
      await p.setViewportSize({ width: 1024, height: 768 });
      await p.locator("main[inert]").waitFor({ state: "detached" });
      assert.equal(
        await p.evaluate(() => getComputedStyle(document.body).overflow),
        "visible",
      );
      await p.setViewportSize({ width: 375, height: 812 });
      await p.getByRole("button", { name: "Next photograph" }).click();
      await p.getByAltText("V1 in the city at night").waitFor();
      await p.locator(".story").evaluate((el) =>
        window.scrollTo({
          top: el.offsetTop + (el.offsetHeight - innerHeight) * 0.51,
          behavior: "instant",
        }),
      );
      await p.getByRole("heading", { name: "Low by design" }).waitFor();
      await p.waitForFunction(
        () =>
          document.querySelector('.stage img[alt="Low by design"]')
            ?.naturalWidth > 0,
      );
      await p.locator(".stats").scrollIntoViewIfNeeded();
      await p.getByText("1,900", { exact: false }).waitFor();
      const preview = p.locator(".design-preview");
      for (const width of [320, 390, 768, 1440]) {
        await p.setViewportSize({ width, height: width < 701 ? 844 : 960 });
        await preview.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await p.waitForFunction(() =>
          Array.from(document.querySelectorAll(".design-pair img")).every(
            (img) => img.complete && img.naturalWidth > 0,
          ),
        );
        const rects = await preview
          .locator("figure")
          .evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().toJSON()),
          );
        assert.equal(rects.length, 2);
        const [a, b] = rects;
        assert.ok(
          Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1,
        );
        assert.ok(
          width <= 700
            ? a.left === b.left && a.bottom < b.top
            : a.top === b.top && a.right < b.left,
        );
        if (width === 390 || width === 1440) {
          await wait(950);
          const shot = await preview.screenshot({
            type: "jpeg",
            quality: 88,
            path: "reviews/design-preview-" + width + ".jpg",
          });
          if (process.env.VERCEL_GIT_COMMIT_REF === "v1-paired-imagery") {
            const sharp = (await import("sharp")).default;
            const data = (
              await sharp(shot)
                .resize(width === 390 ? 245 : 660)
                .jpeg({ quality: 72 })
                .toBuffer()
            ).toString("base64");
            for (let i = 0; i < data.length; i += 1600)
              console.log(
                "FRAME" + width + "-" + i + ":" + data.slice(i, i + 1600),
              );
            await wait(50);
          }
        }
      }
      console.log("Design gallery aligned and loaded");
    }
    if (route === "design") {
      await p.waitForFunction(
        () =>
          Math.abs(
            document.querySelector("h1 span").getBoundingClientRect().top -
              document.querySelector("h1").getBoundingClientRect().top,
          ) < 2,
      );
      await p.locator(".dot").last().click();
      await p.getByRole("heading", { name: "Carbon fibre" }).waitFor();
    }
    if (route === "experience") {
      for (const label of ["Urban", "Sport", "Track"]) {
        await p.getByRole("button", { name: label, exact: true }).click();
        assert.match(
          await p.locator(".details").innerText(),
          new RegExp({ Urban: 120, Sport: 220, Track: 280 }[label] + " km/h"),
        );
      }
      await p.getByText("Track", { exact: true }).click();
      const pedal = p.locator(".hold");
      await pedal.scrollIntoViewIfNeeded();
      await pedal.focus();
      await p.keyboard.down("Space");
      await wait(900);
      assert.ok(parseInt(await p.locator(".digits").innerText()) > 0);
      await p.keyboard.up("Space");
    }
    if (route === "configure") {
      for (const label of [
        "Racing Red",
        "Saddle",
        "Save configuration",
        "Reset",
        "Restore",
      ])
        await p.getByRole("button", { name: label }).click();
      assert.match(await p.locator(".summary").innerText(), /1,970,000/);
      await p.reload({ timeout: 25000 });
      await p.getByText("$1,970,000").waitFor();
    }
  }
  console.log("Interaction checks passed");
  await browser.close();
  const { default: lighthouse } = await import("lighthouse");
  const { launch } = await import("chrome-launcher");
  const chrome = await launch({
    chromePath: executablePath,
    chromeFlags: [...binary.args, "--headless", "--no-sandbox"],
  });
  try {
    const { lhr } = await lighthouse(url, {
      port: chrome.port,
      throttlingMethod: "provided",
      onlyCategories: ["performance", "accessibility"],
      logLevel: "error",
    });
    console.log(
      "Lighthouse mobile",
      lhr.categories.performance.score,
      lhr.categories.accessibility.score,
      lhr.runtimeError,
      lhr.runWarnings,
    );
    for (const key of [
      "first-contentful-paint",
      "largest-contentful-paint",
      "speed-index",
      "total-blocking-time",
      "cumulative-layout-shift",
    ])
      console.log(
        "Metric",
        key,
        lhr.audits[key]?.displayValue,
        lhr.audits[key]?.errorMessage,
      );
  } finally {
    await chrome.kill();
  }
} finally {
  await browser?.close();
  server.kill();
}
