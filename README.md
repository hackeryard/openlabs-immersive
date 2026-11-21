# OpenLabs Immersive 🔬⚡🧬

**OpenLabs Immersive** is a web-based, first-person 3D scientific laboratory platform engineered to provide authentic, mathematically and chemically rigorous STEM lab experiences directly in modern browsers.

Built with **Next.js 14 App Router**, **Three.js**, **React Three Fiber (R3F)**, **React Three Rapier (WASM Physics)**, and **Zustand**, it features an expansive multi-wing virtual campus spanning Chemistry, Physics, and Biology.

---

## Campus & Laboratory Directory

### Grand Central Atrium
| Area | Route | Highlights & Features |
| :--- | :--- | :--- |
| **Grand Atrium Hub** | `/` | Tri-department portals, central levitating reactor with multi-gimbal gyro rings & laser conduits, 4-act orbital drone cutscene with Web Audio synthesizer score, directory kiosk, and doorway auto-exit transitions. |

### Chemistry Wing (`/chemistry`)
| Workstation | Route | Scientific Engine & Apparatus |
| :--- | :--- | :--- |
| **Lab 101: Titration** | `/chemistry/titration` | Headless stoichiometry & Henderson-Hasselbalch engine, dynamic phenolphthalein color transition ($\text{pH } 8.2\text{--}10.0$), clamped glass burette with precision stopcock, magnetic stirrer, conical flask with liquid meniscus shader, and digital $\text{pH}$ meter. |
| **Lab 102: Flame Test** | `/chemistry/flame-test` | Atomic excitation & Planck-Einstein engine ($E=h\nu$), Bunsen burner with air-collar flame regulation (luminous $\to$ blue roaring), nichrome loops, 6 metal salt samples ($Li^+, Na^+, K^+, Ca^{2+}, Sr^{2+}, Cu^{2+}$), spectroscope diffraction line overlay. |
| **Lab 103: Electrochemistry** | `/chemistry/electrochemistry` | Galvanic thermodynamics & Nernst equation engine ($E_{cell} = E^\circ - \frac{RT}{nF}\ln Q$), Daniell cell beakers ($Zn, Cu, Ag, Fe$), porous porcelain / agar salt bridges, high-impedance digital multimeter, electron flow animation. |
| **Lab 104: Universal Reaction & Synthesis** | `/chemistry/reaction-lab` | Unconstrained universal stoichiometry and chemical synthesis engine, complete 118-element periodic matrix dispensary ($Z=1\text{ to }118$) + bench reagents catalog with unconstrained mass ($g$), volume ($mL$), concentration ($M$), and molar ($mol$) dosing, dynamic double displacement precipitation (Golden Rain $PbI_2$, $AgCl$), gas evolution ($H_2, CO_2$), acid-base exothermic neutralization, binary combination prediction, 3-mode Bunsen burner, magnetic hotplate stirrer, analytical balance, digital $\text{pH}$/thermometer probes, and lab notebook. |

### Physics Wing (`/physics`)
| Workstation | Route | Scientific Engine & Apparatus |
| :--- | :--- | :--- |
| **Lab 201: Projectile Motion** | `/physics/projectile-motion` | Kinematic ballistics engine with planetary gravity ($g \in \{9.81, 1.62, 3.71, 24.79\}\text{ m/s}^2$), aerodynamic drag, pneumatic cannon with elevation/azimuth rotary pitch mounts, live parabolic trajectory arc with apex & impact markers, bullseye target scoring. |
| **Lab 202: Laser Optics** | `/physics/optics` | Multi-wavelength laser emitter ($650\text{nm}, 532\text{nm}, 405\text{nm}$), Snell's Law refraction, Fresnel reflectance, Total Internal Reflection (TIR) with critical angle $\theta_c$, rotary optical breadboard, interchangeable optical media (Crown glass, Flint glass, Acrylic, Diamond, Water). |
| **Lab 203: Electromagnetism** | `/physics/electromagnetism` | Faraday's Law of Induction ($\mathcal{E} = -N \frac{d\Phi_B}{dt}$), Lenz's Law, Neodymium dipole field simulation, multi-turn induction coils ($100, 250, 500$ turns), draggable magnet slider, center-zero ballistic galvanometer, bi-directional LED load illumination. |

### Biology Wing (`/biology`)
| Workstation | Route | Scientific Engine & Apparatus |
| :--- | :--- | :--- |
| **Lab 301: Cellular Microscopy** | `/biology/microscopy` | Compound research microscope, Abbe diffraction resolution limit ($\delta = \frac{0.61\lambda}{NA}$), Rayleigh depth of field, immersion oil matching ($n=1.515$), quadruple nosepiece ($4\times, 10\times, 40\times, 100\times$), slide carousel (*Allium cepa*, human cheek, *Elodea* cyclosis, Wright-Giemsa blood smear), interactive eyepiece viewfinder modal. |
| **Lab 302: Gel Electrophoresis** | `/biology/gel-electrophoresis` | *Coming Soon* — Submerged horizontal agarose gel box, DC power supply ($50\text{--}150\text{ V}$), logarithmic DNA fragment migration, darkroom UV transilluminator. |
| **Lab 303: Enzyme Kinetics** | `/biology/enzyme-kinetics` | *Coming Soon* — Split-beam UV-Vis spectrophotometer, Michaelis-Menten kinetics ($V_{max}, K_m$), Lineweaver-Burk plots, thermal and $\text{pH}$ denaturation. |

---

