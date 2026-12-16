# VELOCITY® V1

A four-route exhibition for a fictional electric hypercar, built with React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lenis, Lucide, Canvas 2D, SVG and Zustand.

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

The tests check mode limits and acceleration at three refresh rates, then exercise the production site at five viewport sizes. Firefox runs with reduced motion. Test the launch with a sustained press or Space and verify that releasing the input lets the car coast.

## Routes and controls

- **/** opens the reveal. Scroll through the studio views and use the arrow controls or swipe the detail gallery. The optional soundtrack is synthesized with the Web Audio API.
- **/engineering** highlights six components in an exploded view. Use the labelled selectors for specific parts, airflow, torque distribution and battery layers.
- **/experience** supports pointer hold, touch, Space and Arrow Up in the launch view. Release to coast. Cockpit hotspots have equivalent text buttons.
- **/configure** supports dragging or arrow keys on the focused preview. Swipe through four photographic views or select an angle directly. Cabin zoom enables horizontal panning. A local draft and an explicit saved build use separate browser storage entries. Sharing encodes seven validated option indexes in the URL. No account, payment, reservation, analytics or external asset APIs are needed.

Vercel uses the Vite build and the rewrite in vercel.json for direct route access. The car, performance figures and prices are fictional. The airflow, acceleration, torque and battery graphics are explanatory simulations.

## Asset manifest

All paths are relative to the repository. The AI-generated campaign stills show a common design concept. The configurator uses four fixed studio views, masked paint curves and perspective-matched wheel images. Small details can vary between the generated views.

| File | Format / dimensions | Use |
| --- | --- | --- |
| public/mark.svg | SVG, 56 × 32 viewBox | Brand mark and favicon |
| public/v1.webp | WebP, 1672 × 941 | Front three-quarter hero, foreground and detail crops |
| public/v1-sm.webp | WebP, 960 × 540 | Responsive hero |
| public/rear.webp | WebP, 1672 × 941 | Rear blade, spoiler and chapter links |
| public/cabin.webp | WebP, 1672 × 941 | Cockpit panorama, seat mask and ambient-light overlay |
| public/front.webp | WebP, 1672 × 941 | Front elevation |
| public/profile.webp | WebP, 1672 × 941 | Side elevation and airflow |
| public/assembly.webp | WebP, 1672 × 941 | Exploded vehicle with six inspection targets |
| public/battery.webp | WebP, 1672 × 941 | Battery assembly with four inspection targets |
| public/horizon.webp | WebP, 1672 × 941 | Mountain and road backdrop for the driving simulation |
| public/alpine.webp | WebP, 1672 × 941 | Mountain pass driving scene |
| public/city.webp | WebP, 1672 × 941 | Night city driving scene |
| public/rim0.webp and public/rim1.webp | WebP, 480 × 480 each | Carbon and bronze wheel options |

## Driving modes

| Mode | Speed limit | 0–100 km/h |
| --- | ---: | ---: |
| Urban | 120 km/h | 6.4 s |
| Sport | 210 km/h | 3.5 s |
| Track | 280 km/h | 1.8 s |

The simulator projects lane markings, reflectors and surface particles using integrated distance. The mountains and the underlying road photograph remain fixed. Selecting a lower limit while moving allows a gradual reduction in speed. The cab, component layers and wind tunnel are illustrative photo studies.
