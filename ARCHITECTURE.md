# OpenLabs Immersive Architecture Blueprint

## System Overview

OpenLabs Immersive provides a 3D first-person virtual laboratory campus in the browser, structured as a multi-department scientific institution featuring dedicated wings for Chemistry, Physics, and Biology.

```mermaid
graph TD
    User["Student Browser"] --> NextApp["Next.js 14 App Router"]
    NextApp --> ClientLoader["Dynamic Client-Only Canvas Loader"]
    ClientLoader --> R3F["React Three Fiber Canvas"]
    
    subgraph "3D Presentation Layer"
        R3F --> Rapier["Rapier Physics (WASM)"]
        R3F --> FPCamera["First-Person Player Capsule"]
        R3F --> Environments["Laboratory & Lobby Environments"]
        R3F --> CutsceneSys["Cinematic Cutscene Sequencer (4-Act Drone)"]
    end

    subgraph "Audio & Perception"
        CutsceneSys --> SynthAudio["Web Audio API Procedural Synthesizer"]
        FPCamera --> FootstepAudio["Acoustic Surface Feedback"]
    end

    subgraph "Interaction & State Layer"
        R3F --> Raycaster["Interaction Raycaster"]
        Raycaster --> InteractionMgr["Interaction Manager"]
        InteractionMgr --> Zustand["Zustand Domain Stores"]
        Environments --> ThresholdDetector["Doorway Threshold Navigation Sensors"]
        ThresholdDetector --> NextRouter["Next.js App Navigation"]
    end

    subgraph "Decoupled Scientific Simulation Engines"
        Zustand --> TitrationEng["Titration & Stoichiometry Engine"]
        Zustand --> FlameEng["Atomic Spectroscopy & Photon Engine"]
        Zustand --> ElectroEng["Nernst Equation & Galvanic Thermodynamics"]
        Zustand --> ProjectileEng["Ballistics & Atmospheric Drag Engine"]
        Zustand --> OpticsEng["Snell's Law & Fresnel Refraction Engine"]
        Zustand --> EMEng["Faraday-Lenz Induction & Dipole Field Engine"]
        Zustand --> MicroEng["Abbe Diffraction & Cytology Optics Engine"]
    end

    subgraph "External Ecosystem"
        NextApp -.-> OpenLabsAPI["OpenLabs API (SSO Session Cookies)"]
        NextApp -.-> XPService["Student XP & Progress Endpoint (/api/xp/complete)"]
    end
```

---

## Architectural Separation of Concerns

### 1. Presentation & Visual Layer (`Three.js / React Three Fiber`)
- **Responsibilities:** Renders 3D geometry, PBR materials, custom liquid shaders, procedural particle sparks, lighting, and HUD overlays.
- **Strict Isolation:** Visual components **never** perform scientific calculations or physics equations inside `useFrame` render loops.
- **Lighting Invariant:** All environments employ high-CRI luminaire illumination with `ambientLight` intensity $\ge 1.35$ and balanced directional luminaires to guarantee clear visibility without dark room artifacts.
- **Physics Collider & Eye Level Standard:** All first-person avatars utilize `@react-three/rapier` capsule colliders `<CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]}>` with eye camera anchored at `pos.y + 1.80` ($1.80\text{ m}$). This grounds the capsule baseline precisely at $y=0$ (standing height $1.90\text{ m}$), places standard $0.90\text{ m}$ laboratory workbenches at natural waist height ($0.90\text{ m}$ below eyes), and prevents characters from walking under tables or feeling small.

### 2. Interaction & Navigation Layer (`features/interaction`, `features/*-lobby`)
- **Raycasting:** Camera-centered raycasting identifies interactive apparatus, glassware, kiosks, and dials up to $2.5\text{ m}$ away.
- **Doorway Threshold Sensors:** Automatic physical threshold triggers placed at doorway bounds (e.g. `[-9.8, 0]` in lobbies) seamlessly route users between workstations, department wings, and the Grand Atrium without requiring menu navigation or escape keys.

### 3. Decoupled Scientific Simulation Engines (`features/*/services`)
Every laboratory station is powered by a standalone, pure TypeScript scientific calculation engine. These engines:
- Have **zero dependencies** on Three.js, React, or browser DOM.
- Run identically in headless Node.js environments, enabling automated Vitest testing.
- Implement published analytical equations from physics, physical chemistry, and optics.

