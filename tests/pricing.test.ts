import { describe, expect, it } from "vitest";
import {
  BATTERY_TIER_RATES,
  batteryRate,
  buildLineItems,
  changeDocumentType,
  computeTotals,
  createSolarArray,
  initialState,
  normalizeBatteryState,
  normalizeSolarState,
  normalizeElectricalState,
  normalizeInvoiceMeta,
  PHASES,
} from "../src/lib/pricing";

describe("V2X EVDC battery option", () => {
  it("adds one $3,618.82 module in Phase 5 only when selected and battery is active", () => {
    const state = initialState();
    state.active.battery = true;
    expect(buildLineItems(state)).toEqual([]);
    state.battery.v2xEvdc = true;
    const items = buildLineItems(state);
    expect(items).toEqual([
      { phase: "PHASE 5: ENERGY STORAGE SYSTEM (ESS) & CRITICAL BACKUP", qty: 1, description: "V2X EVDC Module", unit: 3618.82 },
    ]);
    expect(computeTotals(state, items).total).toBe(3618.82);
    expect(JSON.parse(JSON.stringify(state)).battery.v2xEvdc).toBe(true);
    state.active.battery = false;
    expect(buildLineItems(state)).toEqual([]);
  });
});

describe("LoadHub pricing", () => {
  it("defaults the gateway to $1,391.26 and bills that exact amount", () => {
    const state = initialState();
    state.active.battery = true;
    state.battery.blocks = 1;
    expect(state.battery.gatewayCost).toBe(1391.26);
    expect(buildLineItems(state).find((item) => item.description.includes("LoadHub"))).toMatchObject({ qty: 1, unit: 1391.26 });
  });
});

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

describe("Quote and Invoice documents", () => {
  it("switches type without changing the document ID or custom project title", () => {
    const meta = { ...initialState().meta, invoiceId: "PIE-2026-1234", title: "Mixed solar project" };
    const quote = changeDocumentType(meta, "Quote");
    expect(quote.documentType).toBe("Quote");
    expect(quote.invoiceId).toBe("PIE-2026-1234");
    expect(quote.title).toBe("Mixed solar project");
    expect(changeDocumentType(quote, "Invoice").documentType).toBe("Invoice");
  });

  it("restores saved quotes and treats older blueprints as invoices", () => {
    expect(normalizeInvoiceMeta({ documentType: "Quote" }).documentType).toBe("Quote");
    expect(normalizeInvoiceMeta({ invoiceId: "PIE-2026-4321" })).toMatchObject({
      documentType: "Invoice", invoiceId: "PIE-2026-4321",
    });
  });
});

describe("Meter collar program (Beta)", () => {
  const collarRows = (state: ReturnType<typeof initialState>) =>
    buildLineItems(state).filter((item) => item.description.includes("Meter collar program"));

  it("adds $550 equipment, $145 PGE connection and $275 PGE schedule install in Phase 1 only when selected", () => {
    const state = initialState();
    state.active.electrical = true;
    expect(buildLineItems(state)).toEqual([]);
    state.electrical.meterCollar = true;
    expect(collarRows(state)).toEqual([
      { phase: PHASES[0], qty: 1, description: "Meter collar program (Beta) — equipment", unit: 550 },
      { phase: PHASES[0], qty: 1, description: "Meter collar program (Beta) — PGE connection", unit: 145 },
      { phase: PHASES[0], qty: 1, description: "Meter collar program (Beta) — PGE schedule install", unit: 275 },
    ]);
    expect(computeTotals(state, collarRows(state)).total).toBe(970);
    state.active.electrical = false;
    expect(buildLineItems(state)).toEqual([]);
  });

  it("keeps all three costs editable per project", () => {
    const state = initialState();
    state.active.electrical = true;
    state.electrical.meterCollar = true;
    state.electrical.meterCollarEquipmentCost = 625;
    state.electrical.meterCollarConnectionCost = 160;
    state.electrical.meterCollarSchedulingCost = 300;
    expect(collarRows(state).map((item) => item.unit)).toEqual([625, 160, 300]);
    expect(computeTotals(state, buildLineItems(state)).total).toBe(1085);
  });

  it("stays off with published costs for older blueprints and restores saved values", () => {
    const legacy = normalizeElectricalState({ sqft: 1200, rolls: { "14/2": { on: true, qty: 3 } } });
    expect(legacy.meterCollar).toBe(false);
    expect(legacy.meterCollarEquipmentCost).toBe(550);
    expect(legacy.meterCollarConnectionCost).toBe(145);
    expect(legacy.meterCollarSchedulingCost).toBe(275);
    expect(legacy.rolls["14/2"]).toEqual({ on: true, qty: 3 });
    expect(normalizeElectricalState(null).meterCollar).toBe(false);

    const saved = initialState();
    saved.electrical.meterCollar = true;
    saved.electrical.meterCollarConnectionCost = 150;
    saved.electrical.meterCollarSchedulingCost = 250;
    const reloaded = normalizeElectricalState(JSON.parse(JSON.stringify(saved.electrical)));
    expect(reloaded.meterCollar).toBe(true);
    expect(reloaded.meterCollarConnectionCost).toBe(150);
    expect(reloaded.meterCollarSchedulingCost).toBe(250);
  });
});

