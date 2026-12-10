export type RollKey = "14/2" | "14/3" | "12/2" | "12/3" | "10/2" | "10/3" | "6/3";

export const ROLLS: Record<RollKey, { price: number; label: string }> = {
  "14/2": { price: 124, label: "14/2 NM-B Romex (250 LFT roll)" },
  "14/3": { price: 165, label: "14/3 NM-B Romex (250 LFT roll)" },
  "12/2": { price: 179, label: "12/2 NM-B Romex (250 LFT roll)" },
  "12/3": { price: 222, label: "12/3 NM-B Romex (250 LFT roll)" },
  "10/2": { price: 308, label: "10/2 NM-B Romex (250 LFT roll)" },
  "10/3": { price: 400, label: "10/3 NM-B Romex (250 LFT roll)" },
  "6/3": { price: 496, label: "6/3 NM-B Romex (125 LFT heavy circuit run)" },
};

export type BreakerKey = "15A" | "20A" | "30A" | "50A" | "60A";
export const BREAKER_PRICE = 18.24;
export const BREAKERS: Record<BreakerKey, string> = {
  "15A": "2-Pole 15A Breaker",
  "20A": "2-Pole 20A Breaker",
  "30A": "2-Pole 30A Breaker",
  "50A": "2-Pole 50A Breaker",
  "60A": "2-Pole 60A Feeder Breaker",
};

export const BATTERY_BLOCK_KWH = 9.04;
export const V2X_EVDC_PRICE = 3618.82;

export const METER_COLLAR_EQUIPMENT_PRICE = 550;
export const METER_COLLAR_CONNECTION_PRICE = 145;
export const METER_COLLAR_SCHEDULING_PRICE = 275;

// Tier index: 0 → 1 block, 1 → 2 blocks, 2 → 3 blocks, 3 → 4 blocks, 4 → 5+ blocks.
export const BATTERY_TIER_RATES = [1200, 1100, 1000, 900, 800];
export const BATTERY_TIER_LABELS = [
  "1 block — 9.04 kWh",
  "2 blocks — 18.08 kWh",
  "3 blocks — 27.12 kWh",
  "4 blocks — 36.16 kWh",
  "5+ blocks — 45.20 kWh",
];

export const batteryTierIndex = (blocks: number) =>
  blocks <= 1 ? 0 : blocks === 2 ? 1 : blocks === 3 ? 2 : blocks === 4 ? 3 : 4;

export const batteryRate = (blocks: number, rates: number[] = BATTERY_TIER_RATES) => {
  const index = batteryTierIndex(blocks);
  const fallback = BATTERY_TIER_RATES[index] ?? 800; // index is always 0–4
  const rate = Array.isArray(rates) ? rates[index] : undefined;
  return typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : fallback;
};

export const PHASES = [
  "PHASE 1: INDUSTRIAL DISTRIBUTION INFRASTRUCTURE & MAIN GEAR",
  "PHASE 2: DETAILED ROUGH-IN BRANCH WIRE ROLLS & MATERIALS",
  "PHASE 3: FINAL TRIM, AUTOMATION, & CA CODE COMPLIANCE",
  "PHASE 4: SOLAR GENERATION & INVERTER INFRASTRUCTURE",
  "PHASE 5: ENERGY STORAGE SYSTEM (ESS) & CRITICAL BACKUP",
] as const;
export type Phase = (typeof PHASES)[number];

export type LineItem = { phase: Phase; qty: number; description: string; unit: number };

export type SolarArray = {
  module: "360" | "420";
  qty: number;
  pricePerWatt: number;
  racking: "comp" | "tile" | "ground";
  tileMounts: number;
  groundAdder: number;
  wirePath: "attic" | "trench" | "emt";
  wireFeet: number;
  wireRate: number;
};

export type SolarState = { arrays: SolarArray[] };

