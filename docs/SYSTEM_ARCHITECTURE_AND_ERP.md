# KAZAN Menswear — Digital Platform & Enterprise ERP/CRM Architecture
**Technical Documentation for Jury Review**

---

## 1. System Overview
KAZAN Menswear operates an integrated **two-tier web platform** built on a single modern codebase:
1. **Multilingual B2B Export Storefront (`/[locale]`)** — Customer-facing digital showroom in **8 languages** tailored to East & Central African buyers, enabling catalog discovery, fabric/climate comparison, technical spec inspection, and instant RFQ & carton estimation.
2. **Executive B2B ERP & CRM Admin Platform (`/admin/*`)** — Role-protected internal command center for managing B2B purchase orders, EU 46–60 size matrices, HS 2022 warehouse stock & raw fabric reserves, 5-stage Istanbul tailoring production, African distributor CRM, maritime logistics, and customs documentation.

```mermaid
flowchart LR
  Buyer["African B2B Buyer (8 Languages)"] --> Store["Public Storefront (/[locale])"]
  Store -->|"POST /api/rfq"| API["Next.js App Router API Layer"]
  Staff["Istanbul Export Team (4 RBAC Roles)"] -->|"HMAC-SHA256 Auth"| Admin["Enterprise ERP/CRM (/admin/*)"]
  Admin -->|"Orders · Inventory · Kanban · CRM · Logistics"| API
  API --> StoreLayer["Pluggable Data Layer (erp-store.ts)"]
  StoreLayer -->|"Primary (DATABASE_URL)"| PG["PostgreSQL + Prisma ORM"]
  StoreLayer -->|"Auto Fallback"| Demo["Interactive Seed / Demo Store"]
```

---

## 2. Technology Stack
- **Framework:** Next.js 16 (App Router) with strict TypeScript (`src/` directory).
- **Styling & RTL:** Tailwind CSS v4 using logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) so Arabic (`dir="rtl"`) mirrors automatically.
- **Typography (`next/font/google`):** `Playfair_Display` (editorial headings), `Plus_Jakarta_Sans` (UI), `Cairo` (Arabic script), `Noto_Sans_Ethiopic` (Amharic script).
- **Motion & Data Visualization:** `framer-motion`, `lucide-react`, `recharts`.
- **Database & ORM:** PostgreSQL via Prisma ORM (`prisma/schema.prisma`), with automatic fallback to deterministic seed data when `DATABASE_URL` is unset or unreachable.
- **Authentication:** Salted `scrypt` password hashing + HMAC-SHA256 signed `HttpOnly` session cookies (`kazan_admin_session`) enforced in `src/proxy.ts`.

---

## 3. Public B2B Storefront Features (`/[locale]`)
- **8 Supported Locales:**
  - `en` English · `tr` Türkçe · `fr` Français (Gabon, Cameroon, DRC, Congo) · `ar` العربية (automatic RTL + `Cairo`) · `sw` Kiswahili (Kenya, Tanzania) · `am` አማርኛ (Ethiopia) · `so` Soomaali · `ln` Lingála (DR Congo & Congo-Brazzaville).
- **Hero & Brand Identity:** Official KAZAN crest, Istanbul flagship storefront backdrop, explicit product scope & exclusions, and B2B trade metrics bar.
- **Interactive Catalog (`CatalogSection.tsx`):**
  - Filter by HS 2022 code (`All`, `6203.11`, `6203.12`, `6203.19`).
  - Studio lookbook photography for all 3 collections.
  - Interactive color swatches that update the live swatch badge and carry the selected color into **Add to B2B Quote**.
  - **Technical Spec Sheet Modal:** HS 2022 classification, exact GSM, lining type, MOQ, lead time, and full **EU 46–60 size chart**.
- **Climate & Positioning (`ClimateAndPositioning.tsx`):**
  - Interactive **GSM Fabric Weight Gauge** (`190–260 gsm` vs. `340+ gsm` winter wool).
  - Mid-to-Upper Positioning Matrix comparing KAZAN vs. Budget Chinese Imports, *Mitumba*, and European Luxury.
- **Logistics & RFQ Estimator (`LogisticsSection.tsx` & `RFQCalculator.tsx`):**
  - Türkiye loading ports (Istanbul, Mersin) to the 4 core African gateways (Mombasa, Dar es Salaam, Libreville/Owendo, Douala).
  - Real-time carton estimator (`10 suits / carton`), 3–4 week ready-date window, and `POST /api/rfq` submission that returns a reference ID (`KZN-RFQ-...`) **and automatically logs the inquiry into the Admin CRM Lead Pipeline**.

---

## 4. Enterprise ERP & CRM Modules (`/admin/*`)

| Module Route | Operational Purpose | Key Interactive Capabilities |
| :--- | :--- | :--- |
| `/admin/login` | Role-based authentication | Email/password login, HMAC-SHA256 `HttpOnly` cookie, 1-click autofill for 4 demo roles |
| `/admin/dashboard` | Executive KPI command center | Revenue/Batch/Client/RFQ sparkline KPIs, 3 Recharts charts, Live Activity Feed, **Target Market Intelligence Matrix** |
| `/admin/orders` | B2B Purchase Orders & Quotes | Status filters, slide-out **EU 46–60 size matrix**, OEM/L/C tracking, Generate Proforma, Approve Production Run, Export Packing List, Edit/Create Quote |
| `/admin/inventory` | Warehouse & HS 2022 Stock ERP | Finished stock matrix (`6203.11/.12/.19`), Raw Materials & Trims, **Low Fabric Alert** banner, Receive Stock / Add Batch modal |
| `/admin/manufacturing` | Istanbul Tailoring Kanban | 5 stages (*Kesimhane → Dikimhane → Ütü & Paket → Kalite Kontrol → Export Packaging*), QC pass rate (99.4%+), lead time (24d vs 28d), move/create batches |
| `/admin/crm` | African Distributors & Pipeline | 6-stage Lead Pipeline, segmented Client Directory (`PLATINUM`/`GOLD`/`SILVER`), Buyer Interaction & Swatch Logger |
| `/admin/logistics` | Maritime & Customs Vault | Container tracking (Istanbul/Mersin → Mombasa/Dar es Salaam/Libreville/Douala), Packing Lists, COO, B/L, EUR.1, GTİP 6203 declarations |
| `/admin/settings` | DB Health, Integrations & RBAC | Live PostgreSQL health check & table counts, Sync/Seed button, MOQ/Incoterm/GTİP defaults, 4 Team Roles, Audit Trail |

- **Global Controls in Topbar:** Bilingual **EN / TR** toggle, Live Multi-Currency converter (**$ USD / € EUR / ₺ TRY**), Global Search, Export Alerts bell, and live DB Status badge (**PostgreSQL Connected** vs. **Demo / Seed Mode**).

---

## 5. Relational Database Schema (`prisma/schema.prisma`)
11 normalized PostgreSQL tables:
`Product` · `MaterialItem` · `Client` · `Lead` · `Order` · `ProductionBatch` · `Shipment` · `ExportDoc` · `IntegrationConfig` · `User` · `AuditLog`.

### Local & Production Setup
```bash
# 1. Install dependencies
npm install

# 2. Optional: configure PostgreSQL in .env.local
# DATABASE_URL="postgresql://user:pass@host:5432/kazan_erp?sslmode=require"
# npx prisma db push && npx prisma db seed

# 3. Start development server
npm run dev
```
Without `DATABASE_URL`, the entire platform runs immediately in **Demo / Seed Mode** with full interactive state.
