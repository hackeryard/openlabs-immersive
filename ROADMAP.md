# OpenLabs Immersive Phased Roadmap & Workstation Registry

This roadmap tracks the development milestones, deployed workstations, scientific simulation engines, and planned expansions of **OpenLabs Immersive**.

---

## Executive Progress Summary

- **Campus Hubs:** Grand Atrium (`/`), Chemistry Wing (`/chemistry`), Physics Wing (`/physics`), Biology Wing (`/biology`)
- **Active 3D Workstations:** 8 deployed interactive laboratory stations
- **Automated Unit Tests:** 208/208 passing tests (19 test suites, 100% pass rate)
- **Static App Routes:** 15 prerendered Next.js 14 production routes
- **Interactive Cutscene:** AAA 4-act orbital drone sequence with Web Audio synthesizer score
- **First-Person Viewmodel:** Animated 3D hands & arms (white lab coat cuffs `#f8fafc` + cyan nitrile safety gloves `#0284c7`), walking sway, idle breathing, reaching gesture, physical picking, smooth pouring stream animation, and drop/place controls unified across all 9 player controllers platform-wide.

---

## Milestone Status Overview

| Phase | Title | Milestone Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Architecture & Workspace Discovery | Multi-repo audit, zero-interference boundary with existing OpenLabs 2D & FastAPI engine | **Completed** |
| **Phase 1** | Project Initialization & Build System | Next.js 14 App Router, Three.js 0.170, R3F 8, Rapier WASM physics, Zustand 4, Vitest, strict TS | **Completed** |
| **Phase 2** | 3D Runtime Foundation & Grand Atrium | Walkable Grand Atrium hub (`/`), WASD + sprint + mouse look, luminaire lighting (`1.35`), directory kiosk, tri-department gates, AAA cinematic boot-up cutscene | **Completed** |
| **Phase 3** | Chemistry Wing & Analytical Workstations | Chemistry corridor (`/chemistry`), Lab 101 Titration, Lab 102 Flame Test, Lab 103 Electrochemistry | **Completed** |
| **Phase 4** | Physics Wing & Mechanics/Optics/EM Stations | Physics corridor (`/physics`), Lab 201 Projectile Motion, Lab 202 Laser Optics, Lab 203 Electromagnetism | **Completed** |
| **Phase 5** | Biology Wing & Cytology Workstations | Biology corridor (`/biology`), Lab 301 Cellular Microscopy, optical physics engine, procedural cytology renderer | **Completed** |
| **Phase 6** | Universal Reaction & Synthesis Laboratory | Lab 104 Universal Chemical Reaction & Synthesis Lab (`/chemistry/reaction-lab`), full 118-element periodic matrix, unconstrained quantities (g, mL, M, mol), precipitation/gas/redox/neutralization simulation | **Completed** |
| **Phase 7** | Advanced Biology Laboratories Expansion | Lab 302 Agarose Gel Electrophoresis, Lab 303 Enzyme Kinetics & Spectrophotometry | **Planned (Next)** |
| **Phase 8** | Cross-Platform Ecosystem & Cloud Persistence | Shared SSO cookie authentication (`.openlabs.org.in`), cloud progress sync (`/api/xp/complete`), Draco/Meshopt LOD streaming | **Planned** |

---

## Deployed Laboratories & Workstation Registry

### Grand Atrium (`/`)
- **Location:** Grand Central Hub
- **Features:** 
  - Dynamic tri-department gateway architecture (East: Chemistry Wing, North: Physics Wing, West: Biology Wing).
  - Central levitating energy reactor with concentric tri-department gimbal rings (Cyan, Amber, Emerald) and laser conduits.
  - AAA First-Entry Cinematic Cutscene: 4-act drone cinematography (Skylight Rise, Orbital Dive, Hero Reveal, Avatar Touchdown), 2.39:1 CinemaScope letterbox with typewriter telemetry, Web Audio synthesizer score, skip controls, and re-playable campus tour.
  - Central Information Kiosk with interactive 3D directory modal, wing teleportation, and station status indicators.
  - Doorway threshold auto-transitions at department portals.

---

### Chemistry Wing (`/chemistry`)

#### Lab 101: Acid-Base Analytical Titration (`/chemistry/titration`)
- **Scientific Engine:** `TitrationEngine.ts` (Headless Stoichiometry, Henderson-Hasselbalch equation, $\text{pH}$ calculation, dynamic phenolphthalein color transition from clear $\to$ faint pink $\to$ vivid magenta at $\text{pH } 8.2\text{--}10.0$).
- **3D Apparatus:** Clamped glass burette with precision stopcock, magnetic stirrer with adjustable RPM, Erlenmeyer conical flask with procedural liquid shader & meniscus, digital $\text{pH}$ meter probe, reagent droppers.
- **HUD & Tools:** Real-time titration curve plot, volumetric burette reading HUD, step-by-step experiment guide, and automated lab report generator.
- **Tests:** `tests/unit/titration.test.ts` (13 tests), `tests/unit/simulation.test.ts` (12 tests).

