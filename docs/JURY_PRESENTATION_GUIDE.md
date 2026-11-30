# Jury Presentation Guide & Live Demo Script
**KAZAN Menswear — Made in Türkiye | B2B Export Company & Digital ERP/CRM System**  
**Recommended Duration:** 10–12 minutes (6 min slides + 4 min live system demo + Q&A)

---

## Part 1: Slide-by-Slide Presentation Outline (10 Slides)

1. **Slide 1 — Title & Team**
   - *KAZAN Menswear — Made in Türkiye: B2B Woven Suit Export to East & Central Africa*
   - Group 11: Mohamed Abdellahi Blal · Abdul Kudus · Zeeshan Haider · Abdul Nafi.
   - Show the official KAZAN crest & flagship storefront visual (`public/images/kazan-storefront.jpg`).
2. **Slide 2 — The Market Opportunity (27 African Countries)**
   - UN sub-regions: 18 East African + 9 Central African countries.
   - Market reality: China holds 90%+ of HS 6203 volume, while Türkiye is present in small volumes — creating a high-margin **Mid-to-Upper segment** opening between low-quality imports/*mitumba* and overpriced European luxury.
3. **Slide 3 — Data-Driven Selection: Top 4 Target Countries**
   - **Tanzania** ($88.9M HS 6203 imports · EAC hub), **Kenya** ($13.1M · Türkiye #1 in synthetic suits · EAC), **Gabon** ($3.01M · ~5.6% Turkish share · Upper segment · CEMAC), **Cameroon** (~$1.85M · Bilingual CEMAC modern retail hub).
   - **DR Congo** (≥$7.6M) as primary alternative (high volume + *La Sape*, entered only with vetted local partners & 100% USD L/C due to customs/FX risk).
4. **Slide 4 — Product Strategy: Climate-Matched Tailoring**
   - 3 HS-classified collections: **Classic Wool (`6203.11`)**, **Tropical Business (`6203.12` — High Volume)**, **Ceremony & Blend (`6203.19`)**.
   - Highlight the GSM adaptation: `190–260 gsm` vs. `340+ gsm` European winter wool, plus 30°C easy-care half-lined specs for humid coastal cities (Dar es Salaam, Mombasa, Douala) vs. structured wool blends for Nairobi highlands and Libreville AC offices.
5. **Slide 5 — Buying Culture, Seasonality & Trade Blocs**
   - Buying frequency: young executives (1–2 suits/yr), grooms (8–12 weeks before wedding), December wedding peak in Kenya/Tanzania, dual peaks (Dec–Jan & Jun–Sep) in Gabon/Cameroon, and year-round *La Sape* in Congo.
   - Language edge (EN/FR/SW/LN) + **AfCFTA / EAC / CEMAC** hub distribution.
6. **Slide 6 — B2B Commercial & Export Operations Model**
   - EU 46–60 full runs, MOQ 50–100, 3–4 week lead time, Branded + Private Label/OEM, FOB Istanbul/Mersin & CIF Mombasa/Dar es Salaam/Libreville/Douala, L/C & T/T.
7. **Slide 7 — Digital Transformation: Why We Built Our Own Platform**
   - Traditional textile exporters rely on scattered PDFs and WhatsApp chats.
   - KAZAN built a unified **8-Language B2B Storefront + Enterprise ERP/CRM** connecting buyers directly to Istanbul production, inventory, and customs compliance.
8. **Slide 8 — System Architecture (Show Mermaid Diagram)**
   - Next.js 16 + TypeScript + Tailwind v4 (RTL-native) + Recharts + Prisma ORM + PostgreSQL (with automatic Demo/Seed fallback) + HMAC-SHA256 Role-Based Auth.
9. **Slide 9 — Live System Demonstration** *(See 4-Minute Demo Script below)*
10. **Slide 10 — Financial Impact, Roadmap & Q&A**
    - Scalable to 27 AfCFTA markets, private-label growth, direct ERP-to-customs automation.

---

## Part 2: 4-Minute Live Demo Script (Step-by-Step)

### Minute 1 — Multilingual B2B Storefront (`/en`)
1. Open `/en` and highlight the editorial luxury lookbook & explicit scope (no knitwear/separates/*mitumba*).
2. Click the **Language Switcher** in the navbar → switch to **Türkçe (`/tr`)**, **Français (`/fr`)**, and **العربية (`/ar`)** — point out how the entire layout mirrors seamlessly into RTL with Arabic `Cairo` typography.
3. Switch back to `/en`, scroll to **Collections**, filter by `HS 6203.12`, click a color swatch (e.g., *Royal Blue*), click **Technical Spec Sheet** to show the EU 46–60 size chart, and click **Add to B2B Quote**.

### Minute 2 — Climate Gauge, Logistics & Live RFQ Submission
4. Scroll to **Climate & Positioning** → click between *Tropical Business (190–210 gsm)* and *Classic Wool (240–260 gsm)* on the interactive GSM gauge vs. `340+ gsm` winter wool.
5. Scroll to **Export Logistics** → click **Mombasa**, **Dar es Salaam**, **Libreville / Owendo**, and **Douala** to show the EAC & CEMAC corridors.
6. In the **RFQ Estimator**, submit a sample order (e.g., 200 suits) → show the instant Reference ID (`KZN-RFQ-...`), carton count (`20 cartons`), and 3–4 week ready window. *(Mention that this RFQ automatically flowed into the Admin CRM!)*

### Minute 3 — Executive ERP Login & Dashboard (`/admin/login` → `/admin/dashboard`)
7. Navigate to `/admin` → show automatic redirect to `/admin/login`.
8. Click **Director (Super Admin)** autofill (`director@kazanmenswear.com` / `Kazan@2026!Dir`) and sign in.
9. On `/admin/dashboard`:
   - Toggle **EN / TR** and switch currency **$ USD → € EUR → ₺ TRY** in the topbar to show live conversion.
   - Show the 3 Recharts graphs and scroll down to the **Target Market Intelligence Matrix** (Tanzania, Kenya, Gabon, Cameroon, DR Congo).

### Minute 4 — Orders, Inventory, Manufacturing Kanban & DB Health
10. Open `/admin/orders` → click **Details** on an order to open the slide-out drawer with the **EU 46–60 size matrix**, OEM specs, and click **Approve Production** (watch it schedule a cutting batch!).
11. Open `/admin/manufacturing` → click **Advance** on a batch to move it live across *Kesimhane → Dikimhane → Ütü & Paket → QC → Export Packaging*.
12. Open `/admin/crm` → show that the RFQ submitted in Minute 2 is already sitting in **New RFQ** in the Lead Pipeline!
13. Finish at `/admin/settings#database` → click **Test DB Connection** to explain the pluggable PostgreSQL/Prisma architecture and automatic Demo/Seed fallback.

---

## Part 3: Default Demo Accounts (Keep Handy for Jury)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Director of Export Operations** | `director@kazanmenswear.com` | `Kazan@2026!Dir` |
| **Export Manager** | `export@kazanmenswear.com` | `Kazan@2026!Exp` |
| **Warehouse & Logistics Lead** | `warehouse@kazanmenswear.com` | `Kazan@2026!Whs` |
| **Tailoring Foreman & QC Lead** | `production@kazanmenswear.com` | `Kazan@2026!Prd` |

---

## Part 4: Anticipated Jury Questions & Strong Answers

1. **Q: Why did you choose Tanzania, Kenya, Gabon, and Cameroon instead of Ethiopia or DR Congo?**
   - **A:** Our decision is strictly data-driven. Tanzania is the largest HS 6203 importer ($88.9M), Kenya ($13.1M) already ranks Türkiye #1 in synthetic suits, Gabon ($3.01M) has high purchasing power with ~5.6% Turkish market share, and Cameroon is the bilingual CEMAC modern-retail hub. DR Congo has high volume (≥$7.6M) and *La Sape* demand, so it is our **primary alternative**, but high customs fees, 80% USD dollarization, and logistics risk require vetted local partners and 100% confirmed L/C.
2. **Q: How do you compete with China when China holds 90%+ of the market?**
   - **A:** We do not compete on bottom-tier price. China dominates budget mass volume, while European brands are prohibitively expensive. KAZAN owns the **Mid-to-Upper gap**: Turkish tailoring consistency, exact EU 46–60 sizing, climate-engineered `190–260 gsm` fabrics (including 30°C easy-care options), low MOQ (50–100), and fast 3–4 week lead times from Istanbul/Mersin.
3. **Q: Türkiye has no Free Trade Agreement with these countries — how do you handle tariffs?**
   - **A:** All four priority countries are members of **AfCFTA** and belong to **EAC** (Kenya, Tanzania) or **CEMAC** (Gabon, Cameroon). By shipping full containers into these regional hubs with verified ITC Trade Map HS 2022 (`6203.11/.12/.19`) and T.C. Ministry of Trade GTİP documentation, our distributors can move goods seamlessly across neighbouring member states.
4. **Q: Does the ERP actually use a real database, or is it only static mock data?**
   - **A:** It has a complete 11-table **PostgreSQL + Prisma ORM** relational schema (`prisma/schema.prisma`) and seed script (`prisma/seed.ts`) reading `DATABASE_URL` server-side. When PostgreSQL is attached, every order, stock adjustment, Kanban move, RFQ, and login persists directly to Postgres; when running offline or in a live jury demo without a database server, it automatically falls back to an interactive in-memory seed store so the system never crashes.
5. **Q: How is the admin panel secured?**
   - **A:** All `/admin/*` routes are guarded at the edge via Next.js `proxy.ts`. Passwords are hashed with salted `scrypt` (timing-safe comparison), sessions use HMAC-SHA256 signed `HttpOnly` cookies, and `DATABASE_URL` is strictly server-side and never exposed to the browser bundle.
