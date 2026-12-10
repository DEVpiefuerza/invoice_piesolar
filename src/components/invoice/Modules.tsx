import { useState } from "react";
import {
  BREAKERS,
  ROLLS,
  type BreakerKey,
  type InvoiceState,
  type RollKey,
  BATTERY_BLOCK_KWH,
  BATTERY_TIER_LABELS,
  BATTERY_TIER_RATES,
  METER_COLLAR_CONNECTION_PRICE,
  METER_COLLAR_EQUIPMENT_PRICE,
  METER_COLLAR_SCHEDULING_PRICE,
  V2X_EVDC_PRICE,
  batteryRate,
  batteryTierIndex,
  createSolarArray,
  money,
  type SolarArray,
} from "@/lib/pricing";
import { Check, Field, GroupLabel, ModuleCard, NumberInput, Select, TextInput } from "./ui";

type E = InvoiceState["electrical"];
type S = InvoiceState["solar"];
type B = InvoiceState["battery"];

export function ElectricalModule({ v, on }: { v: E; on: (p: Partial<E>) => void }) {
  return (
    <ModuleCard title="Module A — General Electrical Contracting" subtitle="Rough-in / trim scope, material rolls, gear and CA code trim">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Structure square footage">
          <NumberInput value={v.sqft} onChange={(n) => on({ sqft: n })} />
        </Field>
        <Field label="Rate per sq. ft. ($)">
          <NumberInput value={v.sqftRate} step={0.25} onChange={(n) => on({ sqftRate: n })} />
        </Field>
        <Field label="State">
          <TextInput value={v.state} onChange={(e) => on({ state: e.target.value })} />
        </Field>
      </div>

      <div className="space-y-2">
        <GroupLabel>Romex wire rolls</GroupLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(ROLLS) as RollKey[]).map((k) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-sm border border-border px-2.5 py-1.5">
              <Check
                checked={v.rolls[k].on}
                onChange={(b) => on({ rolls: { ...v.rolls, [k]: { ...v.rolls[k], on: b } } })}
                label={`${k} — ${money(ROLLS[k].price)}`}
              />
              {v.rolls[k].on && (
                <div className="w-24">
                  <NumberInput
                    value={v.rolls[k].qty}
                    onChange={(n) => on({ rolls: { ...v.rolls, [k]: { ...v.rolls[k], qty: n } } })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Construction device boxes (qty)">
            <NumberInput value={v.boxes} onChange={(n) => on({ boxes: n })} />
          </Field>
          <Field label="Box unit cost ($)">
            <NumberInput value={v.boxCost} step={0.25} onChange={(n) => on({ boxCost: n })} />
          </Field>
        </div>
      </div>

      <div className="space-y-2">
        <GroupLabel>Main gear & distribution</GroupLabel>
        <Check checked={v.mainPanel} onChange={(b) => on({ mainPanel: b })} label="200A Main Panel Upgrade — Solar-Ready 225A Bus" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {v.mainPanel && (
            <Field label="Main panel base cost ($)">
              <NumberInput value={v.mainPanelCost} step={50} onChange={(n) => on({ mainPanelCost: n })} />
            </Field>
          )}
          <Field label="125A subpanels (qty)">
            <NumberInput value={v.subpanels} onChange={(n) => on({ subpanels: n })} />
          </Field>
          <Field label="Subpanel unit cost ($)">
            <NumberInput value={v.subpanelCost} step={25} onChange={(n) => on({ subpanelCost: n })} />
          </Field>
          <Field label='1.25" PVC conduit (feet)'>
            <NumberInput value={v.conduitFeet} onChange={(n) => on({ conduitFeet: n })} />
          </Field>
          <Field label="Conduit cost per foot ($)">
            <NumberInput value={v.conduitRate} step={0.25} onChange={(n) => on({ conduitRate: n })} />
          </Field>
          <Field label="Aerial service drops (qty)">
            <NumberInput value={v.serviceDrops} onChange={(n) => on({ serviceDrops: n })} />
          </Field>
        </div>
      </div>

      <div className="space-y-2">
        <GroupLabel>Meter collar program (Beta)</GroupLabel>
        <Check
          checked={v.meterCollar}
          onChange={(b) => on({ meterCollar: b })}
          label={`Meter collar program — equipment ${money(METER_COLLAR_EQUIPMENT_PRICE)} + PGE connection ${money(METER_COLLAR_CONNECTION_PRICE)} + PGE schedule install ${money(METER_COLLAR_SCHEDULING_PRICE)}`}
        />
        {v.meterCollar && (
          <div className="grid gap-4 sm:grid-cols-3 lg:max-w-2xl">
            <Field label="Meter collar equipment ($)">
              <NumberInput
                value={v.meterCollarEquipmentCost}
                step={25}
                onChange={(n) => on({ meterCollarEquipmentCost: n })}
              />
            </Field>
            <Field label="PGE connection ($)">
              <NumberInput
                value={v.meterCollarConnectionCost}
                step={5}
                onChange={(n) => on({ meterCollarConnectionCost: n })}
              />
            </Field>
            <Field label="PGE schedule install ($)">
              <NumberInput
                value={v.meterCollarSchedulingCost}
                step={5}
                onChange={(n) => on({ meterCollarSchedulingCost: n })}
              />
            </Field>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <GroupLabel>Breaker tally — $18.24 each</GroupLabel>
        <div className="grid gap-3 sm:grid-cols-5">
          {(Object.keys(BREAKERS) as BreakerKey[]).map((k) => (
            <Field key={k} label={`2-Pole ${k}`}>
              <NumberInput value={v.breakers[k]} onChange={(n) => on({ breakers: { ...v.breakers, [k]: n } })} />
            </Field>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <GroupLabel>Smart trim & Title 24</GroupLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Can lights ($25)">
            <NumberInput value={v.canLights} onChange={(n) => on({ canLights: n })} />
          </Field>
          <Field label="Title 24 dimmer / motion ($35)">
            <NumberInput value={v.dimmers} onChange={(n) => on({ dimmers: n })} />
          </Field>
          <Field label="Humidity sensors ($85)">
            <NumberInput value={v.humidity} onChange={(n) => on({ humidity: n })} />
          </Field>
        </div>
      </div>

      <CustomItems items={v.customItems} onChange={(customItems) => on({ customItems })} />
    </ModuleCard>
  );
}

export function SolarModule({ v, on }: { v: S; on: (p: Partial<S>) => void }) {
  const updateArray = (index: number, patch: Partial<SolarArray>) => {
    on({ arrays: v.arrays.map((array, i) => (i === index ? { ...array, ...patch } : array)) });
  };
  const combinedKw = v.arrays.reduce((total, array) => total + (array.qty * Number(array.module)) / 1000, 0);

  return (
    <ModuleCard title="Module B — SunPower Photovoltaic Package" subtitle="Add separate arrays for projects using more than one panel type">
      {v.arrays.map((array, index) => (
        <div key={index} className="space-y-4 rounded-sm border border-border p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-[var(--brand-blue)]">Solar array {index + 1}</h4>
              <p className="text-xs text-muted-foreground">Independent panels, pricing, racking, and wire path</p>
            </div>
            {v.arrays.length > 1 && (
              <button
                type="button"
                aria-label={`Remove solar array ${index + 1}`}
                onClick={() => on({ arrays: v.arrays.filter((_, i) => i !== index) })}
                className="rounded-sm border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-secondary"
              >
                Remove
              </button>
            )}
          </div>
          <SolarArrayForm v={array} on={(patch) => updateArray(index, patch)} />
        </div>
      ))}

      {v.arrays.length > 1 && (
        <div className="flex items-center justify-between rounded-sm bg-secondary px-3 py-2 text-sm">
          <span className="font-semibold">Combined solar system size</span>
          <span className="font-bold text-[var(--brand-blue)]">{combinedKw.toFixed(2)} kW DC</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => on({ arrays: [...v.arrays, createSolarArray()] })}
        className="w-full rounded-sm border border-dashed border-[var(--brand-blue)] px-3 py-2 text-sm font-semibold text-[var(--brand-blue)] hover:bg-secondary"
      >
        + Add another solar module
      </button>
    </ModuleCard>
  );
}

function SolarArrayForm({ v, on }: { v: SolarArray; on: (p: Partial<SolarArray>) => void }) {
  const watts = Number(v.module);
  const kw = (v.qty * watts) / 1000;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Panel model">
          <Select value={v.module} onChange={(e) => on({ module: e.target.value as SolarArray["module"] })}>
            <option value="360">SunPower 360W Module</option>
            <option value="420">SunPower 420W Module</option>
          </Select>
        </Field>
        <Field label="Quantity of panels">
          <NumberInput value={v.qty} onChange={(n) => on({ qty: n })} />
        </Field>
        <Field label="Price per watt ($)">
          <NumberInput value={v.pricePerWatt} step={0.05} onChange={(n) => on({ pricePerWatt: n })} />
        </Field>
        <Field label="System size">
          <div className="rounded-sm border border-border bg-secondary px-2.5 py-1.5 text-sm font-semibold">
            {kw.toFixed(2)} kW DC
          </div>
        </Field>
      </div>

      <div className="space-y-2">
        <GroupLabel>Structural & pathway adders</GroupLabel>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Racking type">
            <Select value={v.racking} onChange={(e) => on({ racking: e.target.value as SolarArray["racking"] })}>
              <option value="comp">Composition shingle roof mounts</option>
              <option value="tile">Tile roof replacement hooks (+$15/mount)</option>
              <option value="ground">Engineered ground mount array frame</option>
            </Select>
          </Field>
          {v.racking === "tile" && (
            <Field label="Tile hook mounts (qty)">
              <NumberInput value={v.tileMounts} onChange={(n) => on({ tileMounts: n })} />
            </Field>
          )}
          {v.racking === "ground" && (
            <Field label="Site development flat adder ($)">
              <NumberInput value={v.groundAdder} step={100} onChange={(n) => on({ groundAdder: n })} />
            </Field>
          )}
          <Field label="Wire management path">
            <Select value={v.wirePath} onChange={(e) => on({ wirePath: e.target.value as SolarArray["wirePath"] })}>
              <option value="attic">Attic wire pull (per foot)</option>
              <option value="trench">Exterior underground trenching (per foot)</option>
              <option value="emt">Exterior EMT conduit (per foot)</option>
            </Select>
          </Field>
          <Field label="Linear distance (feet)">
            <NumberInput value={v.wireFeet} onChange={(n) => on({ wireFeet: n })} />
          </Field>
          <Field label={v.wirePath === "emt" ? "EMT conduit cost per foot ($)" : v.wirePath === "trench" ? "Trenching cost per foot ($)" : "Wire pull cost per foot ($)"}>
            <NumberInput value={v.wireRate} step={0.05} onChange={(n) => on({ wireRate: n })} />
          </Field>
        </div>
      </div>
    </>
  );
}

export function BatteryModule({ v, on }: { v: B; on: (p: Partial<B>) => void }) {
  const kwh = v.blocks * BATTERY_BLOCK_KWH;
  const tier = batteryTierIndex(v.blocks);
  const rate = batteryRate(v.blocks, v.tierRates);
  const setTierRate = (index: number, value: number) =>
    on({ tierRates: v.tierRates.map((r, i) => (i === index ? value : r)) });
  return (
    <ModuleCard title="Module C — SigEnergy Energy Storage" subtitle="9.04 kWh modular blocks, sliding tier pricing, LoadHub automation">
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Battery blocks (9.04 kWh each)">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => on({ blocks: Math.max(0, v.blocks - 1) })}
              className="size-9 rounded-sm border border-border text-lg font-bold hover:bg-secondary"
            >
              −
            </button>
            <NumberInput value={v.blocks} onChange={(n) => on({ blocks: n })} className="text-center" />
            <button
              type="button"
              onClick={() => on({ blocks: v.blocks + 1 })}
              className="size-9 rounded-sm border border-border text-lg font-bold hover:bg-secondary"
            >
              +
            </button>
          </div>
        </Field>
        <Field label="Installed capacity">
          <div className="rounded-sm border border-border bg-secondary px-2.5 py-1.5 text-sm font-semibold">
            {kwh.toFixed(2)} kWh
          </div>
        </Field>
        <Field label="Tier rate ($/kWh)">
          <NumberInput value={v.tierRates[tier] ?? rate} step={25} onChange={(n) => setTierRate(tier, n)} />
        </Field>
        <Field label="Gross module cost">
          <div className="rounded-sm border border-border bg-secondary px-2.5 py-1.5 text-sm font-semibold">
            {money(kwh * rate)}
          </div>
        </Field>
      </div>

      <div className="space-y-2">
        <div className="flex items-end justify-between gap-3">
          <GroupLabel>Sliding tier rate scale ($/kWh)</GroupLabel>
          <button
            type="button"
            onClick={() => on({ tierRates: [...BATTERY_TIER_RATES] })}
            className="shrink-0 rounded-sm border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-secondary"
          >
            Reset to default scale
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-5">
          {BATTERY_TIER_RATES.map((fallback, index) => (
            <Field key={index} label={BATTERY_TIER_LABELS[index] ?? `${index + 1} blocks`}>
              <NumberInput
                value={v.tierRates[index] ?? fallback}
                step={25}
                onChange={(n) => setTierRate(index, n)}
                className={index === tier ? "border-[var(--brand-blue)] font-bold" : ""}
              />
            </Field>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Each tier prices that block count only; the highlighted tier is the one applied to this project.
        </p>
      </div>

      <div className="space-y-2">
        <GroupLabel>Smart gateway infrastructure</GroupLabel>
        <Check
          checked={v.v2xEvdc}
          onChange={(b) => on({ v2xEvdc: b })}
          label={`V2X EVDC Module — ${money(V2X_EVDC_PRICE)}`}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="SigenStor Controller / Inverter ($)">
            <NumberInput value={v.controllerCost} step={50} onChange={(n) => on({ controllerCost: n })} />
          </Field>
          <Field label="Sigen Energy Gateway — LoadHub ($)">
            <NumberInput value={v.gatewayCost} step={50} onChange={(n) => on({ gatewayCost: n })} />
          </Field>
        </div>
      </div>

      <div className="space-y-2">
        <GroupLabel>Load management</GroupLabel>
        <Check checked={v.criticalPanel} onChange={(b) => on({ criticalPanel: b })} label="Critical load backup subpanel with breakers" />
        {v.criticalPanel && (
          <div className="max-w-xs space-y-1">
            <input
              type="range"
              min={1580}
              max={2580}
              step={20}
              value={v.criticalPanelCost}
              onChange={(e) => on({ criticalPanelCost: Number(e.target.value) })}
              className="w-full accent-[var(--brand-blue)]"
            />
            <p className="text-sm font-semibold">{money(v.criticalPanelCost)}</p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <GroupLabel>Smart relay circuits (max 6)</GroupLabel>
        {v.relays.map((r, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_9rem_2.25rem]">
            <TextInput
              value={r.label}
              placeholder="Circuit description (e.g. HVAC condenser)"
              onChange={(e) => {
                const relays = [...v.relays];
                relays[i] = { ...r, label: e.target.value };
                on({ relays });
              }}
            />
            <NumberInput
              value={r.cost}
              step={25}
              onChange={(n) => {
                const relays = [...v.relays];
                relays[i] = { ...r, cost: n };
                on({ relays });
              }}
            />
            <button
              type="button"
              onClick={() => on({ relays: v.relays.filter((_, j) => j !== i) })}
              className="rounded-sm border border-border text-sm hover:bg-secondary"
            >
              ×
            </button>
          </div>
        ))}
        {v.relays.length < 6 && (
          <button
            type="button"
            onClick={() => on({ relays: [...v.relays, { label: "", cost: 285 }] })}
            className="rounded-sm border border-dashed border-border px-3 py-1.5 text-sm font-medium text-[var(--brand-blue)] hover:bg-secondary"
          >
            + Add smart circuit
          </button>
        )}
      </div>
    </ModuleCard>
  );
}

function CustomItems({ items, onChange }: { items: E["customItems"]; onChange: (i: E["customItems"]) => void }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState(1);
  const [unit, setUnit] = useState(0);
  const add = () => {
    if (!name.trim() || qty <= 0) return;
    onChange([...items, { name: name.trim(), qty, unit }]);
    setName("");
    setQty(1);
    setUnit(0);
  };
  return (
    <div className="space-y-2">
      <GroupLabel>Custom work line items</GroupLabel>
      <div className="grid items-end gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <Field label="Item name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Qty">
          <NumberInput value={qty} onChange={setQty} />
        </Field>
        <Field label="Cost per unit ($)">
          <NumberInput value={unit} step={5} onChange={setUnit} />
        </Field>
        <button
          type="button"
          onClick={add}
          className="rounded-sm bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Add line item
        </button>
      </div>
      {items.length > 0 && (
        <ul className="divide-y divide-border rounded-sm border border-border text-sm">
          {items.map((i, idx) => (
            <li key={idx} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2">
              <span className="min-w-0 truncate">{i.qty} × {i.name}</span>
              <span className="font-semibold">{money(i.qty * i.unit)}</span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, j) => j !== idx))}
                className="text-xs font-semibold text-destructive hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
