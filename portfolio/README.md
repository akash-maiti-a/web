# Akash Maiti: portfolio

A dark, scroll-driven WebGL portfolio built with Astro and React Three Fiber.

## Run

```bash
npm install
npm run dev        # http://localhost:4321/web/
npm run build      # static output in dist/
npm run preview    # serve dist/ locally
```

URL flags:
- `?poster` forces the poster fallback for every scene.
- `?nofallback` disables the low-FPS auto-fallback.

## Stack

| Layer | Choice |
|---|---|
| Framework | Astro (static) with React islands. Section copy is plain HTML; each 3D scene is a chunk loaded only when its section is near. |
| 3D | three, @react-three/fiber, drei (`Environment` and `Lightformer` build env maps locally, with no HDR fetch) |
| Post | @react-three/postprocessing: bloom, vignette, chromatic aberration in the hero |
| Motion | GSAP ScrollTrigger drives the cameras and the horizontal work track, Lenis handles smooth scroll, Motion handles the menu and CTA springs |
| Styling | Tailwind 4 tokens plus hand-written CSS in `src/styles/global.css` |
| Type | Archivo, JetBrains Mono, Instrument Serif (accent words only), Silkscreen (loader), all self-hosted via Fontsource |

## Structure

```
src/data/profile.ts         all copy (edit this to change content)
src/pages/index.astro       section markup
src/pages/privacy/          privacy policy page
src/layouts/Base.astro      head, loader, nav and menu, cursor, barrel SVG filter
src/scripts/main.ts         boot progress, scroll, menu, text decode, glitch band, work track, org map events
src/three/SceneMount.tsx    lazy mount/unmount, DPR caps, WebGL2 check, FPS guard and poster fallback
src/three/*Scene.tsx        one file per 3D scene
public/posters/*.webp       fallback stills for each scene (desktop and `-m` mobile)
```

To add a project, append to `projects` in `src/data/profile.ts`. `art` is one of `scan | pose | qubit | arena | empty`.

## Deploy

`npm run build` produces a static site in `dist/`, built for `https://akash-maiti-a.github.io/web/` (`base: '/web/'` in `astro.config.mjs`). Publish it by pushing the contents of `dist/` to the root of the `gh-pages` branch, with a `.nojekyll` file so GitHub serves the `_astro/` folder.