export type InvoiceState = {
  meta: { invoiceId: string; date: string; title: string; documentType: "Quote" | "Invoice" };
  client: { name: string; siteAddress: string; billingAddress: string; phone: string; email: string };
  active: { electrical: boolean; solar: boolean; battery: boolean };
  electrical: {
    sqft: number;
    sqftRate: number;
    state: string;
    rolls: Record<RollKey, { on: boolean; qty: number }>;
    mainPanel: boolean;
    mainPanelCost: number;
    subpanels: number;
    subpanelCost: number;
    conduitFeet: number;
    conduitRate: number;
    serviceDrops: number;
    serviceDropCost: number;
    boxes: number;
    boxCost: number;
    meterCollar: boolean;
    meterCollarEquipmentCost: number;
    meterCollarConnectionCost: number;
    meterCollarSchedulingCost: number;
    breakers: Record<BreakerKey, number>;
    canLights: number;
    dimmers: number;
    humidity: number;
    customItems: CustomLineItem[];
  };
  solar: SolarState;
  battery: {
    blocks: number;
    v2xEvdc: boolean;
    tierRates: number[];
    controllerCost: number;
    gatewayCost: number;
    criticalPanel: boolean;
    criticalPanelCost: number;
    relays: { label: string; cost: number }[];
  };
  finance: { targetPrice: number; discountPct: number; drawSchedule: boolean };
};

export const emptyRolls = () =>
  Object.fromEntries(Object.keys(ROLLS).map((k) => [k, { on: false, qty: 1 }])) as InvoiceState["electrical"]["rolls"];

