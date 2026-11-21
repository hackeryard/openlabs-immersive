import { create } from "zustand";
import {
  VesselState,
  BunsenBurnerState,
  MagneticStirrerState,
  LabNotebookEntry,
  VesselSubstance,
  BunsenFlameType,
  ReactionEvaluation,
} from "../types";
import {
  PERIODIC_ELEMENTS,
  COMPOUND_REAGENTS,
  ELEMENT_BY_SYMBOL,
  REAGENT_BY_ID,
  REAGENT_BY_FORMULA,
  EXPERIMENT_PRESETS,
  ExperimentPreset,
} from "../data/chemistryDatabase";
import { INITIAL_PHYSICAL_LAB_ITEMS, PhysicalLabItem } from "../data/physicalLabItems";
import { ReactionEvaluator } from "../engines/ReactionEvaluator";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { HeldItem } from "@/features/interaction/types";

interface ReactionLabStoreState {
  // Vessel & Physical Apparatus
  vessel: VesselState;
  burner: BunsenBurnerState;
  stirrer: MagneticStirrerState;
  notebook: LabNotebookEntry[];

  // Physical World Lab Items
  physicalItems: PhysicalLabItem[];
  pickupPhysicalItem: (id: string) => void;
  placePhysicalItem: (id: string, position?: [number, number, number]) => void;
  pourHeldReagentIntoBeaker: () => void;
  materializeElementJar: (symbol: string) => void;

  // Interactive UI Modals
  isDispensaryOpen: boolean;
  isNotebookOpen: boolean;
  isPresetModalOpen: boolean;

  // Chemical Dispensary Selection State
  dispensaryTab: "periodic" | "reagents" | "presets";
  selectedElementSymbol: string | null;
  selectedReagentId: string | null;
  dispenseAmount: number;
  dispenseUnit: "g" | "mL" | "L" | "mol";
  dispenseConcentration: number;

  // Actions
  openDispensary: (tab?: "periodic" | "reagents" | "presets") => void;
  closeDispensary: () => void;
  openNotebook: () => void;
  closeNotebook: () => void;
  openPresetModal: () => void;
  closePresetModal: () => void;

  setDispensaryTab: (tab: "periodic" | "reagents" | "presets") => void;
  selectElement: (symbol: string) => void;
  selectReagent: (reagentId: string) => void;
  setDispenseAmount: (amount: number) => void;
  setDispenseUnit: (unit: "g" | "mL" | "L" | "mol") => void;
  setDispenseConcentration: (conc: number) => void;

  // Lab Actions
  dispenseSelected: () => void;
  pourWater: (volumeMl?: number) => void;
  emptyVessel: () => void;

  toggleBurnerGas: () => void;
  strikeIgnition: () => void;
  setFlameType: (type: BunsenFlameType) => void;

  toggleStirrer: () => void;
  setStirrerRpm: (rpm: number) => void;

  loadPreset: (presetId: string) => void;
  tickSimulation: (dt: number) => void;
}

const TARE_BEAKER_MASS = 120.0; // 500 mL glass beaker empty mass

const initialVesselState: VesselState = {
  capacityMl: 500,
  totalVolumeMl: 0,
  totalMassGrams: TARE_BEAKER_MASS,
  temperatureC: 25.0,
  pH: 7.0,
  liquidColor: "#f0f9ff",
  substances: [],
  activeReaction: null,
  precipitate: null,
  effervescence: 0,
  smokeIntensity: 0,
  flameIntensity: 0,
};

const initialBurnerState: BunsenBurnerState = {
  isGasOn: false,
  isLit: false,
  flameType: "off",
  temperatureC: 25.0,
};

const initialStirrerState: MagneticStirrerState = {
  isOn: false,
  rpm: 0,
};

