# For Mike — 3D Memorial Tribute

An interactive, fullscreen 3D memorial space honoring Michael Linkenhoker.

Built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, and Drei.

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the experience.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — run the production server
- `npm run lint` — run ESLint checks

## Architecture

```text
src/
├── app/                      # Next.js App Router entrypoints, metadata, viewport, global styles
├── components/
│   ├── canvas/               # Fullscreen R3F Canvas, error boundary, fallback, responsive camera & rig, blank MemorialScene
│   ├── experience/           # Client shell combining dynamically loaded 3D canvas (ssr: false) + HTML overlay
│   └── overlay/              # Pass-through, safe-area-aware HTML overlay root and composable positioning slots
├── config/
│   └── scene.ts              # Centralized camera, DPR, renderer, layer z-index, and breakpoint settings
├── hooks/
│   ├── useViewportMetrics.ts # Tear-free viewport size, aspect, orientation, device tier, and pointer detection
│   └── useWebGLSupport.ts    # Client-side WebGL capability detection
├── lib/
│   └── utils.ts              # Shared helpers
└── types/
    └── scene.ts              # Shared viewport, responsive transform, and overlay types
```

### Extending the Project

- **3D scene content:** Add lights, environments, models, and interactive objects inside `src/components/canvas/MemorialScene.tsx` (or pass `sceneChildren` into `MemorialExperience`). Wrap models with `<ResponsiveRig>` so they adapt cleanly across mobile, tablet, and desktop aspect ratios.
- **HTML overlay UI:** Mount HUD controls, navigation, modals, or upload flows inside `OverlayRoot` using `<OverlaySlot position="..." interactive>`. Pointer events pass straight through to the 3D canvas everywhere else.
- **Future features:** Domain modules such as `src/features/media/` (photo/video uploads placed in 3D space), `src/features/games/` (mini-games), and `src/server/` (API/database integration if needed later) can be added cleanly alongside the core shell.
