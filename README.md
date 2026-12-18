# Pie Solar invoice & quote builder

**Live tool:** `site/index.html`, deployed to https://piesolar.com/tools/invoice/ by `.github/workflows/deploy.yml` on every push to `main` that touches `site/`.
It needs repository secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` (same cPanel FTP account as `piesolar-site`) and `INVOICE_SYNC_KEY`, the passphrase for price-list sync.

- One self-contained page that uses the site's shared header and `/assets/style.css`, so it sits inside piesolar.com like the other tools.
- Sections (Service & Panels, Circuits & Devices, Lighting, Cameras/Network, Solar PV, Ground Mount, Battery & Backup, Labor/Travel/Job Costs, Other), each with a drop list of saved items and prices (`DEFAULT_CATALOG` near the top of the script). Edit that list to change default items and prices.
- Live sync: `site/api.php` stores the price list and presets in `~/pie-invoice-data/` on the host (last 30 versions in `history/`). Each device connects once with the INVOICE_SYNC_KEY passphrase; changes save automatically, other devices pick them up on focus and every minute, and edits made on two devices at once are merged.
- Price list panel: the master list. Add any item to the job, edit its description, price or unit, remove it (built-ins can be restored), or add new items per section. Saved in the browser; Export / Import moves it between devices. Built-in defaults live in `DEFAULT_CATALOG`.
- Presets (`DEFAULT_KITS`): bundles like Rough-in, Final trim, Solar install and Battery install that add many items at once, priced from the Price list. Editable: quantities, add/remove/reorder items, rename, duplicate, delete, or save a job's items as a new preset.
- Long jobs switch to a compact layout automatically (over 18 lines), with page numbers and the document number in the page footer.
- Each section prints every item or one summary line. Items with no price print as "Included".
- Numbers are built from the date and job address (`PIE-YYMMDD-house#`, `-2` for a second job the same day) unless typed in.
- Job files save as `NUMBER_Type_Customer_Address.json` with a readable `summary` block at the top. Older Lovable blueprints open too.
- Save PDF uses the browser's print window (Save as PDF), so the text is real and searchable.
- The draft autosaves in the browser (localStorage).

The original Lovable app (`src/`, `tests/`) is kept unchanged below for reference.

---

# Solar Invoice Pro

Create a professional, production-ready React-based Electrical, Solar, and Battery Invoice & Estimate Automation Suite. The user interface must utilize Tailwind CSS and look exactly like the clean corporate styling of 'PIE SOLAR, LLC'.

### 1. Brand Identity & Header Architecture
- Header Styling: Replicate PIE SOLAR, LLC layout. 
- Contact Card Block: PIE SOLAR, LLC | 4612 S Mooney Blvd #322, Visalia, CA 93277 | 559-797-6935 | joseph@piesolar.com.
- Logo: Render a sharp, vector-rendered solar-and-battery emblem utilizing clean green and blue tech colors.
- Tracking metadata: Top right must feature an auto-updating Date input and a unique Invoice ID Generator.
- Client Information Section: Include clear, bordered form text fields labeled "INVOICE FOR" capturing Customer Name, Physical Project Site Address, Billing Address, Phone, and Email.

### 2. Job Workspace Modules & Variable Pricing Logic
Provide clean workspace tab selectors. Enabling a workspace populates a clean form with specialized question paths that auto-inject itemized rows into the main invoice table:

#### MODULE A: GENERAL ELECTRICAL CONTRACTING (ROUGH-IN / TRIM)
- Inputs: Structure Square Footage (Default rate: $9.00/sq. ft.), State (Default: CA).
- Wire Roll Selector Checkboxes: (14/2, 14/3, 12/2, 12/3, 10/2, 10/3, 6/3 Romex). Checking a roll reveals a Quantity input multiplying regional Home Depot CA average material rates.
- Panel Upgrades: Checkbox for Main Panel Upgrade (Options: 200A Solar-Ready with 225A Bus at $3,500 base; 125A Subpanels). 
- Breaker Tally Tool: Numeric inputs for 2-Pole 15A ($18.24), 2-Pole 20A ($18.24), 2-Pole 30A ($18.24), 2-Pole 50A ($18.24), and 2-Pole 60A Feeder Breakers ($18.24).
- Smart Trims: Numeric counts for Can Lights ($25), Title 24 Dimmer/Motion Controls ($35), Humidity Sensors ($85).