describe("exterior EMT conduit", () => {
  it("prices EMT by linear feet independently on each array", () => {
    const state = initialState();
    state.active.solar = true;
    state.solar.arrays = [
      createSolarArray({ qty: 10, wirePath: "emt", wireFeet: 40, wireRate: 8 }),
      createSolarArray({ qty: 5, wirePath: "emt", wireFeet: 25, wireRate: 6 }),
    ];
    const items = buildLineItems(state);
    const conduit = items.filter((item) => item.description.includes("EMT conduit"));
    expect(conduit).toHaveLength(2);
    expect(conduit.map((item) => item.qty * item.unit)).toEqual([320, 150]);
    expect(conduit.every((item) => item.phase.startsWith("PHASE 4:"))).toBe(true);
    expect(computeTotals(state, items).total).toBe(20945);
    expect(normalizeSolarState(JSON.parse(JSON.stringify(state.solar))).arrays[0]?.wirePath).toBe("emt");
  });
});

describe("editable battery tier rates", () => {
  const batteryRow = (state: ReturnType<typeof initialState>) =>
    buildLineItems(state).find((item) => item.description.includes("SigEnergy 9.04 kWh Battery Module"));

  it("bills the published scale until a tier rate is edited", () => {
    const state = initialState();
    state.active.battery = true;
    state.battery.blocks = 2;
    expect(batteryRate(2, state.battery.tierRates)).toBe(1100);
    expect(batteryRow(state)).toMatchObject({ qty: 2 });
    expect(batteryRow(state)?.unit).toBeCloseTo(9944, 6);

    state.battery.tierRates = state.battery.tierRates.map((r, i) => (i === 1 ? 975 : r));
    expect(batteryRate(2, state.battery.tierRates)).toBe(975);
    expect(batteryRow(state)?.unit).toBeCloseTo(8814, 6);
    expect(batteryRow(state)?.description).toContain("@ $975/kWh");
  });

  it("changes only the edited tier", () => {
    const state = initialState();
    state.active.battery = true;
    state.battery.tierRates = state.battery.tierRates.map((r, i) => (i === 4 ? 750 : r));
    state.battery.blocks = 6;
    expect(batteryRow(state)).toMatchObject({ qty: 6 });
    expect(batteryRow(state)?.unit).toBeCloseTo(6780, 6);
    state.battery.blocks = 3;
    expect(batteryRow(state)?.unit).toBeCloseTo(9040, 6);
  });

  it("keeps the default scale for older blueprints and restores saved rates", () => {
    expect(normalizeBatteryState({ blocks: 3 }).tierRates).toEqual(BATTERY_TIER_RATES);
    expect(normalizeBatteryState(null).tierRates).toEqual(BATTERY_TIER_RATES);
    expect(normalizeBatteryState({ tierRates: "nope" }).tierRates).toEqual(BATTERY_TIER_RATES);
    expect(normalizeBatteryState({ tierRates: [1250, 1150] }).tierRates).toEqual([1250, 1150, 1000, 900, 800]);

    const saved = initialState();
    saved.battery.tierRates = saved.battery.tierRates.map((r, i) => (i === 0 ? 1350 : r));
    expect(normalizeBatteryState(JSON.parse(JSON.stringify(saved.battery))).tierRates[0]).toBe(1350);
  });
});

describe("custom electrical line items", () => {
  it("bills qty × unit cost and survives blueprint reload", () => {
    const state = initialState();
    state.active.electrical = true;
    state.electrical.customItems = [{ name: "Trench repair", qty: 2, unit: 150 }];
    const items = buildLineItems(state);
    expect(items).toEqual([{ phase: PHASES[2], qty: 2, description: "Trench repair", unit: 150 }]);
    expect(computeTotals(state, items).total).toBe(300);
    expect(normalizeElectricalState(JSON.parse(JSON.stringify(state.electrical))).customItems).toHaveLength(1);
    expect(normalizeElectricalState({}).customItems).toEqual([]);
  });
});