#### Scientific Engine Specifications:
1. **Titration & Stoichiometry (`TitrationEngine.ts`):**
   - Headless calculation of analyte and titrant stoichiometric equivalence.
   - Computes hydronium ion concentration $[H^+]$ and solution $\text{pH}$ via Henderson-Hasselbalch equations.
   - Dynamic phenolphthalein color indicator curve with smooth sigmoidal interpolation across the transition interval $\text{pH } 8.2 \to 10.0$.
2. **Atomic Spectroscopy (`FlameTestEngine.ts`):**
   - Models thermal electron excitation and quantum radiative relaxation.
   - Calculates photon energy and discrete emission spectra via Planck-Einstein relation:
     $$E = h\nu = \frac{hc}{\lambda}$$
   - Simulates hydrochloric acid ($HCl$) cleaning bath dilution and cross-sample wire contamination decay.
3. **Galvanic Thermodynamics & Electrochemistry (`ElectrochemEngine.ts`):**
   - Standard reduction potentials for metallic half-cell couples ($Zn^{2+}/Zn$, $Cu^{2+}/Cu$, $Ag^+/Ag$, $Fe^{2+}/Fe$).
   - Calculates non-standard electromotive force (EMF) via the Nernst equation:
     $$E_{cell} = E^\circ_{cell} - \frac{RT}{nF}\ln Q$$
   - Computes standard Gibbs free energy: $\Delta G^\circ = -nFE^\circ$.
4. **Kinematic Ballistics & Drag (`ProjectileEngine.ts`):**
   - Solves 2nd-order ballistic differential equations with gravitational acceleration across planetary bodies:
     $$g \in \{9.81\text{ (Earth)}, 1.62\text{ (Moon)}, 3.71\text{ (Mars)}, 24.79\text{ (Jupiter)}\}\text{ m/s}^2$$
   - Incorporates quadratic aerodynamic drag $F_d = \frac{1}{2}\rho v^2 C_d A$ and delivers real-time telemetry ($t_{flight}, y_{max}, x_{range}, v_{impact}$).
5. **Snell's Law & Refraction Optics (`OpticsEngine.ts`):**
   - Implements Snell-Descartes Law of Refraction:
     $$n_1 \sin\theta_1 = n_2 \sin\theta_2$$
   - Calculates Fresnel reflectance coefficients for s-polarized and p-polarized light.
   - Computes Total Internal Reflection (TIR) with critical angle $\theta_c = \arcsin(n_2/n_1)$ and Cauchy chromatic dispersion.
6. **Faraday-Lenz Induction & Electromagnetism (`ElectromagnetismEngine.ts`):**
   - Evaluates axial magnetic dipole field:
     $$B(z) = \frac{\mu_0 M R^2}{2(z^2+R^2)^{3/2}}$$
   - Evaluates time-varying magnetic flux $\Phi_B(t) = \int \vec{B} \cdot d\vec{A}$ and induced electromotive force:
     $$\mathcal{E} = -N \frac{d\Phi_B}{dt}$$
   - Drives center-zero ballistic galvanometer needle deflection and bi-directional LED excitation.
7. **Abbe Diffraction & Cytology Optics (`MicroscopyEngine.ts`):**
   - Implements Ernst Abbe's optical diffraction resolution limit:
     $$\delta = \frac{0.61 \lambda}{NA}$$
   - Evaluates Rayleigh depth of field and focal blur factor $\Delta z = |z_{stage} - z_{focus}|$.
   - Simulates refractive index matching with immersion oil ($n=1.515$) eliminating spherical aberration at $100\times$ magnification.
8. **Universal Chemical Reaction Engine & Kinetics (`ReactionEvaluator.ts`):**
   - Full 118-element periodic matrix with complete atomic properties ($Z = 1\text{ to }118$).
   - Stoichiometric reaction evaluation across neutralizations, single/double displacements, redox combinations, and gas-evolving reactions.
   - Continuous thermodynamics simulation: Bunsen burner convective heat transfer, Newton cooling, dynamic $\text{pH}$ calculation, and real-time solution coloration.

---

## First-Person Hands & Physical 3D Laboratory Interaction

