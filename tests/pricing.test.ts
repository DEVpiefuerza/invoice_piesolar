import { describe, expect, it } from "vitest";
import {
  buildLineItems,
  computeTotals,
  createSolarArray,
  initialState,
  normalizeSolarState,
} from "../src/lib/pricing";

describe("multiple Module B solar arrays", () => {
  it("prices each panel type and its adders independently", () => {
    const state = initialState();
    state.active.solar = true;
    state.solar.arrays = [
      createSolarArray({ module: "360", qty: 10, pricePerWatt: 3.25 }),
      createSolarArray({
        module: "420",
        qty: 8,
        pricePerWatt: 3,
        racking: "tile",
        tileMounts: 8,
        wirePath: "trench",
        wireFeet: 20,
        wireRate: 12,
      }),
    ];

    const items = buildLineItems(state);
    const panels = items.filter((item) => item.description.includes("DC Module"));
    const [first, second] = panels;

    expect(panels).toHaveLength(2);
    expect(first).toMatchObject({ qty: 10, unit: 1170 });
    expect(first?.description).toContain("PV Array 1 — SunPower 360W");
    expect(second).toMatchObject({ qty: 8, unit: 1260 });
    expect(second?.description).toContain("PV Array 2 — SunPower 420W");
    expect(items.find((item) => item.description.includes("Tile roof"))).toMatchObject({ qty: 8, unit: 15 });
    expect(items.find((item) => item.description.includes("trenching"))).toMatchObject({ qty: 20, unit: 12 });
    expect(computeTotals(state, items).subtotal).toBe(22140);
  });

  it("loads an older single-array blueprint without losing its pricing", () => {
    const solar = normalizeSolarState({
      module: "360",
      qty: 12,
      pricePerWatt: 3.1,
      racking: "comp",
      tileMounts: 0,
      groundAdder: 0,
      wirePath: "attic",
      wireFeet: 30,
      wireRate: 1.15,
    });

    expect(solar.arrays).toHaveLength(1);
    expect(solar.arrays[0]).toMatchObject({ module: "360", qty: 12, pricePerWatt: 3.1, wireFeet: 30 });
  });
});
