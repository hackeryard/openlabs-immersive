# OpenLabs Immersive Development Guide

This guide establishes the engineering protocols, architectural conventions, and quality standards for developing laboratory workstations in **OpenLabs Immersive**.

---

## Environment Setup

### Required Tools
- **Node.js:** `^20.0.0` or `^24.0.0` LTS
- **Yarn:** `1.22.x`
- **Modern Browser:** Chrome, Edge, Firefox, or Safari with WebGL2 / WebGPU support

### Getting Started
```bash
cd openlabs-immersive

# Install dependencies
yarn install

# Start Next.js local development server
yarn dev
```
Open [http://localhost:3000](http://localhost:3000) to access the Grand Atrium.

---

## Build & Test Script Reference

| Command | Action |
| :--- | :--- |
| `yarn dev` | Start Next.js development server at `localhost:3000` |
| `npx vitest run` | Run the complete automated unit test suite (186 tests) |
| `yarn test:watch` | Run Vitest in interactive watch mode during development |
| `yarn build` | Compile optimized production application (prerenders all 14 routes) |
| `yarn lint` | Run ESLint static analysis across the codebase |

---

## Standard Laboratory Workstation Authoring Protocol

When introducing a new laboratory station (e.g. Lab 302, Lab 303), engineers must follow this step-by-step workflow:

```mermaid
flowchart TD
    Step1["1. Domain Types & Constants<br/>src/features/&lt;domain&gt;/types.ts"] --> Step2["2. Headless Scientific Engine<br/>src/features/&lt;domain&gt;/services/&lt;Domain&gt;Engine.ts"]
    Step2 --> Step3["3. Automated Vitest Unit Tests<br/>tests/unit/&lt;domain&gt;.test.ts"]
    Step3 --> Step4["4. Reactive Domain Store<br/>src/features/&lt;domain&gt;/store/use&lt;Domain&gt;Store.ts"]
    Step4 --> Step5["5. 3D Meshes & Apparatus<br/>src/features/&lt;domain&gt;/components/*Mesh.tsx"]
    Step5 --> Step6["6. Interactive HUD & Modals<br/>src/features/&lt;domain&gt;/components/*HUD.tsx"]
    Step6 --> Step7["7. Environment & Doorway Auto-Exit<br/>src/features/&lt;domain&gt;/components/*Environment.tsx"]
    Step7 --> Step8["8. Next.js App Router Page<br/>src/app/&lt;wing&gt;/&lt;station&gt;/page.tsx"]
    Step8 --> Step9["9. Directory & Kiosk Registration<br/>buildingDirectory.ts & Wing Hub HUD"]
    Step9 --> Step10["10. Full Suite Verification<br/>npx vitest run & yarn build"]
```

### Detailed Protocol Steps:

#### Step 1: Define Domain Types & Constants
- Create `src/features/<domain>/types.ts`.
- Define strict interfaces for scientific parameters, physical states, apparatus configurations, sample items, and trial reports.
- Avoid loose types or `any`.

#### Step 2: Implement Pure Headless Scientific Engine
- Create `src/features/<domain>/services/<Domain>Engine.ts`.
- Implement genuine physical/chemical equations (e.g., Snell's Law, Nernst equation, Abbe diffraction limit).
- **Rule:** This file must have zero dependencies on Three.js, React, or browser APIs.

#### Step 3: Write Comprehensive Unit Tests
- Create `tests/unit/<domain>.test.ts`.
- Test nominal conditions, boundary limits, edge cases (e.g., divide by zero, negative refractive indices, saturation limits), and state mutations.
- Verify tests pass with `npx vitest run tests/unit/<domain>.test.ts`.

#### Step 4: Create Reactive Zustand Store
- Create `src/features/<domain>/store/use<Domain>Store.ts`.
- Encapsulate interactive controls, active samples, telemetry logs, modal toggles, and apparatus adjustments.

#### Step 5: Construct 3D Apparatus & Environment
- Build interactive 3D components in `src/features/<domain>/components/`.
- **Lighting Rule:** Always include `<ambientLight intensity={1.35} />` along with directional and area fixtures to eliminate dark room artifacts.
- **Physics Rule:** Player avatars must use `<CapsuleCollider args={[0.55, 0.35]}>` with eye height at $1.7\text{ m}$.

#### Step 6: Design HUD Controls & Lab Reports
- Create HUD components (`<Domain>HUD.tsx`), step-by-step guides (`<Domain>GuideHUD.tsx`), and comprehensive trial report modals (`<Domain>ReportModal.tsx`).
- Provide keyboard hotkeys (e.g. `[Tab]` to view report, `[Esc]` to dismiss).

#### Step 7: Implement Doorway Threshold Auto-Exit
- In the laboratory environment or runtime, include physical doorway coordinates checking player position.
- When the player crosses the doorway threshold, automatically navigate back to the wing corridor (`router.push('/<wing>')`) without requiring button presses.

#### Step 8: Mount Next.js Page & Register Directory
- Create `src/app/<wing>/<station>/page.tsx`.
- Register the station in `src/features/lobby/data/buildingDirectory.ts` and the respective wing lobby runtime/HUD.
- Add door transition points in the wing corridor.

#### Step 9: Verify Build & Test Integrity
- Run `npx vitest run` to ensure all test suites pass.
- Run `yarn build` to ensure static page generation succeeds with zero errors.

---

## Mandatory Engineering Rules

1. **Documentation Synchronization:** Always update all project tracking documentation (`ROADMAP.md`, `README.md`, `ARCHITECTURE.md`, `DEVELOPMENT.md`, `AGENTS.md`, and workspace root plan) whenever new laboratories, wings, or features are introduced.
2. **Never Create Dark Rooms:** Environments must be vibrantly illuminated with `ambientLight` intensity $\ge 1.35$. Dark, gloomy rooms are strictly prohibited.
3. **No Physics Inside Render Loops:** Scientific simulation logic must never be computed inside `useFrame`. Keep state updates discrete and event-driven via Zustand.
4. **Never Bypass Rapier Physics:** Avatar controllers must always maintain physical capsule bounds to prevent falling through floors or clipping walls.
