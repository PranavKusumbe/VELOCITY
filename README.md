# VELOCITY® V1

A four-route exhibition for a fictional electric hypercar, built with React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lenis, Lucide, Three.js, React Three Fiber, Drei and Zustand.

## Run locally

Use Node 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Build and run the production smoke tests with the following commands.

```sh
npm run build
npx playwright install chromium firefox
npm test
BROWSER=firefox npm test
```

The test runner starts Vite preview and forces the non-WebGL path to exercise the fallback controls. For GPU checks, open the production build with `npx vite preview` in a WebGL 2 browser. Inspect the exploded assembly at different scroll positions, then change camera, paint and wheel options in the configurator.

## Routes and controls

- **/** opens the reveal. Scroll through the performance orbit and use the arrow controls or swipe the detail gallery. The optional soundtrack is synthesized with the Web Audio API.
- **/engineering** separates six vehicle assemblies with scroll. Use the labelled selectors for specific parts, airflow, torque distribution and battery layers.
- **/experience** supports pointer hold, touch, Space and Arrow Up in the launch view. Release to coast. Cockpit hotspots have equivalent text buttons.
- **/configure** supports dragging or arrow keys on the focused preview. Select front, side or rear for fixed views. Cabin zoom enables horizontal panning. A local draft and an explicit saved build use separate browser storage entries. Sharing encodes seven validated option indexes in the URL. No account, payment, reservation, analytics or external asset APIs are needed.

Vercel uses the Vite build and the rewrite in vercel.json for direct route access. The car, performance figures and prices are fictional. The airflow, acceleration, torque and battery graphics are explanatory simulations.

## Asset manifest

All paths are relative to the repository. The AI-generated campaign stills show a common design concept. The procedural 3D interpretation is independently modelled, so some body and trim details vary.

| File | Format / dimensions | Use |
| --- | --- | --- |
| public/mark.svg | SVG, 56 × 32 viewBox | Brand mark and favicon |
| public/v1.webp | WebP, 1672 × 941 | Front three-quarter hero, foreground and detail crops |
| public/v1-sm.webp | WebP, 960 × 540 | Responsive hero |
| public/rear.webp | WebP, 1672 × 941 | Rear blade, spoiler and chapter links |
| public/cabin.webp | WebP, 1672 × 941 | Cockpit panorama, seat mask and ambient-light overlay |
| public/road0.webp | WebP, 832 × 467 | Alpine driving scene |
| public/road1.webp | WebP, 832 × 467 | City driving scene |
| public/road2.webp | WebP, 832 × 466 | Desert driving scene |
| public/road3.webp | WebP, 832 × 466 | Launch tunnel |
| src/model.ts | Three.js geometry, metres | V1 body, three wheel patterns, drivetrain, tub, suspension and battery |
| src/Scene.tsx | Runtime cube map, 128 × 128 per face | Three procedural studio light rigs and airflow |
| src/Fallback.tsx | SVG, 800 × 480 viewBox | Non-WebGL technical elevation |

No manufacturer CAD, external GLB or downloaded HDRI is required. A future studio asset upgrade could replace the procedural surfaces with a matched V1.glb (metres, origin at axle midpoint on ground, negative X forward, Y up, six named component groups), V1-cockpit.webp (4096 × 2048 equirectangular panorama), and dark.hdr, daylight.hdr and night.hdr (2048 × 1024 Radiance HDR each). These files are optional and are not requested at runtime.