## Navigation & Controls

| Input | Action |
| :--- | :--- |
| **`W` / `A` / `S` / `D`** | Move avatar across laboratory floors |
| **`Shift` (Hold)** | Sprint / Accelerate movement |
| **`Mouse Look`** | Look around in 360° first-person view (click canvas to lock pointer) |
| **`Space`** | Jump avatar / Skip cinematic cutscene / Secondary pour near beaker |
| **`Esc`** | Release pointer lock / Dismiss modals / Skip cutscene |
| **`E`** | Interact with kiosks, directory panels, and pick up physical shelf bottles/jars/tools |
| **`Left Click` / `P`** | Pour held reagent bottle/jar/solvent into targeted beaker (animated liquid stream & reaction trigger) |
| **`G` / `Q`** | Place down held item properly onto bench/shelf surface, or drop onto floor |
| **`Tab`** | Toggle on-screen laboratory guide and telemetry report |
| **Walk Through Doorway** | Automatic zone transition to wing corridor or Grand Atrium (no escape key required) |

---

## Architectural & Design Principles

1. **Decoupled Simulation Engines:**
   - Every scientific model (stoichiometry, optics, ballistics, electromagnetism, microscopy) runs as pure, headless TypeScript functions completely isolated from the 3D rendering pipeline.
   - 100% of scientific calculations are verifiable in automated unit tests without requiring a WebGL context.
2. **First-Person Physical Immersion:**
   - WASD avatar movement driven by `@react-three/rapier` capsule colliders (`args={[0.55, 0.35]}`) with realistic ground clamping and eye-level camera positioning ($1.7\text{ m}$).
3. **High-CRI Luminaire Lighting:**
   - Bright ambient luminaire lighting ($\ge 1.35$ intensity) combined with balanced directional ceiling panels eliminates dark room artifacts and ensures clean readability across all apparatus and workstations.
4. **Procedural Web Audio FX:**
   - Native Web Audio API synthesizer generates sub-bass power swells, mechanical high-voltage relay clacks, organic typewriter clicks, and musical arrival chords with zero external audio assets.
5. **Seamless Doorway Threshold Navigation:**
   - Walk-through collision thresholds at exit doors seamlessly return users to corridors without requiring UI button clicks or menu navigation.

---

## Quick Start

### Prerequisites
- Node.js `^20.0.0` or `^24.0.0` LTS
- Yarn `1.22.x`

### Installation
```bash
cd openlabs-immersive
yarn install
```

### Environment Configuration
```bash
cp .env.example .env.local
```

### Running Locally
```bash
yarn dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification & Testing
```bash
# Run Vitest test suite (203 unit tests across 19 test files)
npx vitest run

# Run Next.js production build (15 static pages generated)
yarn build

# Run ESLint linting
yarn lint
```

---

## Repository Structure

```text
openlabs-immersive/
├── public/                 # Static assets, textures, 3D models
├── src/
│   ├── app/                # Next.js 14 App Router routes
│   │   ├── page.tsx                    # Grand Atrium Hub
│   │   ├── chemistry/                  # Chemistry Wing corridor
│   │   │   ├── titration/              # Lab 101: Titration
│   │   │   ├── flame-test/             # Lab 102: Flame Test
│   │   │   └── electrochemistry/       # Lab 103: Electrochemistry
│   │   ├── physics/                    # Physics Wing corridor
│   │   │   ├── projectile-motion/      # Lab 201: Projectile Motion
│   │   │   ├── optics/                 # Lab 202: Laser Optics
│   │   │   └── electromagnetism/       # Lab 203: Electromagnetism
│   │   └── biology/                    # Biology Wing corridor
│   │       └── microscopy/             # Lab 301: Cellular Microscopy
│   ├── components/         # Reusable UI widgets and HUD controls
│   ├── features/           # Modular domain features
│   │   ├── lobby/                      # Grand Atrium 3D environment & cutscene
│   │   ├── chemistry-lobby/            # Chemistry wing hub
│   │   ├── physics-lobby/              # Physics wing hub
│   │   ├── biology-lobby/              # Biology wing hub
│   │   ├── titration/                  # Lab 101 components, store & engine
│   │   ├── flame-test/                 # Lab 102 components, store & engine
│   │   ├── electrochem/                # Lab 103 components, store & engine
│   │   ├── projectile/                 # Lab 201 components, store & engine
│   │   ├── optics/                     # Lab 202 components, store & engine
│   │   ├── electromagnetism/           # Lab 203 components, store & engine
│   │   ├── microscopy/                 # Lab 301 components, store & engine
│   │   ├── player/                     # First-person avatar & Rapier controller
│   │   ├── interaction/                # Raycasting & interaction manager
│   │   └── simulation/                 # Common stoichiometry and equilibrium engine
│   ├── store/              # Global Zustand runtime stores
│   ├── types/              # TypeScript domain types & interfaces
│   └── lib/                # Shared utilities & audio synthesizer
├── tests/                  # Unit and integration test suites (186 passing tests)
├── ARCHITECTURE.md         # Architecture blueprint & scientific engine breakdown
├── DEVELOPMENT.md          # Laboratory authoring workflow & technical standards
├── ROADMAP.md              # Phased implementation roadmap & station registry
├── SECURITY.md             # Security policy & authentication hygiene
├── ASSET_GUIDELINES.md     # 3D modeling, lighting & optimization standards
└── AGENTS.md               # Guidelines & operational rules for AI assistants
```

---

## License
MIT