#### MODULE B: ADVANCED SUNPOWER PHOTOVOLTAIC (PV) PACKAGES
- Panel Model Dropdown: Select either **Sunpower 360W Modules** or **Sunpower 420W Modules**.
- Core Calculators: Input Quantity of Panels. Automatically calculate System Size: (Qty × Module Wattage) / 1000 = Total kW DC.
- Base Pricing Engine: Initialize base cost field at a default of **$3.25 per Watt**. Total Base Solar Cost = Total Watts DC × Price Per Watt.
- Structural & Pathway Cost Adders:
  - Racking Type Dropdown: Options include "Composition Shingle Roof Mounts" (Base), "Tile Roof Replacement Hooks" (+$15.00/mount adder), or "Engineered Ground Mount Array Frame" (Triggers a customizable flat-rate site development adder field).
  - Wire Management Path: Toggle for "Attic Wire Pull (Per Foot)" or "Exterior Underground Trenching (Per Foot)". If Trenching is active, expose a "Trenching Cost Per Foot" field to multiply by total linear distance.

#### MODULE C: ENERGY STORAGE SYSTEMS (ESS) & SIGENERGY AUTOMATION
- Core Battery Unit: Hardcode the baseline option for **SigEnergy 9.04 kWh Battery Modules**.
- Sizing Selector: Step counter for adding physical modular battery blocks (9.04 kWh increments).
- Precise Sliding Pricing Scale Engine: 
  - If System Capacity is exactly **9.04 kWh** (1 Block), set rate to **$1,200 per kWh**.
  - If System Capacity is exactly **18.08 kWh** (2 Blocks), set rate to **$1,100 per kWh**.
  - If System Capacity is exactly **27.00 kWh** (3 Blocks), set rate to **$1,000 per kWh**.
  - If System Capacity is exactly **36.00 kWh** (4 Blocks), set rate to **$900 per kWh**.
  - If System Capacity is **45.00 kWh or greater** (5+ Blocks), set rate to **$800 per kWh**.
  - Calculation Rule: Gross Battery Module Cost = Total Installed Capacity (kWh) × Tier-Specific Rate.
- Smart Gateway Infrastructure: Automatically list line entries for the **SigEnergy SigenStor Controller/Inverter** and the smart transfer **Sigen Energy Gateway (LoadHub)**.
- Load Management Configurator: Toggle for "Critical Load Backup Subpanel with Breakers" ($1,580–$2,580 adjustable).
- Smart Relay System: Multi-input configuration array allowing the user to add up to 6 custom-programmed smart circuit lines managed by the LoadHub gateway relays.

### 3. Financial Balancing & Overrides
- **Agreed Contract Price Lock:** Provide an overall input field labeled "Agreed Contract Target Price". If the dynamic calculator's math adds up higher than this manual entry, the application must run a real-time subtraction and auto-generate a custom negative row on the invoice labeled: `Agreed Price Contract Adjustment / Discount` to make the final balance match your verbal agreement precisely.
- **Referral / Loyal Customer Modifiers:** Include a percentage-off sliding toggle (0% to 20%) that cleanly deducts from the dynamic subtotal before displaying the gross total.
- **Draw Schedule Splitter:** A single toggle to generate a breakdown footer detailing a Milestone 1 Draw (60% Due at Rough-In/Delivery Approval) and Milestone 2 Draw (40% Due at Final Utility Permission To Operate).

### 4. Output Architecture (The Billing Grid)
Generate an itemized billing grid with structural columns matching: `| QTY | DESCRIPTION | UNIT COST | TOTAL |`.
Automatically map items into organized section headers depending on which modules are currently activated by the user:
- `[PHASE 1: INDUSTRIAL DISTRIBUTION INFRASTRUCTURE & MAIN GEAR]`
- `[PHASE 2: DETAILED ROUGH-IN BRANCH WIRE ROLLS & MATERIALS]`
- `[PHASE 3: FINAL TRIM, AUTOMATION, & CA CODE COMPLIANCE]`
- `[PHASE 4: SOLAR GENERATION & INVERTER INFRASTRUCTURE]`
- `[PHASE 5: ENERGY STORAGE SYSTEM (ESS) & CRITICAL BACKUP]`

### 5. Data Sovereignty & Portability Controls
- **Vector PDF Generator:** Embed a prominent primary button labeled "Export Clean Invoice PDF" using `html2pdf.js` or `jspdf` to convert the view into a perfectly padded, formal corporate sheet for immediate client handoff.
- **JSON Save State System:** Create a button labeled "Save Blueprint File". This must compile all active state variables, customer forms, toggled inputs, quantities, and target discounts into a microscopic, clean `.json` file download.
- **Instant Drag-and-Drop Loader:** Place an upload drop zone at the top of the app workspace. Dropping or selecting a previously saved PIE Solar `.json` file will instantly re-fill the application fields, allowing for quick, single-click client layout modifications, job duplication, or revision changes.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://invoicepiesolar.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9ead55a9-b35a-4b1c-8660-89f8389debe7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
