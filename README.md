# OpenLabs Immersive

**OpenLabs Immersive** is a browser-based, first-person 3D scientific laboratory application built to provide authentic, high-fidelity STEM lab experiences directly on the web.

## Overview

- **Platform:** WebGL / WebGPU via Three.js & React Three Fiber (R3F)
- **Framework:** Next.js 14 App Router, TypeScript (Strict), Tailwind CSS
- **Physics:** React Three Rapier (WASM Physics)
- **State Management:** Zustand
- **Target Domain:** `https://immersive.openlabs.org.in`
- **Initial Experience:** Analytical Chemistry — Acid-Base Titration

## Quick Start

### Prerequisites
- Node.js `^20.0.0` or `^24.0.0`
- Yarn `1.22.x`

### Installation
```bash
yarn install
```

### Environment Configuration
Copy the example environment configuration:
```bash
cp .env.example .env.local
```

### Running the Development Server
```bash
yarn dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

### Verification Commands
```bash
yarn lint      # ESLint code verification
yarn test      # Vitest test suite
yarn build     # Production Next.js build
```

## Repository Structure

```text
openlabs-immersive/
├── public/                 # Static assets, textures, 3D GLB models
├── src/
│   ├── app/                # Next.js App Router (pages, layouts, error boundaries)
│   ├── components/         # Reusable UI widgets and HUD controls
│   ├── config/             # Typed environment and application configuration
│   ├── features/           # Modular domain features (runtime, player, interaction, simulation)
│   ├── store/              # Zustand application stores
│   ├── types/              # Domain and 3D typing
│   └── lib/                # Shared utilities
├── tests/                  # Unit and integration test suites
├── ARCHITECTURE.md         # Architecture blueprint & design decisions
├── DEVELOPMENT.md          # Development workflows and standards
├── ROADMAP.md              # Phased implementation roadmap
├── SECURITY.md             # Security policy and credential hygiene
├── ASSET_GUIDELINES.md     # 3D asset pipeline, materials, and optimization
└── AGENTS.md               # Antigravity assistant guidelines
```

## License
MIT