#### Lab 102: Flame Test Spectroscopy (`/chemistry/flame-test`)
- **Scientific Engine:** `FlameTestEngine.ts` (Atomic excitation & relaxation, Planck-Einstein photon energy $E = h\nu = \frac{hc}{\lambda}$, spectral emission lines, sample contamination & wire cleaning decay).
- **3D Apparatus:** Bunsen burner with adjustable air collar (safety luminous flame $\to$ roaring non-luminous blue flame), nichrome inoculating loops, 6 chemical sample dishes ($LiCl$, $NaCl$, $KCl$, $CaCl_2$, $SrCl_2$, $CuSO_4$), concentrated $HCl$ cleaning beaker.
- **HUD & Tools:** Live spectroscope diffraction overlay showing discrete emission spectra, atomic wavelength readouts, flame temperature indicators, and experiment observation log modal.
- **Tests:** `tests/unit/flameTest.test.ts` (14 tests).

#### Lab 103: Electrochemistry & Galvanic Cells (`/chemistry/electrochemistry`)
- **Scientific Engine:** `ElectrochemEngine.ts` (Galvanic cell thermodynamics, Nernst equation $E_{cell} = E^\circ_{cell} - \frac{RT}{nF}\ln Q$, standard reduction potentials, reaction quotient $Q$, electron transport animation).
- **3D Apparatus:** Dual half-cell beakers ($Zn$, $Cu$, $Ag$, $Fe$ electrodes in $1.0\text{ M}$ electrolyte solutions), selectable salt bridges (porous porcelain, agar-$KNO_3$), high-impedance digital multimeter with switchable DC voltage / current probes, crocodile clip wiring.
- **HUD & Tools:** Cell potential readout, half-cell reaction balanced equations, Gibbs free energy ($\Delta G = -nFE$), and electrochemistry trial report modal.
- **Tests:** `tests/unit/electrochem.test.ts` (17 tests).

#### Lab 104: Universal Chemical Reaction & Synthesis Laboratory (`/chemistry/reaction-lab`)
- **Scientific Engine:** `ReactionEvaluator.ts` (Unconstrained stoichiometry, dynamic chemical equilibrium, limiting reagent kinetics, enthalpy $\Delta H$ and temperature shifts, logarithmic $\text{pH}$ calculation, selective double replacement precipitation, gas evolution / effervescence dynamics, and universal binary periodic element combination predictions based on electronegativity $\Delta EN$).
- **Dispensary & Matrix:** Complete 118-element periodic matrix (Hydrogen $Z=1$ to Oganesson $Z=118$) + bench reagents catalog (strong/weak acids, bases, reactive salts, indicators, organic solvents) with unconstrained mass ($g$), volume ($mL$), concentration ($M$), and molar ($mol$) dosing.
- **3D Apparatus:** $500\text{ mL}$ borosilicate volumetric reaction beaker with procedural dynamic liquid levels and color shifts, precipitate sediment layer, magnetic hotplate stirrer with adjustable RPM, 3-mode Bunsen burner (safety, heating, roaring flames) with thermal convective transfer, wash bottle for pure $H_2O$ dilution, digital scale tare readout, and dual submersed $\text{pH}$ & temperature probes.
- **HUD & Tools:** Full interactive periodic table dispensary modal, category filter tabs, analytical telemetry header, guided discovery experiment demos (Golden Rain $PbI_2$, Sodium explosion, Neutralization, $H_2$ gas effervescence, $AgCl$ precipitation, $MgO$ synthesis, Elephant Toothpaste), digital research notebook with persistent reaction history.
- **Tests:** `tests/unit/reactionLab.test.ts` (16 tests).

---

### Physics Wing (`/physics`)

#### Lab 201: Projectile Motion & Ballistics (`/physics/projectile-motion`)
- **Scientific Engine:** `ProjectileEngine.ts` (Kinematics with gravitational acceleration $g \in \{9.81, 1.62, 3.71, 24.79\}\text{ m/s}^2$, aerodynamic quadratic drag, launch angle $\theta \in [0^\circ, 90^\circ]$, azimuth $\phi \in [0^\circ, 360^\circ]$, muzzle velocity $v_0 \in [5, 40]\text{ m/s}$).
- **3D Apparatus:** Pneumatic ballistics cannon with elevation/azimuth rotary pitch mounts, target bullseye with distance detection, live parabolic trajectory arc with apex and impact markers.
- **HUD & Tools:** Live telemetry HUD ($t_{flight}, y_{max}, x_{range}, v_{impact}$), target scoring, velocity vector visualizer, and physics trial report modal.
- **Tests:** `tests/unit/projectile.test.ts` (14 tests).

