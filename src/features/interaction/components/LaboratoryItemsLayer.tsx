"use client";

import React, { useState, useEffect } from "react";
import { InteractionRegistry } from "../services/InteractionRegistry";
import { InteractiveItemMesh } from "./InteractiveItemMesh";
import { useInteractionStore } from "../store/useInteractionStore";

export function LaboratoryItemsLayer() {
  const heldItem = useInteractionStore((s) => s.heldItem);
  const registry = InteractionRegistry.getInstance();
  const [items, setItems] = useState(() => registry.getAll().filter((o) => o.isPickable));

  // Sync state whenever an item is picked up or placed down
  useEffect(() => {
    setItems([...registry.getAll().filter((o) => o.isPickable)]);
  }, [heldItem, registry]);

  return (
    <group name="laboratory-items-layer">
      {items.map((item) => (
        <InteractiveItemMesh key={item.id} object={item} />
      ))}
    </group>
  );
}
