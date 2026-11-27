import { PHASES, money, type InvoiceState, type LineItem } from "@/lib/pricing";
import { Logo } from "./Logo";

export function InvoiceSheet({
  state,
  items,
  totals,
}: {
  state: InvoiceState;
  items: LineItem[];
  totals: ReturnType<typeof import("@/lib/pricing").computeTotals>;
}) {
  const used = PHASES.filter((p) => items.some((i) => i.phase === p));
  return (
    <div className="bg-card p-10 text-foreground" id="invoice-sheet">
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-4 border-[var(--brand-blue)] pb-5">
        <div className="flex items-start gap-5">
          <Logo className="w-44 shrink-0" />
          <div className="pt-2">
            <p className="text-lg font-black tracking-tight text-[var(--brand-blue)]">PIE SOLAR, LLC</p>
            <p className="text-sm leading-5 text-muted-foreground">
              4612 S Mooney Blvd #322, Visalia, CA 93277
              <br />
              559-797-6935 · joseph@piesolar.com
            </p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-lg font-bold">{state.meta.documentType.toUpperCase()} #{state.meta.invoiceId}</p>
          <p className="text-sm text-muted-foreground">DATE: {state.meta.date}</p>
          <p className="mt-1 max-w-[16rem] text-sm font-medium">{state.meta.title}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-green)]">{state.meta.documentType} For</p>
          <p className="text-base font-semibold">{state.client.name || "—"}</p>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{state.client.siteAddress}</p>
          <p className="text-sm text-muted-foreground">{state.client.phone}</p>
          <p className="text-sm text-muted-foreground">{state.client.email}</p>
        </div>
        {state.client.billingAddress && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-green)]">Billing Address</p>
            <p className="whitespace-pre-line text-sm text-muted-foreground">{state.client.billingAddress}</p>
          </div>
        )}
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="bg-[var(--brand-blue)] text-left text-primary-foreground">
            <th className="w-16 px-3 py-2 font-semibold">QTY</th>
            <th className="px-3 py-2 font-semibold">DESCRIPTION</th>
            <th className="w-32 px-3 py-2 text-right font-semibold">UNIT COST</th>
            <th className="w-32 px-3 py-2 text-right font-semibold">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {used.length === 0 && (
            <tr>
              <td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">
                Activate a workspace module to populate itemized scope.
              </td>
            </tr>
          )}
          {used.map((phase) => (
            <PhaseRows key={phase} phase={phase} items={items.filter((i) => i.phase === phase)} />
          ))}
        </tbody>
      </table>

      <div className="mt-5 flex justify-end">
        <table className="w-full max-w-sm text-sm">
          <tbody>
            <Row label="SUBTOTAL" value={totals.subtotal} />
            {totals.discount !== 0 && <Row label={`Referral / Loyalty Discount (${state.finance.discountPct}%)`} value={totals.discount} />}
            {totals.adjustment !== 0 && <Row label="Agreed Price Contract Adjustment / Discount" value={totals.adjustment} />}
            <tr className="border-t-2 border-[var(--brand-blue)]">
              <td className="py-2 text-base font-black uppercase">Total</td>
              <td className="py-2 text-right text-base font-black">{money(totals.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {state.finance.drawSchedule && (
        <div className="mt-6 rounded-sm border border-border bg-secondary p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-green)]">Draw Schedule</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 text-sm">
            <p>
              <span className="font-semibold">Milestone 1 — {money(totals.draw1)}</span>
              <br />
              60% due at rough-in / equipment delivery approval
            </p>
            <p>
              <span className="font-semibold">Milestone 2 — {money(totals.draw2)}</span>
              <br />
              40% due at final utility Permission To Operate
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground">
        <p>Questions concerning this {state.meta.documentType.toLowerCase()}: Joseph Salazar · 559-797-6935 · joseph@piesolar.com</p>
        <p className="mt-1 font-semibold tracking-widest text-[var(--brand-blue)]">THANK YOU FOR YOUR BUSINESS!</p>
      </div>
    </div>
  );
}

function PhaseRows({ phase, items }: { phase: string; items: LineItem[] }) {
  return (
    <>
      <tr className="bg-secondary">
        <td colSpan={4} className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-blue)]">
          [{phase}]
        </td>
      </tr>
      {items.map((i, idx) => (
        <tr key={idx} className="border-b border-border">
          <td className="px-3 py-1.5">{Number(i.qty.toFixed(2))}</td>
          <td className="px-3 py-1.5">{i.description}</td>
          <td className="px-3 py-1.5 text-right">{money(i.unit)}</td>
          <td className="px-3 py-1.5 text-right font-medium">{money(i.qty * i.unit)}</td>
        </tr>
      ))}
    </>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <tr className="border-b border-border">
      <td className="py-1.5 pr-4 text-muted-foreground">{label}</td>
      <td className="py-1.5 text-right font-medium">{money(value)}</td>
    </tr>
  );
}