#### Lab 202: Laser Optics & Refraction (`/physics/optics`)
- **Scientific Engine:** `OpticsEngine.ts` (Snell's Law $n_1 \sin\theta_1 = n_2 \sin\theta_2$, Fresnel reflectance coefficients, Total Internal Reflection (TIR) with critical angle $\theta_c = \arcsin(n_2/n_1)$, chromatic dispersion, Cauchy equation).
- **3D Apparatus:** Collimated multi-wavelength laser emitter (Red $650\text{nm}$, Green $532\text{nm}$, Violet $405\text{nm}$), rotary optical breadboard stage with $360^\circ$ angle dial, interchangeable optical media (Crown glass $n=1.52$, Flint glass $n=1.66$, Acrylic $n=1.49$, Diamond $n=2.42$, Water $n=1.33$).
- **HUD & Tools:** Angle of incidence/refraction readouts, normal line guides, critical angle indicator, beam intensity monitors, and optics bench report modal.
- **Tests:** `tests/unit/optics.test.ts` (16 tests).

#### Lab 203: Electromagnetic Induction & Faraday's Law (`/physics/electromagnetism`)
- **Scientific Engine:** `ElectromagnetismEngine.ts` (Magnetic dipole field $B(z) = \frac{\mu_0 M R^2}{2(z^2+R^2)^{3/2}}$, Faraday's Law of Induction $\mathcal{E} = -N \frac{d\Phi_B}{dt}$, Lenz's Law current direction, induced current $I = \mathcal{E}/R_{total}$).
- **3D Apparatus:** Cylindrical induction coil with selectable winding counts (100, 250, 500 turns), sliding Neodymium bar magnet with axial position slider, center-zero ballistic galvanometer with dynamic needle deflection, bi-directional LED load indicator.
- **HUD & Tools:** Real-time magnetic flux $\Phi_B(t)$ and induced EMF $\mathcal{E}(t)$ oscilloscopes, magnetic polarity flipper, motion speed controls, and electromagnetism lab report modal.
- **Tests:** `tests/unit/electromagnetism.test.ts` (13 tests).

---

### Biology Wing (`/biology`)

#### Lab 301: Cellular Microscopy & Cytology (`/biology/microscopy`)
- **Scientific Engine:** `MicroscopyEngine.ts` (Abbe diffraction resolution limit $\delta = \frac{0.61\lambda}{NA}$, Rayleigh depth of field, real-time focal blur $\Delta z$, immersion oil refractive index matching $n=1.515$ eliminating spherical aberration, procedural specimen cytology rendering).
- **3D Apparatus:** Binocular research microscope with quadruple revolving nosepiece (4x scanning, 10x low-power, 40x high-power, 100x oil immersion with ISO color rings), Abbe condenser & iris diaphragm, coaxial coarse and fine focus knobs, slide tray with specimen carousel, reagent dropper.
- **Specimens & Stains:**
  - *Allium cepa* (Onion bulb epidermis) + Lugol's Iodine stain.
  - Human cheek squamous epithelial cells + Methylene Blue stain.
  - *Elodea canadensis* aquatic plant leaf with chloroplast cyclosis.
  - Human peripheral blood smear + Wright-Giemsa stain (erythrocytes, neutrophils, lymphocytes).
- **HUD & Tools:** Interactive circular eyepiece viewfinder modal with calibrated micrometer scale bar, field of view diameter, lighting brightness controls, and cytology diagnosis report modal.
- **Tests:** `tests/unit/microscopy.test.ts` (13 tests), `tests/unit/biologyLobby.test.ts` (5 tests).

---

## Upcoming Phases

### Phase 7: Advanced Biology Laboratories
- **Lab 302: Agarose Gel Electrophoresis (`/biology/gel-electrophoresis`):**
  - Submerged horizontal electrophoresis cell with platinum wire electrodes.
  - Variable DC power supply ($50\text{--}150\text{ V}$).
  - Agarose gel casting tray with sample comb wells (0.8%, 1.2%, 2.0% concentrations).
  - DNA ladder and restriction digest samples with logarithmic mobility migration: $\log_{10}(bp) \propto -d$.
  - Darkroom UV transilluminator with fluorescent DNA band imaging.
- **Lab 303: Enzyme Kinetics & Spectrophotometry (`/biology/enzyme-kinetics`):**
  - Split-beam UV-Vis spectrophotometer with digital absorbance readout ($A = \epsilon b c$).
  - Substrate-enzyme incubation reactions (catalase / amylase).
  - Real-time Michaelis-Menten kinetics ($v = \frac{V_{max}[S]}{K_m + [S]}$) and Lineweaver-Burk double reciprocal plots.
  - Temperature and $\text{pH}$ denaturation profiles.

### Phase 8: Cross-Platform Persistence & Production Polish
- Unified SSO authentication sharing `.openlabs.org.in` session cookies.
- Automatic lab checkpoint saving and XP awards via `/api/xp/complete`.
- Automated WebGL asset LODs and Draco/Meshopt compression for mobile and low-bandwidth clients.
- Automated end-to-end integration tests using Playwright.
