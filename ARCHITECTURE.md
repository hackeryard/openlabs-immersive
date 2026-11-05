# OpenLabs Immersive Architecture Blueprint

## System Overview

OpenLabs Immersive provides a 3D first-person virtual laboratory in the browser, operating as an independent application within the OpenLabs ecosystem.

```mermaid
graph TD
    User["Student Browser"] --> NextApp["Next.js 14 App Router"]
    NextApp --> ClientLoader["Dynamic Client-Only Loader"]
    ClientLoader --> R3F["React Three Fiber Canvas"]
    
    subgraph "3D Runtime Foundation"
        R3F --> Rapier["Rapier Physics (WASM)"]
        R3F --> FPCamera["First-Person Camera Controller"]
        R3F --> Greybox["Laboratory Environment"]
    end

    subgraph "Interaction & State"
        R3F --> Raycaster["Interaction Raycaster"]
        Raycaster --> InteractionMgr["Interaction Manager"]
        InteractionMgr --> Zustand["Zustand State Stores"]
    end

    subgraph "Scientific Simulation Engine (Decoupled)"
        Zustand --> SimCore["Scientific Core Engine"]
        SimCore --> EqEngine["Equipment Engine"]
        SimCore --> ChemEngine["Chemical State Engine"]
        SimCore --> TransEngine["Liquid Transfer Engine"]
    end

    subgraph "External Ecosystem"
        NextApp -.-> OpenLabsAPI["OpenLabs API (Auth/XP)"]
        NextApp -.-> FastAPIEngine["FastAPI Chemistry Engine"]
    end
```

## Architectural Separation of Concerns

1. **Visual Rendering (`features/runtime`, Three.js / R3F):**
   - Purely responsible for displaying 3D models, meshes, materials, lighting, liquid shaders, and HUD visuals.
   - **Never calculates scientific truth.** Visual meshes subscribe to state changes from Zustand.

2. **Player & Interaction (`features/player`, `features/interaction`):**
   - Handles WASD movement, pointer lock mouse look, player capsule collision, and camera raycasting.
   - Dispatches interaction intents (e.g., `inspect`, `pickup`, `place`, `dispense`) to the interaction system.

3. **Scientific Simulation Core (`features/simulation`):**
   - Standalone, headless TypeScript modules.
   - Maintains exact moles, concentrations ($mol/L$), volumes ($mL$), pH, reaction equilibria, and mass conservation.
   - Can run in complete isolation from the 3D canvas (allowing 100% unit test coverage).

4. **Ecosystem Integration (`services/openlabs`):**
   - Communicates with `openlabs` for Single Sign-On (SSO via `.openlabs.org.in` session cookies) and persistence (`/api/xp/complete`).

