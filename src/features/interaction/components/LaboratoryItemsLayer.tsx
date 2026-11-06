"use client";

import React, { useState, useEffect, useCallback } from "react";
import { InteractionRegistry } from "../services/InteractionRegistry";
import { InteractiveItemMesh } from "./InteractiveItemMesh";
import { useInteractionStore } from "../store/useInteractionStore";
import { useInventoryStore } from "@/features/inventory/store/useInventoryStore";

export function LaboratoryItemsLayer() {
  const heldItem = useInteractionStore((s) => s.heldItem);
  const mountedApparatus = useInventoryStore((s) => s.mountedApparatus);
  const registry = InteractionRegistry.getInstance();

  const getVisibleItems = useCallback(() => {
    return registry
      .getAll()
      .filter((o) => o.isPickable || o.metadata?.modelType === "burette-stand");
  }, [registry]);

  const [items, setItems] = useState(getVisibleItems);

  // Sync state whenever an item is picked up, placed down, or mounted/unmounted
  useEffect(() => {
    setItems([...getVisibleItems()]);
  }, [heldItem, mountedApparatus, getVisibleItems]);

  return (
    <group name="laboratory-items-layer">
      {items.map((item) => (
        <InteractiveItemMesh key={item.id} object={item} />
      ))}
    </group>
  );
}
