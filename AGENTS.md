# Agent Guidelines & Working Rules

These rules govern all AI coding assistants, agents, and contributors working in `openlabs-immersive`.

## Core Working Rules

1. **Never modify existing OpenLabs or chemistry-engine repositories** unless explicitly authorized by the project lead.
2. **Never overwrite working functionality** to satisfy a new feature.
3. **Never fake scientific behavior** or hardcode chemical values to pass demonstrations.
4. **Never replace a failing test with a weaker test** merely to achieve a passing build.
5. **Never install arbitrary dependencies** without checking compatibility with React 18, Next.js 14, and Three.js 0.170.
6. **Every feature must have an acceptance test** verifying its state transition or behavior.
7. **Document all significant architecture decisions** and record rationale in `ARCHITECTURE.md`.
8. **Do not claim functionality works without empirical verification** (running builds, lint, or tests).
9. **Keep rendering, interaction, and scientific state strictly separated**:
   - Visual components (Three.js/R3F) only render state.
   - Interaction managers only handle targeting and input events.
   - Scientific simulation engines maintain chemical and volumetric truth.
10. **Keep scientific calculations independent of the 3D renderer** so they run in headless tests.
11. **Never commit secrets, local environment files (`.env`, `.env.local`), or credentials**.
12. **Complete one approved phase at a time**. Do not jump ahead into unapproved phases.

