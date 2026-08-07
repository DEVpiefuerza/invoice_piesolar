import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  buildLineItems,
  computeTotals,
  initialState,
  money,
  newInvoiceId,
  type InvoiceState,
} from "@/lib/pricing";
import { BatteryModule, ElectricalModule, SolarModule } from "@/components/invoice/Modules";
import { InvoiceSheet } from "@/components/invoice/InvoiceSheet";
import { Check, Field, NumberInput, TextInput } from "@/components/invoice/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PIE Solar Invoice & Estimate Suite | Electrical, Solar, Battery" },
      {
        name: "description",
        content:
          "Build itemized electrical, SunPower PV, and SigEnergy storage estimates with live pricing, contract price locking, PDF export, and JSON blueprints.",
      },
      { property: "og:title", content: "PIE Solar Invoice & Estimate Suite" },
      {
        property: "og:description",
        content:
          "Automated itemized invoicing for electrical rough-in, SunPower solar, and SigEnergy battery storage projects.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [state, setState] = useState<InvoiceState>(initialState);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const patch = useCallback(
    <K extends keyof InvoiceState>(key: K, value: Partial<InvoiceState[K]>) =>
      setState((s) => ({ ...s, [key]: { ...(s[key] as object), ...value } })),
    [],
  );

  const items = useMemo(() => buildLineItems(state), [state]);
  const totals = useMemo(() => computeTotals(state, items), [state, items]);

  const exportPdf = async () => {
    if (!sheetRef.current) return;
    const html2pdf = (await import("html2pdf.js")).default;
    await html2pdf()
      .set({
        margin: 0.4,
        filename: `${state.meta.invoiceId}-${state.client.name || "PIE-Solar"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      })
      .from(sheetRef.current)
      .save();
  };

  const saveBlueprint = () => {
    const blob = new Blob([JSON.stringify(state)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${state.meta.invoiceId}-blueprint.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const loadFile = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setState({ ...initialState(), ...parsed });
      } catch {
        alert("That file is not a valid PIE Solar blueprint.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <header className="no-print flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight text-[var(--brand-blue)]">
              PIE Solar Invoice &amp; Estimate Automation Suite
            </h1>
            <p className="text-sm text-muted-foreground">Electrical · SunPower PV · SigEnergy storage</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportPdf}
              className="rounded-sm bg-[var(--brand-blue)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Export Clean Invoice PDF
            </button>
            <button
              onClick={saveBlueprint}
              className="rounded-sm bg-[var(--brand-green)] px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Save Blueprint File
            </button>
          </div>
        </header>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            loadFile(e.dataTransfer.files?.[0]);
          }}
          className={`no-print block cursor-pointer rounded-sm border-2 border-dashed px-4 py-5 text-center text-sm transition-colors ${
            dragging ? "border-[var(--brand-green)] bg-secondary" : "border-border text-muted-foreground"
          }`}
        >
          <input type="file" accept="application/json" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
          Drop a saved PIE Solar <span className="font-semibold">.json</span> blueprint here, or click to browse
        </label>

        {/* Tracking + client */}
        <section className="no-print grid gap-4 rounded-sm border border-border bg-card p-4 sm:grid-cols-3">
          <Field label="Invoice title">
            <TextInput value={state.meta.title} onChange={(e) => patch("meta", { title: e.target.value })} />
          </Field>
          <Field label="Date">
            <TextInput type="date" value={state.meta.date} onChange={(e) => patch("meta", { date: e.target.value })} />
          </Field>
          <Field label="Invoice ID">
            <div className="flex gap-2">
              <TextInput value={state.meta.invoiceId} onChange={(e) => patch("meta", { invoiceId: e.target.value })} />
              <button
                onClick={() => patch("meta", { invoiceId: newInvoiceId() })}
                className="shrink-0 rounded-sm border border-border px-3 text-xs font-semibold hover:bg-secondary"
              >
                Generate
              </button>
            </div>
          </Field>
          <Field label="Customer name" className="sm:col-span-3">
            <TextInput value={state.client.name} onChange={(e) => patch("client", { name: e.target.value })} />
          </Field>
          <Field label="Project site address">
            <TextInput value={state.client.siteAddress} onChange={(e) => patch("client", { siteAddress: e.target.value })} />
          </Field>
          <Field label="Billing address">
            <TextInput value={state.client.billingAddress} onChange={(e) => patch("client", { billingAddress: e.target.value })} />
          </Field>
          <Field label="Phone">
            <TextInput value={state.client.phone} onChange={(e) => patch("client", { phone: e.target.value })} />
          </Field>
          <Field label="Email" className="sm:col-span-3">
            <TextInput value={state.client.email} onChange={(e) => patch("client", { email: e.target.value })} />
          </Field>
        </section>

        {/* Module tabs */}
        <div className="no-print flex flex-wrap gap-2">
          {(
            [
              ["electrical", "General Electrical"],
              ["solar", "Solar PV"],
              ["battery", "Energy Storage"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => patch("active", { [k]: !state.active[k] })}
              className={`rounded-sm border px-4 py-2 text-sm font-semibold transition-colors ${
                state.active[k]
                  ? "border-[var(--brand-blue)] bg-[var(--brand-blue)] text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="no-print space-y-6">
          {state.active.electrical && <ElectricalModule v={state.electrical} on={(p) => patch("electrical", p)} />}
          {state.active.solar && <SolarModule v={state.solar} on={(p) => patch("solar", p)} />}
          {state.active.battery && <BatteryModule v={state.battery} on={(p) => patch("battery", p)} />}
        </div>

        {/* Financial controls */}
        <section className="no-print grid gap-5 rounded-sm border border-border bg-card p-4 sm:grid-cols-3">
          <Field label="Agreed contract target price ($)">
            <NumberInput value={state.finance.targetPrice} step={100} onChange={(n) => patch("finance", { targetPrice: n })} />
          </Field>
          <Field label={`Referral / loyalty discount — ${state.finance.discountPct}%`}>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={state.finance.discountPct}
              onChange={(e) => patch("finance", { discountPct: Number(e.target.value) })}
              className="w-full accent-[var(--brand-green)]"
            />
          </Field>
          <div className="flex items-end">
            <Check
              checked={state.finance.drawSchedule}
              onChange={(b) => patch("finance", { drawSchedule: b })}
              label="Show 60 / 40 draw schedule"
            />
          </div>
          <p className="text-sm text-muted-foreground sm:col-span-3">
            Running total: <span className="font-bold text-foreground">{money(totals.total)}</span>
            {totals.adjustment !== 0 && (
              <> · contract adjustment applied: <span className="font-semibold">{money(totals.adjustment)}</span></>
            )}
          </p>
        </section>

        <div ref={sheetRef} className="overflow-hidden rounded-sm border border-border shadow-sm">
          <InvoiceSheet state={state} items={items} totals={totals} />
        </div>
      </div>
    </main>
  );
}
