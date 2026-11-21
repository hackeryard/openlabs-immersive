"use client";

import React from "react";
import { PlayerHandsAndHeldItemView } from "@/features/player/components/PlayerHandsAndHeldItemView";

/**
 * HeldItemView with animated first-person laboratory hands and physical apparatus viewmodel.
 * Retained for backwards compatibility across existing player controllers.
 */
export function HeldItemView() {
  return <PlayerHandsAndHeldItemView />;
}
