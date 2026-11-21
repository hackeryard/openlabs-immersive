import { describe, it, expect, beforeEach } from "vitest";
import {
  PERIODIC_ELEMENTS,
  COMPOUND_REAGENTS,
  ELEMENT_BY_SYMBOL,
  REAGENT_BY_ID,
  REAGENT_BY_FORMULA,
  EXPERIMENT_PRESETS,
} from "@/features/reaction-lab/data/chemistryDatabase";
import { INITIAL_PHYSICAL_LAB_ITEMS } from "@/features/reaction-lab/data/physicalLabItems";
import { ReactionEvaluator } from "@/features/reaction-lab/engines/ReactionEvaluator";
import { useReactionLabStore } from "@/features/reaction-lab/store/useReactionLabStore";
import { useInteractionStore } from "@/features/interaction/store/useInteractionStore";
import { VesselSubstance } from "@/features/reaction-lab/types";

describe("Lab 104: Universal Chemical Reaction & Synthesis Laboratory", () => {
  beforeEach(() => {
    useReactionLabStore.getState().emptyVessel();
  });

  // =========================================================================
  // 1. Full 118-Element Periodic Matrix & Reagent Database
  // =========================================================================
  describe("Periodic Table & Reagent Matrix Catalog", () => {
    it("should provide all 118 elements from Hydrogen (1) to Oganesson (118)", () => {
      expect(PERIODIC_ELEMENTS.length).toBe(118);

      const hydrogen = ELEMENT_BY_SYMBOL.get("H");
      expect(hydrogen).toBeDefined();
      expect(hydrogen?.atomicNumber).toBe(1);
      expect(hydrogen?.name).toBe("Hydrogen");
      expect(hydrogen?.valenceElectrons).toBe(1);

      const gold = ELEMENT_BY_SYMBOL.get("Au");
      expect(gold).toBeDefined();
      expect(gold?.atomicNumber).toBe(79);
      expect(gold?.name).toBe("Gold");

      const oganesson = ELEMENT_BY_SYMBOL.get("Og");
      expect(oganesson).toBeDefined();
      expect(oganesson?.atomicNumber).toBe(118);
      expect(oganesson?.category).toBe("noble-gas");
    });

    it("should guarantee every element has complete physicochemical properties", () => {
      for (const el of PERIODIC_ELEMENTS) {
        expect(el.symbol).toBeTruthy();
        expect(el.name).toBeTruthy();
        expect(el.atomicNumber).toBeGreaterThan(0);
        expect(el.atomicMass).toBeGreaterThan(0);
        expect(el.valenceElectrons).toBeGreaterThanOrEqual(0);
        expect(["solid", "liquid", "gas", "aqueous"]).toContain(el.standardState);
        expect(el.category).toBeTruthy();
      }
    });

    it("should provide an extensive library of bench reagents and indicators", () => {
      expect(COMPOUND_REAGENTS.length).toBeGreaterThanOrEqual(15);

      const hcl = REAGENT_BY_ID.get("acid-hcl") || COMPOUND_REAGENTS.find((r) => r.formula === "HCl");
      expect(hcl).toBeDefined();
      expect(hcl?.category).toBe("acid");

      const naoh = REAGENT_BY_ID.get("base-naoh") || COMPOUND_REAGENTS.find((r) => r.formula === "NaOH");
      expect(naoh).toBeDefined();
      expect(naoh?.category).toBe("base");

      const ki = REAGENT_BY_FORMULA.get("KI");
      const pbno3 = REAGENT_BY_FORMULA.get("Pb(NO3)2");
      expect(ki).toBeDefined();
      expect(pbno3).toBeDefined();
    });

    it("should supply pre-calibrated experiment demonstration presets", () => {
      expect(EXPERIMENT_PRESETS.length).toBeGreaterThanOrEqual(6);
      const goldenRain = EXPERIMENT_PRESETS.find((p) => p.id === "preset-golden-rain");
      expect(goldenRain).toBeDefined();
      expect(goldenRain?.reagents.length).toBeGreaterThanOrEqual(2);
    });
  });

  // =========================================================================
  // 2. Stoichiometric Reaction & Physical Evaluation Engine
  // =========================================================================
  describe("Reaction Evaluation & Stoichiometry Engine", () => {
    it("should maintain steady baseline state for a single unreacted solute", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Hydrochloric Acid",
          formula: "HCl",
          amount: 50,
          unit: "mL",
          concentration: 1.0,
          moles: 0.05,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(false);
      expect(evalResult.reactionType).toBe("no_reaction");
      expect(evalResult.precipitate).toBeNull();
      expect(evalResult.gasEvolved).toBeNull();

      const ph = ReactionEvaluator.computePH(substances, 50);
      expect(ph).toBeLessThan(2.0); // Strong acid
    });

    it("should simulate Golden Rain precipitation: Pb(NO3)2 + 2 KI -> PbI2 (s) + 2 KNO3", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Lead(II) Nitrate",
          formula: "Pb(NO3)2",
          amount: 25,
          unit: "mL",
          concentration: 0.5,
          moles: 0.0125,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
        {
          id: "sub-2",
          name: "Potassium Iodide",
          formula: "KI",
          amount: 25,
          unit: "mL",
          concentration: 0.5,
          moles: 0.0125,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(true);
      expect(evalResult.precipitate).not.toBeNull();
      expect(evalResult.precipitate?.formula).toBe("PbI2");
      expect(evalResult.precipitate?.hexColor).toBe("#eab308"); // Golden yellow precipitate
    });

    it("should simulate Silver Chloride precipitation: AgNO3 + NaCl -> AgCl (s)", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Silver Nitrate",
          formula: "AgNO3",
          amount: 20,
          unit: "mL",
          concentration: 0.5,
          moles: 0.01,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
        {
          id: "sub-2",
          name: "Sodium Chloride",
          formula: "NaCl",
          amount: 2.0,
          unit: "g",
          moles: 0.034,
          state: "solid",
          hexColor: "#f8fafc",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(true);
      expect(evalResult.precipitate).not.toBeNull();
      expect(evalResult.precipitate?.formula).toBe("AgCl");
      expect(evalResult.precipitate?.hexColor).toBe("#ffffff"); // Curdy white
    });

    it("should simulate Acid-Base Neutralization: HCl + NaOH -> NaCl + H2O with exothermic delta H", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Hydrochloric Acid",
          formula: "HCl",
          amount: 50,
          unit: "mL",
          concentration: 2.0,
          moles: 0.1,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
        {
          id: "sub-2",
          name: "Sodium Hydroxide",
          formula: "NaOH",
          amount: 50,
          unit: "mL",
          concentration: 2.0,
          moles: 0.1,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(true);
      expect(evalResult.deltaH_kJ).toBeLessThan(0); // Exothermic
      expect(evalResult.tempChangeC).toBeGreaterThan(0); // Temperature rises
    });

    it("should simulate Gas Evolution: Zn + 2 HCl -> ZnCl2 + H2 (g)", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Hydrochloric Acid",
          formula: "HCl",
          amount: 50,
          unit: "mL",
          concentration: 2.0,
          moles: 0.1,
          state: "aqueous",
          hexColor: "#f0f9ff",
        },
        {
          id: "sub-2",
          name: "Zinc",
          formula: "Zn",
          amount: 6.5,
          unit: "g",
          moles: 0.1,
          state: "solid",
          hexColor: "#94a3b8",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(true);
      expect(evalResult.gasEvolved).not.toBeNull();

      const h2 = evalResult.gasEvolved!;
      expect(h2.formula).toBe("H2");
      expect(h2.volumeLiters).toBeGreaterThan(0.5);
      expect(h2.bubblesRate).toBeGreaterThan(0.5);
    });

    it("should predict binary combination between arbitrary periodic elements (e.g. Na + Cl)", () => {
      const substances: VesselSubstance[] = [
        {
          id: "sub-1",
          name: "Sodium",
          formula: "Na",
          amount: 2.3,
          unit: "g",
          moles: 0.1,
          state: "solid",
          hexColor: "#cbd5e1",
        },
        {
          id: "sub-2",
          name: "Chlorine",
          formula: "Cl",
          amount: 3.55,
          unit: "g",
          moles: 0.1,
          state: "gas",
          hexColor: "#bef264",
        },
      ];

      const evalResult = ReactionEvaluator.evaluate(substances, 25, false);
      expect(evalResult.occurred).toBe(true);
      expect(evalResult.equation).toContain("NaCl");
      expect(evalResult.deltaH_kJ).toBeLessThan(0);
    });
  });

  // =========================================================================
  // 3. Zustand Store State Machine & Interactive Lab Controls
  // =========================================================================
  describe("Reaction Lab Zustand Store State Machine", () => {
    it("should add reagents and update volume, mass, and evaluation automatically", () => {
      const store = useReactionLabStore.getState();
      expect(store.vessel.substances.length).toBe(0);

      store.setDispensaryTab("periodic");
      store.selectElement("Na");
      store.setDispenseAmount(2.3);
      store.setDispenseUnit("g");
      store.dispenseSelected();

      const updated = useReactionLabStore.getState();
      expect(updated.vessel.substances.length).toBe(1);
      expect(updated.vessel.substances[0].formula).toBe("Na");
      expect(updated.vessel.totalMassGrams).toBeGreaterThan(120); // 120g empty beaker + 2.3g Na
    });

    it("should pour pure distilled water from wash bottle and adjust dilution", () => {
      const store = useReactionLabStore.getState();
      expect(store.vessel.totalVolumeMl).toBe(0);

      store.pourWater(100);

      const afterWater = useReactionLabStore.getState();
      expect(afterWater.vessel.totalVolumeMl).toBe(100);
      expect(afterWater.vessel.substances.some((s) => s.formula === "H2O")).toBe(true);
    });

    it("should cycle Bunsen burner controls: gas toggle, ignition, and flame type", () => {
      const store = useReactionLabStore.getState();
      expect(store.burner.isGasOn).toBe(false);
      expect(store.burner.isLit).toBe(false);

      store.toggleBurnerGas();
      expect(useReactionLabStore.getState().burner.isGasOn).toBe(true);

      store.strikeIgnition();
      expect(useReactionLabStore.getState().burner.isLit).toBe(true);
      expect(useReactionLabStore.getState().burner.flameType).toBe("heating");

      store.setFlameType("safety");
      expect(useReactionLabStore.getState().burner.flameType).toBe("safety");
      expect(useReactionLabStore.getState().burner.temperatureC).toBeGreaterThan(200);

      store.setFlameType("heating");
      expect(useReactionLabStore.getState().burner.flameType).toBe("heating");
      expect(useReactionLabStore.getState().burner.temperatureC).toBeGreaterThan(400);

      store.setFlameType("roaring");
      expect(useReactionLabStore.getState().burner.flameType).toBe("roaring");
      expect(useReactionLabStore.getState().burner.temperatureC).toBeGreaterThan(800);

      store.setFlameType("off");
      expect(useReactionLabStore.getState().burner.flameType).toBe("off");
      expect(useReactionLabStore.getState().burner.isLit).toBe(false);
    });

    it("should toggle magnetic hotplate stirrer and adjust RPM speed", () => {
      const store = useReactionLabStore.getState();
      expect(store.stirrer.isOn).toBe(false);

      store.toggleStirrer();
      expect(useReactionLabStore.getState().stirrer.isOn).toBe(true);
      expect(useReactionLabStore.getState().stirrer.rpm).toBeGreaterThan(0);

      store.setStirrerRpm(750);
      expect(useReactionLabStore.getState().stirrer.rpm).toBe(750);

      store.toggleStirrer();
      expect(useReactionLabStore.getState().stirrer.isOn).toBe(false);
    });

    it("should load preset demonstrations and trigger active reaction", () => {
      const store = useReactionLabStore.getState();
      store.loadPreset("preset-golden-rain");

      const afterDemo = useReactionLabStore.getState();
      expect(afterDemo.vessel.substances.length).toBeGreaterThanOrEqual(2);
      expect(afterDemo.vessel.activeReaction).not.toBeNull();
      expect(afterDemo.vessel.activeReaction?.occurred).toBe(true);
      expect(afterDemo.vessel.precipitate).not.toBeNull();
      expect(afterDemo.vessel.precipitate?.formula).toBe("PbI2");
      expect(afterDemo.notebook.length).toBeGreaterThan(0);
    });

    it("should reset/empty vessel cleanly to baseline pristine conditions", () => {
      const store = useReactionLabStore.getState();
      store.loadPreset("preset-golden-rain");
      expect(useReactionLabStore.getState().vessel.substances.length).toBeGreaterThan(0);

      store.emptyVessel();
      const reset = useReactionLabStore.getState();
      expect(reset.vessel.substances.length).toBe(0);
      expect(reset.vessel.totalVolumeMl).toBe(0);
      expect(reset.vessel.activeReaction).toBeNull();
      expect(reset.vessel.precipitate).toBeNull();
    });
  });

  // =========================================================================
  // 5. Physical 3D Shelf Items & First-Person Hands Interaction
  // =========================================================================
  describe("Physical 3D Shelf Items & Hands Interaction", () => {
    beforeEach(() => {
      useInteractionStore.getState().setHeldItem(null);
      useInteractionStore.getState().setIsPouring(false);
      useReactionLabStore.getState().emptyVessel();
      useReactionLabStore.setState({
        physicalItems: INITIAL_PHYSICAL_LAB_ITEMS.map((item) => ({ ...item, isPickedUp: false })),
      });
    });

    it("should initialize 35+ physical 3D shelf items across East and West racks", () => {
      const items = useReactionLabStore.getState().physicalItems;
      expect(items.length).toBeGreaterThanOrEqual(30);

      // Verify East wall reagent bottles
      const hclBottle = items.find((p) => p.id === "sol-hcl");
      expect(hclBottle).toBeDefined();
      expect(hclBottle?.formula).toBe("HCl");
      expect(hclBottle?.category).toBe("acid");
      expect(hclBottle?.isPickedUp).toBe(false);

      // Verify West wall solid element specimen jars
      const naJar = items.find((p) => p.id === "elem-na");
      expect(naJar).toBeDefined();
      expect(naJar?.formula).toBe("Na");
      expect(naJar?.category).toBe("element");
      expect(naJar?.isPickedUp).toBe(false);
    });

    it("should physically pick up shelf item into player hands viewmodel", () => {
      const store = useReactionLabStore.getState();
      store.pickupPhysicalItem("sol-hcl");

      const afterPickup = useReactionLabStore.getState();
      const item = afterPickup.physicalItems.find((p) => p.id === "sol-hcl");
      expect(item?.isPickedUp).toBe(true);

      const held = useInteractionStore.getState().heldItem;
      expect(held).not.toBeNull();
      expect(held?.id).toBe("sol-hcl");
      expect(held?.formula).toBe("HCl");
      expect(held?.modelType).toBe("bottle-amber");
    });

    it("should physically place down a held item back onto a bench surface", () => {
      const store = useReactionLabStore.getState();
      store.pickupPhysicalItem("sol-hcl");
      expect(useInteractionStore.getState().heldItem?.id).toBe("sol-hcl");

      store.placePhysicalItem("sol-hcl", [0.5, 0.955, -0.6]);

      expect(useInteractionStore.getState().heldItem).toBeNull();
      const placed = useReactionLabStore.getState().physicalItems.find((p) => p.id === "sol-hcl");
      expect(placed?.isPickedUp).toBe(false);
      expect(placed?.currentPosition).toEqual([0.5, 0.955, -0.6]);
    });

    it("should physically pour held reagent into the beaker and trigger reaction", () => {
      const store = useReactionLabStore.getState();

      // First add water
      store.pourWater(100);
      expect(useReactionLabStore.getState().vessel.totalVolumeMl).toBe(100);

      // Pick up phenolphthalein indicator
      store.pickupPhysicalItem("sol-phenolphthalein");
      store.pourHeldReagentIntoBeaker();

      // Pick up Sodium Hydroxide base
      store.pickupPhysicalItem("sol-naoh");
      store.pourHeldReagentIntoBeaker();

      const vessel = useReactionLabStore.getState().vessel;
      expect(vessel.substances.length).toBeGreaterThanOrEqual(3);
      expect(vessel.pH).toBeGreaterThan(10);
      expect(vessel.liquidColor.toLowerCase()).toContain("#");
      expect(useInteractionStore.getState().isPouring).toBe(true);
    });

    it("should dynamically materialize any of the 118 periodic elements as a physical jar", () => {
      const store = useReactionLabStore.getState();
      store.materializeElementJar("Au"); // Gold

      const goldJar = useReactionLabStore.getState().physicalItems.find((p) => p.id === "elem-au");
      expect(goldJar).toBeDefined();
      expect(goldJar?.formula).toBe("Au");
      expect(goldJar?.name).toContain("Gold");
      expect(goldJar?.modelType).toBe("element-jar");

      // Pick up the materialized jar
      store.pickupPhysicalItem("elem-au");
      expect(useInteractionStore.getState().heldItem?.name).toContain("Gold");
    });
  });
});