### Animated 3D Hands & Arms Viewmodel (`PlayerHandsAndHeldItemView.tsx`)
- Procedural 3D first-person arms and hands with white laboratory coat sleeves (`#f8fafc`), cuff hems (`#cbd5e1`), cyan medical nitrile safety gloves (`#0284c7`), palms, and articulated fingers.
- **Natural Idle Sway & Breathing Bob:** Sub-millimeter harmonic head bobbing and arm sway synchronized to runtime elapsed time.
- **Target Reaching Gesture:** Forward arm extension triggered when looking at an interactable object within reach ($< 2.5\text{ m}$).
- **Physical Pouring Stream Animation:** Smooth roll ($-65^\circ$) and pitch ($20^\circ$) container tilt when pouring, complete with tapered liquid stream cylinder, falling droplets, and point light illumination.
- **12 Held Apparatus Models:** Amber chemical bottles, clear solution bottles, element specimen jars, beakers, conical flasks, graduated cylinders, squeeze wash bottles, dropper bottles, test tubes, spatulas, stirring rods, and watch glasses.
- **Platform-Wide Consistency:** Mounted identically across all 9 player controllers (Lab 101, Lab 102, Lab 103, Lab 104, Lab 201, Lab 202, Lab 203, Lab 301, and Grand Atrium).

### Physical Shelf & Bench Interaction System
- **Physical 3D Shelf Items (`physicalLabItems.ts`):** 35+ physical items stationed in 3D space across East shelves (acids, bases, soluble salts, solvents), West shelves (alkali metals, transition metals, nonmetals, precious elements), and central workbench (beakers, flasks, cylinders, wash bottle, spatula).
- **`[E]` Raycast Pickup:** Direct world-to-hand item pickup into first-person hands viewmodel.
- **`[Left Click]` / `[P]` Pouring:** Smooth physical pouring into the reaction beaker with real-time chemical reaction calculation.
- **`[G]` / `[Q]` Surface Placement & Dropping:** Places items onto targeted bench or shelf surfaces in front of the avatar.
- **118-Element Wall Synthesizer Console:** North wall terminal allowing students to dynamically synthesize any of the 118 periodic elements into physical labeled specimen jars onto the workbench.

---

## Cinematic Sequencer & Audio Subsystem

### 4-Act Camera Choreography (`LobbyCutsceneCamera.tsx`)
1. **Act 1: Ground-Zero Skylight Elevator Rise** ($0.00\text{--}0.25$ progression)
   - Elevates from subterranean perspective ($y=0.4\text{ m}$) up through the atrium center ($y=7.5\text{ m}$), gazing up at the skylight and energy conduits.
2. **Act 2: High-Speed Orbital Dive & Target Acquisition** ($0.25\text{--}0.58$ progression)
   - Sweeps in a wide elliptical orbital arc ($r=11.5\text{ m}$) framing the Chemistry, Physics, and Biology gateways.
3. **Act 3: OpenLabs Hero Reveal** ($0.58\text{--}0.85$ progression)
   - Glides horizontally across the levitating reactor core, framing the tri-department concentric gimbal rings.
4. **Act 4: Avatar Touchdown & Zero-Stutter Handover** ($0.85\text{--}1.00$ progression)
   - Descends smoothly to player spawn coordinates ($[0, 1.7, 9]$) aligning camera yaw and pitch perfectly with the first-person controller.

### Web Audio Synthesizer Engine (`cutsceneAudio.ts`)
- Zero external MP3/WAV dependencies; 100% procedural Web Audio API synthesis.
- **Capacitor Power Swell:** Dual sub-bass triangle/sine oscillators ramping from $38\text{ Hz} \to 128\text{ Hz}$ through a 2nd-order lowpass filter.
- **Relay Clack:** Biquad bandpass filter shock with white noise decay simulating a high-voltage mechanical relay snap.
- **Mechanical Typewriter Clicks:** High-pass filtered noise bursts ($2.8\text{ kHz}$) synced with letter output.
- **Major-9th Arrival Chime:** Harmonic chord $(C_4, E_4, G_4, B_4, D_5)$ fading smoothly into ambient room reverb.

---

## State Management Architecture (`Zustand`)

Each laboratory maintains a dedicated Zustand store:
- `useTitrationStore.ts`
- `useFlameTestStore.ts`
- `useElectrochemStore.ts`
- `useProjectileStore.ts`
- `useOpticsStore.ts`
- `useElectromagnetismStore.ts`
- `useMicroscopyStore.ts`
- `useLobbyStore.ts`

Stores isolate workstation runtime state, UI modal visibility, calibration parameters, and user trial logs, ensuring zero cross-station state contamination.