export const newInvoiceId = () =>
  `PIE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

export const createSolarArray = (overrides: Partial<SolarArray> = {}): SolarArray => ({
  module: "420",
  qty: 0,
  pricePerWatt: 3.25,
  racking: "comp",
  tileMounts: 0,
  groundAdder: 0,
  wirePath: "attic",
  wireFeet: 0,
  wireRate: 1.15,
  ...overrides,
});

export function normalizeSolarState(value: unknown): SolarState {
  if (!value || typeof value !== "object") return { arrays: [createSolarArray()] };

  const candidate = value as Partial<SolarState> & Partial<SolarArray>;
  if (Array.isArray(candidate.arrays)) {
    const arrays = candidate.arrays
      .filter((array): array is SolarArray => Boolean(array && typeof array === "object"))
      .map((array) => createSolarArray(array));
    return { arrays: arrays.length > 0 ? arrays : [createSolarArray()] };
  }

  // Blueprints saved before multi-array support stored these fields directly on `solar`.
  const { arrays: _arrays, ...legacyArray } = candidate;
  return { arrays: [createSolarArray(legacyArray)] };
}

export function normalizeInvoiceMeta(meta: Partial<InvoiceState["meta"]> = {}): InvoiceState["meta"] {
  const documentType = meta.documentType === "Quote" ? "Quote" : "Invoice";
  return {
    invoiceId: meta.invoiceId ?? newInvoiceId(),
    date: meta.date ?? new Date().toISOString().slice(0, 10),
    title: meta.title ?? `${documentType} for Residential Project`,
    documentType,
  };
}

export type CustomLineItem = { name: string; qty: number; unit: number };

export function normalizeElectricalState(value: unknown): InvoiceState["electrical"] {
  const defaults = initialState().electrical;
  const candidate = (value && typeof value === "object" ? value : {}) as Partial<InvoiceState["electrical"]>;
  const rolls = { ...defaults.rolls };
  if (candidate.rolls && typeof candidate.rolls === "object") {
    (Object.keys(rolls) as RollKey[]).forEach((k) => {
      const saved = candidate.rolls?.[k];
      if (saved && typeof saved === "object") rolls[k] = { ...rolls[k], ...saved };
    });
  }
  const customItems = Array.isArray(candidate.customItems)
    ? candidate.customItems.filter((i): i is CustomLineItem => !!i && typeof i.name === "string" && typeof i.qty === "number" && typeof i.unit === "number")
    : [];
  return { ...defaults, ...candidate, rolls, customItems };
}

export function normalizeBatteryState(value: unknown): InvoiceState["battery"] {
  const defaults = initialState().battery;
  const candidate = (value && typeof value === "object" ? value : {}) as Partial<InvoiceState["battery"]>;
  const rates = Array.isArray(candidate.tierRates) ? candidate.tierRates : [];
  const relays = Array.isArray(candidate.relays)
    ? candidate.relays.map((r) => ({ label: r?.label ?? "", cost: Number(r?.cost) || 0 }))
    : defaults.relays;

  return {
    ...defaults,
    ...candidate,
    relays,
    tierRates: BATTERY_TIER_RATES.map((fallback, index) => {
      const rate = rates[index];
      return typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : fallback;
    }),
  };
}

export function changeDocumentType(meta: InvoiceState["meta"], documentType: InvoiceState["meta"]["documentType"]) {
  const isDefaultTitle = meta.title === `${meta.documentType} for Residential Project`;
  return { ...meta, documentType, title: isDefaultTitle ? `${documentType} for Residential Project` : meta.title };
}

export const initialState = (): InvoiceState => ({
  meta: normalizeInvoiceMeta(),
  client: { name: "", siteAddress: "", billingAddress: "", phone: "", email: "" },
  active: { electrical: false, solar: false, battery: false },
  electrical: {
    sqft: 0,
    sqftRate: 9,
    state: "CA",
    rolls: emptyRolls(),
    mainPanel: false,
    mainPanelCost: 3500,
    subpanels: 0,
    subpanelCost: 1250,
    conduitFeet: 0,
    conduitRate: 6.5,
    serviceDrops: 0,
    serviceDropCost: 950,
    boxes: 0,
    boxCost: 3.25,
    meterCollar: false,
    meterCollarEquipmentCost: METER_COLLAR_EQUIPMENT_PRICE,
    meterCollarConnectionCost: METER_COLLAR_CONNECTION_PRICE,
    meterCollarSchedulingCost: METER_COLLAR_SCHEDULING_PRICE,
    breakers: { "15A": 0, "20A": 0, "30A": 0, "50A": 0, "60A": 0 },
    canLights: 0,
    dimmers: 0,
    humidity: 0,
    customItems: [],
  },
  solar: { arrays: [createSolarArray()] },
  battery: {
    blocks: 0,
    v2xEvdc: false,
    tierRates: [...BATTERY_TIER_RATES],
    controllerCost: 2674.13,
    gatewayCost: 1391.26,
    criticalPanel: false,
    criticalPanelCost: 1580,
    relays: [],
  },
  finance: { targetPrice: 0, discountPct: 0, drawSchedule: false },
});

export function buildLineItems(s: InvoiceState): LineItem[] {
  const items: LineItem[] = [];
  const push = (phase: Phase, qty: number, description: string, unit: number) => {
    if (qty > 0 && unit !== 0) items.push({ phase, qty, description, unit });
  };

  if (s.active.electrical) {
    const e = s.electrical;
    push(PHASES[0], e.sqft, `General electrical rough-in / trim labor — ${e.state} (per sq. ft.)`, e.sqftRate);
    if (e.mainPanel) push(PHASES[0], 1, "200A Main Panel Upgrade, Solar-Ready 225A Bus", e.mainPanelCost);
    push(PHASES[0], e.subpanels, "125A Subpanel with breakers", e.subpanelCost);
    push(PHASES[0], e.conduitFeet, '1.25" PVC conduit run (per foot)', e.conduitRate);
    push(PHASES[0], e.serviceDrops, "Aerial service drop", e.serviceDropCost);
    if (e.meterCollar) {
      push(PHASES[0], 1, "Meter collar program (Beta) — equipment", e.meterCollarEquipmentCost);
      push(PHASES[0], 1, "Meter collar program (Beta) — PGE connection", e.meterCollarConnectionCost);
      push(PHASES[0], 1, "Meter collar program (Beta) — PGE schedule install", e.meterCollarSchedulingCost);
    }

    (Object.keys(ROLLS) as RollKey[]).forEach((k) => {
      const r = e.rolls[k];
      if (r.on) push(PHASES[1], r.qty, ROLLS[k].label, ROLLS[k].price);
    });
    push(PHASES[1], e.boxes, "Heavy construction device boxes", e.boxCost);

    (Object.keys(BREAKERS) as BreakerKey[]).forEach((k) =>
      push(PHASES[2], e.breakers[k], BREAKERS[k], BREAKER_PRICE),
    );
    push(PHASES[2], e.canLights, "Recessed can light, installed", 25);
    push(PHASES[2], e.dimmers, "Title 24 dimmer / motion control", 35);
    push(PHASES[2], e.humidity, "Bath humidity sensor control", 85);
    e.customItems.forEach((i) => push(PHASES[2], i.qty, i.name, i.unit));
  }

  if (s.active.solar) {
    s.solar.arrays.forEach((p, index) => {
      const watts = Number(p.module);
      const prefix = s.solar.arrays.length > 1 ? `PV Array ${index + 1} — ` : "";
      if (p.qty > 0) {
        push(
          PHASES[3],
          p.qty,
          `${prefix}SunPower ${watts}W DC Module — turnkey PV system @ $${p.pricePerWatt.toFixed(2)}/W (${((p.qty * watts) / 1000).toFixed(2)} kW DC)`,
          watts * p.pricePerWatt,
        );
        if (p.racking === "comp") push(PHASES[3], 1, `${prefix}Composition shingle roof mounts and railing`, 0);
        if (p.racking === "tile") push(PHASES[3], p.tileMounts, `${prefix}Tile roof replacement hook adder`, 15);
        if (p.racking === "ground") {
          push(PHASES[3], 1, `${prefix}Engineered ground mount array frame & site development`, p.groundAdder);
        }
        if (p.wirePath === "attic") push(PHASES[3], p.wireFeet, `${prefix}Attic wire pull (per foot)`, p.wireRate);
        else if (p.wirePath === "emt") push(PHASES[3], p.wireFeet, `${prefix}Exterior EMT conduit (per foot)`, p.wireRate);
        else push(PHASES[3], p.wireFeet, `${prefix}Exterior underground trenching (per foot)`, p.wireRate);
      }
    });
  }

  if (s.active.battery) {
    const b = s.battery;
    if (b.v2xEvdc) push(PHASES[4], 1, "V2X EVDC Module", V2X_EVDC_PRICE);
    if (b.blocks > 0) {
      const kwh = b.blocks * BATTERY_BLOCK_KWH;
      const rate = batteryRate(b.blocks, b.tierRates);
      push(
        PHASES[4],
        b.blocks,
        `SigEnergy 9.04 kWh Battery Module — ${kwh.toFixed(2)} kWh installed @ $${rate}/kWh`,
        BATTERY_BLOCK_KWH * rate,
      );
      push(PHASES[4], 1, "SigEnergy SigenStor Controller / Inverter", b.controllerCost);
      push(PHASES[4], 1, "Sigen Energy Gateway (LoadHub) smart transfer", b.gatewayCost);
    }
    if (b.criticalPanel) push(PHASES[4], 1, "Critical load backup subpanel with breakers", b.criticalPanelCost);
    b.relays.forEach((r) => push(PHASES[4], 1, `Smart circuit relay — ${r.label || "Programmed load"}`, r.cost));
  }

  return items;
}

export function computeTotals(s: InvoiceState, items: LineItem[]) {
  const subtotal = items.reduce((t, i) => t + i.qty * i.unit, 0);
  const discount = -(subtotal * s.finance.discountPct) / 100;
  const afterDiscount = subtotal + discount;
  const target = s.finance.targetPrice;
  const adjustment = target > 0 && afterDiscount > target ? target - afterDiscount : 0;
  const total = afterDiscount + adjustment;
  return {
    subtotal,
    discount,
    adjustment,
    total,
    draw1: total * 0.6,
    draw2: total * 0.4,
  };
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
