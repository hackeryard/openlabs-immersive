# 3D Asset Guidelines & Technical Pipeline

This document defines the 3D asset standards, polygon budgets, material pipelines, and lighting rules for **OpenLabs Immersive**.

---

## Target Specifications

- **Format:** Binary glTF (`.glb`) or procedural Three.js buffer geometries.
- **Scale:** 1 unit = 1 meter (SI standard).
- **Coordinate System:** Y-Up, Right-Handed (Three.js / WebGL standard).
- **Origin Points (Pivots):**
  - **Glassware & Apparatus:** Centered at the base (Y=0) so objects sit flush on workbench surfaces.
  - **Rotary Mounts & Dials:** Centered along rotation axis for realistic pivoting.
  - **Sliding Controls:** Centered at zero-displacement origin.
- **Polycount Budgets:**
  - Standard laboratory room shell: $< 15,000$ triangles.
  - Workbenches & large architectural elements: $< 5,000$ triangles each.
  - Precision glassware (burettes, flasks, beakers): $< 2,500$ triangles each.
  - Total active scene budget: $< 150,000$ triangles.

---

## Lighting & Illumination Standards

1. **Ambient Luminaire Invariant:**
   - Every scene must include `<ambientLight intensity={1.35} />` (or higher) to guarantee that all workbenches, instrument dials, scales, and signage are clearly visible.
   - **Dark, gloomy, or shadow-drenched rooms are strictly prohibited.**
2. **Directional & Area Luminaires:**
   - Supplement ambient lighting with high-CRI ceiling area lights (color: `#ffffff` or clean fluorescent `#f8fafc`) positioned directly above active workstations.
   - Use soft shadow maps (`bias: -0.0001`, resolution $1024\times 1024$) to prevent harsh occlusions.

---

## Materials & Textures

- **PBR Metallic-Roughness Workflow:**
  - Metallic: 0.0 for plastics, glass, and wood; 0.85–0.95 for stainless steel, chrome, and aluminum.
  - Roughness: 0.15–0.35 for brushed lab metal; 0.05–0.1 for polished optical surfaces.
- **Physical Glass & Liquid Shaders:**
  - Physical transmission materials with roughness $\sim 0.05\text{--}0.1$, transmission $\sim 0.95$, and IOR $\sim 1.5$ (glass) or $1.33$ (water).
  - Custom dynamic meniscus shaders calculating liquid volume percent and meniscus curve.
- **Texture Resolutions:**
  - Small props & apparatus: Max $1024\times 1024$.
  - Large walls, floors, and benches: $2048\times 2048$ with tiling UV coordinates.
- **Mesh Optimization & Compression:**
  - For external `.glb` models, run `gltf-transform optimize --draco` before staging into `public/models/`.

---

## Physics Colliders & Boundaries

- **Player Avatars:**
  - Always use `<CapsuleCollider args={[0.60, 0.35]} position={[0, 0.95, 0]}>` with eye camera set at `pos.y + 1.80` ($1.80\text{ m}$). This grounds the character baseline at $y=0$ (standing height $1.90\text{ m}$), ensures standing eye level looks downward at workbenches from $0.90\text{ m}$ above, and prevents walking under tables or feeling small.
- **Floors & Workbenches:**
  - All laboratory workbenches must have solid fixed colliders spanning from floor $y=0$ to the tabletop surface.
  - Use `<CuboidCollider>` for flat horizontal surfaces, preventing physical jitter.
- **Complex Room Shells:**
  - Use compound primitive cuboids or convex hull colliders. Avoid high-poly Trimesh colliders for dynamic rigidbodies.