export const useReactionLabStore = create<ReactionLabStoreState>((set, get) => ({
  vessel: { ...initialVesselState },
  burner: { ...initialBurnerState },
  stirrer: { ...initialStirrerState },
  notebook: [],

  // Physical Lab Items on Shelves and Benches
  physicalItems: [...INITIAL_PHYSICAL_LAB_ITEMS],

  pickupPhysicalItem: (id: string) => {
    const item = get().physicalItems.find((p) => p.id === id);
    if (!item || item.isPickedUp) return;

    // Mark as picked up in physical world
    const updated = get().physicalItems.map((p) =>
      p.id === id ? { ...p, isPickedUp: true } : p
    );
    set({ physicalItems: updated });

    // Put into player's hands viewmodel
    const held: HeldItem = {
      id: item.id,
      name: item.name,
      type:
        item.category === "element" ||
        item.category === "acid" ||
        item.category === "base" ||
        item.category === "salt" ||
        item.category === "solvent"
          ? "chemical"
          : item.category === "glassware"
          ? "glassware"
          : "equipment",
      category: item.category,
      modelType: item.modelType,
      color: item.color,
      liquidColor: item.liquidColor,
      formula: item.formula,
      amount: item.amount,
      unit: item.unit,
      concentration: item.concentration,
      isSolute: item.category === "element" || item.category === "salt",
    };
    useInteractionStore.getState().setHeldItem(held);
    useInteractionStore.getState().setNotification(
      `Picked up ${item.name}. Carry to reaction beaker to pour [Left Click / P] or place down [G].`
    );
  },

  placePhysicalItem: (id: string, surfacePosition?: [number, number, number]) => {
    const item = get().physicalItems.find((p) => p.id === id);
    if (!item) return;

    const newPos: [number, number, number] = surfacePosition || item.defaultPosition;
    const updated = get().physicalItems.map((p) =>
      p.id === id ? { ...p, isPickedUp: false, currentPosition: newPos } : p
    );
    set({ physicalItems: updated });

    useInteractionStore.getState().setHeldItem(null);
    useInteractionStore.getState().setNotification(`Placed ${item.name} onto surface.`);
  },

  pourHeldReagentIntoBeaker: () => {
    const held = useInteractionStore.getState().heldItem;
    if (!held) return;

    const formula = held.formula;
    if (!formula) {
      useInteractionStore.getState().setNotification("Cannot pour this equipment into the beaker.");
      return;
    }

    // Trigger animated pouring gesture (hands tilt, liquid stream flows)
    useInteractionStore.getState().setIsPouring(true);

    const { vessel, burner } = get();
    const isWater = formula === "H2O";
    const el = ELEMENT_BY_SYMBOL.get(formula);
    const rg = REAGENT_BY_FORMULA.get(formula) || REAGENT_BY_ID.get(held.id);

    let state: "solid" | "liquid" | "gas" | "aqueous" = "solid";
    let molarMass = 50.0;
    let hexColor = held.color || "#cbd5e1";
    let name = held.name;

    if (isWater) {
      state = "liquid";
      molarMass = 18.015;
      hexColor = "#f0f9ff";
      name = "Deionized Water";
    } else if (el) {
      state = el.standardState as any;
      molarMass = el.atomicMass;
      hexColor = el.hexColor;
      name = el.name;
    } else if (rg) {
      state = rg.standardState;
      molarMass = rg.molarMass;
      hexColor = rg.hexColor;
      name = rg.name;
    }

    let addedVolume = 0;
    let addedMass = 0;
    let moles = 0;
    let dispenseAmt = 25.0;
    let dispenseUnit: "g" | "mL" = "mL";

    if (state === "aqueous" || state === "liquid") {
      dispenseAmt = isWater ? 50.0 : 25.0;
      dispenseUnit = "mL";
      addedVolume = dispenseAmt;
      const conc = held.concentration || (rg as any)?.concentration || 1.0;
      moles = state === "aqueous" ? (addedVolume / 1000) * conc : addedVolume / molarMass;
      addedMass = addedVolume * 1.04;
    } else {
      dispenseAmt = 3.0; // 3.0 grams of solid element/compound
      dispenseUnit = "g";
      addedMass = dispenseAmt;
      moles = addedMass / molarMass;
      addedVolume = 0;
    }

    const newSubstance: VesselSubstance = {
      id: `sub-pour-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      formula,
      name,
      amount: dispenseAmt,
      unit: dispenseUnit,
      concentration: state === "aqueous" ? (held.concentration || 1.0) : undefined,
      moles,
      state,
      hexColor,
    };

    const updatedSubstances = [...vessel.substances, newSubstance];
    const newTotalVolume = Math.min(500, vessel.totalVolumeMl + addedVolume);
    const newTotalMass = Number((vessel.totalMassGrams + addedMass).toFixed(2));

    const evaluation = ReactionEvaluator.evaluate(
      updatedSubstances,
      vessel.temperatureC,
      burner.isLit
    );

    const newPH = ReactionEvaluator.computePH(updatedSubstances, newTotalVolume);
    const newColor = evaluation.occurred
      ? evaluation.finalColor
      : ReactionEvaluator.computeSolutionColor(updatedSubstances);

    let updatedNotebook = get().notebook;
    if (evaluation.occurred) {
      const entry: LabNotebookEntry = {
        id: `entry-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        title: evaluation.name,
        reactantsUsed: updatedSubstances.map((s) => ({
          name: s.name,
          formula: s.formula,
          amount: `${s.amount} ${s.unit}`,
        })),
        equation: evaluation.equation,
        reactionType: evaluation.reactionType,
        observations: evaluation.description,
        temperaturePeak: Number((vessel.temperatureC + evaluation.tempChangeC).toFixed(1)),
        finalPH: newPH,
        precipitateObserved: evaluation.precipitate
          ? `${evaluation.precipitate.name} (${evaluation.precipitate.colorName})`
          : null,
        gasObserved: evaluation.gasEvolved
          ? `${evaluation.gasEvolved.name} (${evaluation.gasEvolved.volumeLiters.toFixed(2)} L)`
          : null,
      };
      updatedNotebook = [entry, ...updatedNotebook];
    }

    set({
      vessel: {
        ...vessel,
        substances: updatedSubstances,
        totalVolumeMl: newTotalVolume,
        totalMassGrams: newTotalMass,
        temperatureC: Number((vessel.temperatureC + evaluation.tempChangeC).toFixed(1)),
        pH: newPH,
        liquidColor: newColor,
        activeReaction: evaluation.occurred ? evaluation : null,
        precipitate: evaluation.precipitate || vessel.precipitate,
        effervescence: evaluation.gasEvolved ? evaluation.gasEvolved.bubblesRate : vessel.effervescence,
        smokeIntensity: Math.max(vessel.smokeIntensity, evaluation.smokeIntensity),
        flameIntensity: Math.max(vessel.flameIntensity, evaluation.flameIntensity),
      },
      notebook: updatedNotebook,
    });

    useInteractionStore.getState().setNotification(
      evaluation.occurred
        ? `Poured ${dispenseAmt} ${dispenseUnit} of ${name} — ${evaluation.name} triggered!`
        : `Poured ${dispenseAmt} ${dispenseUnit} of ${name} into reaction beaker.`
    );

    // End pouring animation after 1200ms
    setTimeout(() => {
      useInteractionStore.getState().setIsPouring(false);
    }, 1200);
  },

  materializeElementJar: (symbol: string) => {
    const el = ELEMENT_BY_SYMBOL.get(symbol);
    if (!el) return;

    const jarId = `elem-${el.symbol.toLowerCase()}`;
    const existing = get().physicalItems.find((p) => p.id === jarId);

    if (existing) {
      if (existing.isPickedUp) {
        useInteractionStore.getState().setNotification(`${el.name} jar is already in your hands!`);
        return;
      }
      const updated = get().physicalItems.map((p) =>
        p.id === jarId
          ? { ...p, currentPosition: [0.8, 0.955, -0.6] as [number, number, number], isPickedUp: false }
          : p
      );
      set({ physicalItems: updated });
    } else {
      const newJar: PhysicalLabItem = {
        id: jarId,
        name: `${el.name} (${el.symbol}) Specimen Jar`,
        formula: el.symbol,
        category: "element",
        modelType: "element-jar",
        color: el.hexColor,
        amount: 10,
        unit: "g",
        defaultPosition: [0.8, 0.955, -0.6],
        currentPosition: [0.8, 0.955, -0.6],
        isPickedUp: false,
        description: `${el.name} (${el.symbol}) solid element specimen synthesized for reaction.`,
      };
      set({ physicalItems: [newJar, ...get().physicalItems] });
    }

    useInteractionStore.getState().setNotification(
      `Synthesized ${el.name} (${el.symbol}) jar onto workbench! Press [E] to pick up.`
    );
  },

  isDispensaryOpen: false,
  isNotebookOpen: false,
  isPresetModalOpen: false,

  dispensaryTab: "periodic",
  selectedElementSymbol: "Na",
  selectedReagentId: "acid-hcl",
  dispenseAmount: 10.0,
  dispenseUnit: "mL",
  dispenseConcentration: 1.0,

  openDispensary: (tab) => set((s) => ({ isDispensaryOpen: true, ...(tab ? { dispensaryTab: tab } : {}) })),
  closeDispensary: () => set({ isDispensaryOpen: false }),
  openNotebook: () => set({ isNotebookOpen: true }),
  closeNotebook: () => set({ isNotebookOpen: false }),
  openPresetModal: () => set({ isPresetModalOpen: true }),
  closePresetModal: () => set({ isPresetModalOpen: false }),

  setDispensaryTab: (tab) => set({ dispensaryTab: tab }),
  selectElement: (symbol) => set({ selectedElementSymbol: symbol }),
  selectReagent: (id) => set({ selectedReagentId: id }),
  setDispenseAmount: (amount) => set({ dispenseAmount: Math.max(0.1, amount) }),
  setDispenseUnit: (unit) => set({ dispenseUnit: unit }),
  setDispenseConcentration: (conc) => set({ dispenseConcentration: Math.max(0.1, conc) }),

  dispenseSelected: () => {
    const {
      dispensaryTab,
      selectedElementSymbol,
      selectedReagentId,
      dispenseAmount,
      dispenseUnit,
      dispenseConcentration,
      vessel,
      burner,
    } = get();

    let formula = "";
    let name = "";
    let state: any = "solid";
    let molarMass = 1.0;
    let hexColor = "#cbd5e1";

    if (dispensaryTab === "periodic" && selectedElementSymbol) {
      const el = ELEMENT_BY_SYMBOL.get(selectedElementSymbol);
      if (!el) return;
      formula = el.symbol;
      name = el.name;
      state = el.standardState;
      molarMass = el.atomicMass;
      hexColor = el.hexColor;
    } else if (dispensaryTab === "reagents" && selectedReagentId) {
      const r = REAGENT_BY_ID.get(selectedReagentId);
      if (!r) return;
      formula = r.formula;
      name = r.name;
      state = r.standardState;
      molarMass = r.molarMass;
      hexColor = r.hexColor;
    }

    if (!formula) return;

    // Calculate moles
    let moles = 0;
    let massToAdd = 0;
    let volumeToAdd = 0;

    if (dispenseUnit === "g") {
      massToAdd = dispenseAmount;
      moles = massToAdd / molarMass;
      if (state === "liquid") volumeToAdd = massToAdd; // approx density 1
    } else if (dispenseUnit === "mL") {
      volumeToAdd = dispenseAmount;
      if (state === "aqueous" && dispenseConcentration) {
        moles = (volumeToAdd / 1000) * dispenseConcentration;
        massToAdd = volumeToAdd * 1.05; // solution mass
      } else {
        massToAdd = volumeToAdd * 1.0;
        moles = massToAdd / molarMass;
      }
    } else if (dispenseUnit === "mol") {
      moles = dispenseAmount;
      massToAdd = moles * molarMass;
      if (state === "liquid") volumeToAdd = massToAdd;
    }

    const newSubstance: VesselSubstance = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      formula,
      name,
      amount: dispenseAmount,
      unit: dispenseUnit,
      concentration: state === "aqueous" ? dispenseConcentration : undefined,
      moles,
      state,
      hexColor,
    };

    const updatedSubstances = [...vessel.substances, newSubstance];
    const newTotalVolume = Math.min(500, vessel.totalVolumeMl + volumeToAdd);
    const newTotalMass = Number((vessel.totalMassGrams + massToAdd).toFixed(2));

    // Run Chemical Reaction Evaluation
    const evaluation = ReactionEvaluator.evaluate(
      updatedSubstances,
      vessel.temperatureC,
      burner.isLit
    );

    const newPH = ReactionEvaluator.computePH(updatedSubstances, newTotalVolume);
    const newColor = evaluation.occurred
      ? evaluation.finalColor
      : ReactionEvaluator.computeSolutionColor(updatedSubstances);

    // If reaction occurred, log into notebook!
    let updatedNotebook = get().notebook;
    if (evaluation.occurred) {
      const entry: LabNotebookEntry = {
        id: `entry-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        title: evaluation.name,
        reactantsUsed: updatedSubstances.map((s) => ({
          name: s.name,
          formula: s.formula,
          amount: `${s.amount} ${s.unit}`,
        })),
        equation: evaluation.equation,
        reactionType: evaluation.reactionType,
        observations: evaluation.description,
        temperaturePeak: Number((vessel.temperatureC + evaluation.tempChangeC).toFixed(1)),
        finalPH: newPH,
        precipitateObserved: evaluation.precipitate
          ? `${evaluation.precipitate.name} (${evaluation.precipitate.colorName})`
          : null,
        gasObserved: evaluation.gasEvolved
          ? `${evaluation.gasEvolved.name} (${evaluation.gasEvolved.volumeLiters.toFixed(2)} L)`
          : null,
      };
      updatedNotebook = [entry, ...updatedNotebook];
    }

    set({
      vessel: {
        ...vessel,
        substances: updatedSubstances,
        totalVolumeMl: newTotalVolume,
        totalMassGrams: newTotalMass,
        temperatureC: Number((vessel.temperatureC + evaluation.tempChangeC).toFixed(1)),
        pH: newPH,
        liquidColor: newColor,
        activeReaction: evaluation.occurred ? evaluation : null,
        precipitate: evaluation.precipitate || vessel.precipitate,
        effervescence: evaluation.gasEvolved ? evaluation.gasEvolved.bubblesRate : 0,
        smokeIntensity: evaluation.smokeIntensity,
        flameIntensity: evaluation.flameIntensity,
      },
      notebook: updatedNotebook,
      isDispensaryOpen: false,
    });
  },

  pourWater: (volumeMl = 50) => {
    const { vessel, burner } = get();
    const waterSubstance: VesselSubstance = {
      id: `water-${Date.now()}`,
      formula: "H2O",
      name: "Deionized Water",
      amount: volumeMl,
      unit: "mL",
      moles: volumeMl / 18.015,
      state: "liquid",
      hexColor: "#f0f9ff",
    };

    const updatedSubstances = [...vessel.substances, waterSubstance];
    const newTotalVolume = Math.min(500, vessel.totalVolumeMl + volumeMl);
    const newTotalMass = Number((vessel.totalMassGrams + volumeMl).toFixed(2));

    const evaluation = ReactionEvaluator.evaluate(
      updatedSubstances,
      vessel.temperatureC,
      burner.isLit
    );

    const newPH = ReactionEvaluator.computePH(updatedSubstances, newTotalVolume);
    const newColor = ReactionEvaluator.computeSolutionColor(updatedSubstances);

    set({
      vessel: {
        ...vessel,
        substances: updatedSubstances,
        totalVolumeMl: newTotalVolume,
        totalMassGrams: newTotalMass,
        pH: newPH,
        liquidColor: newColor,
        activeReaction: evaluation.occurred ? evaluation : null,
      },
    });
  },

  emptyVessel: () => {
    set({
      vessel: { ...initialVesselState },
    });
  },

  toggleBurnerGas: () => {
    const { burner } = get();
    const nextGas = !burner.isGasOn;
    set({
      burner: {
        ...burner,
        isGasOn: nextGas,
        isLit: nextGas ? burner.isLit : false,
        flameType: nextGas && burner.isLit ? burner.flameType : "off",
        temperatureC: nextGas && burner.isLit ? burner.temperatureC : 25.0,
      },
    });
  },

  strikeIgnition: () => {
    const { burner } = get();
    if (!burner.isGasOn) return;
    set({
      burner: {
        ...burner,
        isLit: true,
        flameType: "heating",
        temperatureC: 650.0,
      },
    });
  },

  setFlameType: (type) => {
    const { burner } = get();
    if (!burner.isGasOn || !burner.isLit) return;
    let temp = 25.0;
    if (type === "safety") temp = 350.0;
    if (type === "heating") temp = 650.0;
    if (type === "roaring") temp = 1100.0;

    set({
      burner: {
        ...burner,
        flameType: type,
        isLit: type !== "off",
        temperatureC: temp,
      },
    });
  },

  toggleStirrer: () => {
    const { stirrer } = get();
    const nextOn = !stirrer.isOn;
    set({
      stirrer: {
        isOn: nextOn,
        rpm: nextOn ? 450 : 0,
      },
    });
  },

  setStirrerRpm: (rpm) => {
    set((s) => ({
      stirrer: {
        isOn: rpm > 0,
        rpm: Math.max(0, Math.min(1200, rpm)),
      },
    }));
  },

  loadPreset: (presetId) => {
    const preset = EXPERIMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    // Start with clean vessel
    get().emptyVessel();

    // Add each reagent
    const createdSubstances: VesselSubstance[] = [];
    let addedVolume = 0;
    let addedMass = 0;

    preset.reagents.forEach((r) => {
      const meta = REAGENT_BY_FORMULA.get(r.formula) || ELEMENT_BY_SYMBOL.get(r.formula);
      const molarMass = (meta as any)?.molarMass || (meta as any)?.atomicMass || 50;
      const state = (meta as any)?.standardState || "solid";
      const hexColor = (meta as any)?.hexColor || "#cbd5e1";

      let moles = 0;
      if (r.unit === "mL") {
        addedVolume += r.amount;
        addedMass += r.amount * 1.05;
        moles = r.concentration
          ? (r.amount / 1000) * r.concentration
          : r.amount / molarMass;
      } else {
        addedMass += r.amount;
        moles = r.amount / molarMass;
      }

      createdSubstances.push({
        id: `preset-sub-${Date.now()}-${Math.random().toString(36).substr(2, 3)}`,
        formula: r.formula,
        name: (meta as any)?.name || r.formula,
        amount: r.amount,
        unit: r.unit,
        concentration: r.concentration,
        moles,
        state,
        hexColor,
      });
    });

    if (preset.heatRequired) {
      get().toggleBurnerGas();
      get().strikeIgnition();
      get().setFlameType("roaring");
    }

    const evaluation = ReactionEvaluator.evaluate(
      createdSubstances,
      preset.heatRequired ? 400 : 25,
      Boolean(preset.heatRequired)
    );

    const newPH = ReactionEvaluator.computePH(createdSubstances, addedVolume);
    const newColor = evaluation.occurred
      ? evaluation.finalColor
      : ReactionEvaluator.computeSolutionColor(createdSubstances);

    const entry: LabNotebookEntry = {
      id: `entry-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      title: preset.title,
      reactantsUsed: createdSubstances.map((s) => ({
        name: s.name,
        formula: s.formula,
        amount: `${s.amount} ${s.unit}`,
      })),
      equation: evaluation.equation || preset.expectedEquation,
      reactionType: preset.category,
      observations: evaluation.description,
      temperaturePeak: Number((25.0 + evaluation.tempChangeC).toFixed(1)),
      finalPH: newPH,
      precipitateObserved: evaluation.precipitate
        ? `${evaluation.precipitate.name} (${evaluation.precipitate.colorName})`
        : null,
      gasObserved: evaluation.gasEvolved
        ? `${evaluation.gasEvolved.name} (${evaluation.gasEvolved.volumeLiters.toFixed(2)} L)`
        : null,
    };

    set({
      vessel: {
        capacityMl: 500,
        totalVolumeMl: Math.min(500, addedVolume),
        totalMassGrams: Number((TARE_BEAKER_MASS + addedMass).toFixed(2)),
        temperatureC: Number((25.0 + evaluation.tempChangeC).toFixed(1)),
        pH: newPH,
        liquidColor: newColor,
        substances: createdSubstances,
        activeReaction: evaluation.occurred ? evaluation : null,
        precipitate: evaluation.precipitate,
        effervescence: evaluation.gasEvolved ? evaluation.gasEvolved.bubblesRate : 0,
        smokeIntensity: evaluation.smokeIntensity,
        flameIntensity: evaluation.flameIntensity,
      },
      notebook: [entry, ...get().notebook],
      isPresetModalOpen: false,
    });
  },

  tickSimulation: (dt) => {
    const { vessel, burner } = get();

    let newTemp = vessel.temperatureC;
    let newEffervescence = vessel.effervescence;
    let newSmoke = vessel.smokeIntensity;
    let newFlame = vessel.flameIntensity;

    // Thermal Heat Transfer from Burner
    if (burner.isLit && burner.temperatureC > newTemp) {
      const heatRate = burner.flameType === "roaring" ? 45.0 : 25.0; // deg C per sec
      newTemp = Math.min(burner.temperatureC * 0.45, newTemp + heatRate * dt);
      if (newTemp > 98 && vessel.totalVolumeMl > 0) {
        newSmoke = Math.min(0.85, newSmoke + 0.3 * dt); // boiling steam
      }
    } else if (!burner.isLit && newTemp > 25.0) {
      // Natural Newton cooling
      newTemp = Math.max(25.0, newTemp - 1.5 * dt);
    }

    // Effervescence decay as gas finishes evolving
    if (newEffervescence > 0.05) {
      newEffervescence = Math.max(0, newEffervescence - 0.08 * dt);
    }

    // Smoke & Flame visual dissipation
    if (newSmoke > 0) {
      newSmoke = Math.max(0, newSmoke - 0.15 * dt);
    }
    if (newFlame > 0) {
      newFlame = Math.max(0, newFlame - 0.25 * dt);
    }

    set({
      vessel: {
        ...vessel,
        temperatureC: Number(newTemp.toFixed(1)),
        effervescence: Number(newEffervescence.toFixed(3)),
        smokeIntensity: Number(newSmoke.toFixed(3)),
        flameIntensity: Number(newFlame.toFixed(3)),
      },
    });
  },
}));

