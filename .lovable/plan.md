# PIE SOLAR — Invoice & Estimate Automation Suite

A single-page, print-ready estimating tool at `/` styled as a clean corporate PIE SOLAR, LLC document. All state lives in the browser (no backend), with JSON save/load and PDF export.

## Layout

```text
[ Drop a saved .json blueprint here ]
------------------------------------------------
LOGO  PIE SOLAR, LLC                 DATE  [ ]
      4612 S Mooney Blvd #322        INV#  PIE-2026-0001
      Visalia, CA 93277
      559-797-6935 / joseph@piesolar.com
------------------------------------------------
INVOICE FOR: name | site address | billing address | phone | email
------------------------------------------------
[ Electrical ] [ Solar PV ] [ Energy Storage ]   <- toggle modules
   ...active module forms...
------------------------------------------------
QTY | DESCRIPTION | UNIT COST | TOTAL   (grouped by phase)
------------------------------------------------
Subtotal / referral discount / contract adjustment / TOTAL
Draw schedule footer (60% / 40%)
[ Export Clean Invoice PDF ] [ Save Blueprint File ]
```

## Modules

**A. General Electrical** — square footage x $9.00/sq ft (state field, default CA); Romex roll checkboxes each revealing a qty input at fixed CA retail rates — 14/2 $124, 14/3 $165, 12/2 $179, 12/3 $222, 10/2 $308, 10/3 $400 (250 LFT rolls), 6/3 $496 (125 LFT heavy circuit run); main panel upgrade (200A solar-ready / 225A bus, $3,500 base) and 125A subpanels; 2-pole breaker tally (15A/20A/30A/50A/60A feeder at $18.24 each); trim counts for can lights $25, Title 24 dimmer/motion $35, humidity sensors $85.

Phase mapping for the billing grid: Phase 1 takes the 200A main panel, 125A subpanels, 1.25" PVC conduit run, and aerial service drops; Phase 2 groups Romex rolls and heavy construction box quantities; Phase 3 holds 2-pole breaker tallies, can lights, Title 24 dimmers, and humidity sensors; Phase 4 holds SunPower modules, microinverters, combiner/Envoy gateway, and racking adders; Phase 5 groups SigenStor blocks, controller/inverter stack, Sigen Gateway (LoadHub), and the programmable smart circuits.

**B. SunPower PV** — module dropdown (360W / 420W), panel qty, auto kW DC = qty x watts / 1000, price per watt default $3.25; racking dropdown (comp shingle base, tile hooks +$15/mount, ground mount with editable site-development flat adder); wire path toggle attic pull vs trenching with per-foot rate x linear feet.

**C. SigEnergy ESS** — 9.04 kWh block step counter; tiered rate engine (1 block $1,200/kWh, 2 $1,100, 3 $1,000, 4 $900, 5+ $800) applied to total installed capacity; auto line items for SigenStor controller/inverter and Sigen Energy Gateway (LoadHub); critical load backup subpanel toggle with adjustable $1,580–$2,580 value; up to 6 custom smart relay circuit lines with label + price.

## Financial controls

- Referral / loyalty slider 0–20% deducted from the dynamic subtotal.
- "Agreed Contract Target Price": when the computed total exceeds it, a negative row `Agreed Price Contract Adjustment / Discount` is auto-inserted so the final total matches exactly.
- Draw schedule toggle renders a footer with Milestone 1 (60% at rough-in/delivery approval) and Milestone 2 (40% at final PTO).

## Billing grid

Line items are generated from module state and grouped under the phase headers: Phase 1 distribution/main gear, Phase 2 rough-in wire rolls, Phase 3 final trim & CA compliance, Phase 4 solar generation, Phase 5 ESS & critical backup. Empty phases are hidden.

## Save / load / export

- **Save Blueprint File** — serializes the full state to a compact `.json` download named after the invoice ID.
- **Drop zone** — drag-and-drop or click to select a saved `.json`, validated and merged back into state to instantly refill every field.
- **Export Clean Invoice PDF** — `html2pdf.js` over a print-styled invoice sheet (forms hidden, generous padding, letter portrait).

## Technical notes

- Route: rewrite `src/routes/index.tsx` with its own `head()` metadata; UI split into components under `src/components/invoice/`.
- Single `useReducer`/state object in a `useInvoiceState` hook; all pricing math in a pure `src/lib/pricing.ts` so line items and totals derive from state.
- Tailwind v4 tokens added to `src/styles.css`: solar green + tech blue brand colors, tight corporate radii, print styles.
- Logo drawn as inline SVG (sharp at any zoom, green/blue sun-and-battery emblem).
- Invoice ID generated as `PIE-YYYY-XXXX`; date input defaults to today.
- Dependency to add: `html2pdf.js`.
