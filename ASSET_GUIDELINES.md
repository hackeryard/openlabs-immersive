# 3D Asset Guidelines & Pipeline

## Target Specifications

- **Format:** Binary glTF (`.glb`)
- **Scale:** 1 unit = 1 meter (SI standard)
- **Coordinate System:** Y-Up, Right-Handed (Three.js standard)
- **Origin Points:**
  - Glassware / Apparatus: Base center (so objects sit cleanly on flat workbench surfaces)
  - Clamps / Attachments: Pivot mounting point
- **Polycount Budgets:**
  - Standard laboratory room shell: < 15,000 polygons
  - Workbenches & large furniture: < 5,000 polygons each
  - Glassware (flasks, beakers, burettes): < 2,500 polygons each
  - Total active scene budget: < 150,000 polygons

## Materials & Textures
- **Workflows:** PBR Metallic-Roughness
- **Texture Resolutions:** Max 1024x1024 for small props, 2048x2048 for room surfaces
- **Glass Shaders:** Use transmission materials with roughness ~0.05 - 0.1 rather than complex custom refraction shaders on low-end devices
- **Compression:** Compress release `.glb` files using Draco or Meshopt (`gltf-transform optimize`)

