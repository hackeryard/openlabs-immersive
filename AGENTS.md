# Agent Guidelines & Operational Rules

These rules govern all AI coding assistants, agents, and contributors working in `openlabs-immersive`.

---

## Core Operational Rules

1. **Repository Boundary Rule:**
   - **Never modify existing `openlabs` or `chemistry-engine` repositories** unless explicitly authorized by the user. Keep `openlabs-immersive` strictly self-contained.

2. **Documentation Synchronization Invariant:**
   - **Always update all tracking markdown files** (`ROADMAP.md`, `README.md`, `ARCHITECTURE.md`, `DEVELOPMENT.md`, `AGENTS.md`, and workspace root `OpenLabs_Immersive_Implementation_Plan.md`) whenever a new laboratory, department wing, scientific engine, or architectural feature is created or modified.

3. **Scientific Rigor & Headless Engines:**
   - **Never fake scientific calculations** or hardcode experimental outcomes to pass demonstrations.
   - All equations must be derived from genuine analytical physics and chemistry formulas (e.g., Snell's Law, Henderson-Hasselbalch, Nernst equation, Abbe diffraction limit).
   - Scientific engines must remain decoupled from Three.js and React so they can execute in headless unit tests.

4. **Zero-Regression Test Standard:**
   - Every scientific engine, reactive store, and interaction state machine must have corresponding unit tests in `tests/unit/`.
   - Never skip tests or weaken assertions to pass builds. Maintain 100% pass rates across all test suites.

5. **Lighting & Visual Clarity Standard:**
   - **Never create dark, gloomy, or under-illuminated rooms.**
   - All laboratory and corridor environments must include `<ambientLight intensity={1.35} />` (or higher) combined with balanced directional and overhead luminaires. Scientific apparatus, glassware, and text HUDs must be immediately legible upon entry.

6. **Avatar Physics & Eye Level Invariant:**
   - Every first-person player controller must utilize a Rapier capsule collider `<CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]}>` with eye camera anchored at `pos.y + 1.80` ($1.80\text{ m}$).
   - This keeps the avatar grounded at $y=0$ (standing height $1.90\text{ m}$), places laboratory workbenches at natural standing waist height ($0.85\text{ m}$ to $0.90\text{ m}$ below eyes), and prevents avatars from walking under tables or feeling small.
   - All laboratory tables and desks must have corresponding solid fixed colliders spanning from $y=0$ to the tabletop height.

7. **Doorway Threshold Auto-Exit Standard:**
   - All laboratories and corridor gates must implement physical coordinate threshold detection (e.g. crossing doorway coordinates triggers `router.push(...)`).
   - Players must be able to naturally walk out through doorways without requiring UI escape clicks or menu navigation.

8. **Strict Decoupling of Three.js Render Loops:**
   - Visual components (`Three.js / React Three Fiber`) only render state from Zustand stores.
   - **Never compute chemical equilibrium, differential kinematics, or complex equations inside `useFrame` render loops.**

9. **Empirical Verification Requirement:**
   - Never claim code works without empirical verification.
   - Always run `npx vitest run` and `yarn build` to verify unit test passage and error-free static export before completing turns.

10. **Credential & Secret Hygiene:**
    - Never commit secrets, API keys, or `.env.local` files to Git. Keep `.env.example` populated with dummy values only.
