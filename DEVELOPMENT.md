# Development Guide

## Environment Setup

### Required Tools
- **Node.js:** 20.x or 24.x LTS
- **Yarn:** 1.22.x
- **Modern Browser:** Chrome, Edge, Firefox, or Safari with WebGL2 support

### Getting Started
```bash
# Clone or navigate to the repository
cd openlabs-immersive

# Install dependencies
yarn install

# Start local Next.js dev server
yarn dev
```

### Script Reference

| Command | Action |
| :--- | :--- |
| `yarn dev` | Start Next.js development server at `localhost:3000` |
| `yarn build` | Compile optimized production application |
| `yarn start` | Start production server |
| `yarn lint` | Run ESLint checks across project |
| `yarn test` | Run Vitest unit tests |
| `yarn test:watch` | Run Vitest in interactive watch mode |

### Coding Standards
- **Strict Typing:** No implicit `any`. Use domain interfaces defined in `src/types/`.
- **Decoupled Engines:** Never put chemical formulas or equilibrium calculations inside Three.js `useFrame` loops.
- **Client Components:** Three.js canvases and WebGL hooks must be placed inside dynamic client-only components (`"use client"` with `next/dynamic` ssr: false).

