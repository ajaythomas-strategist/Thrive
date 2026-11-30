# THRIVE — Poster & Creative Studio

**Document Status:** Planning Stage 13 (Prompt 13)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Poster & Creative Studio (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [11-html-email-designer.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/11-html-email-designer.md)  
- [12-email-campaign-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/12-email-campaign-management.md)

---

## 1. Business Objective

Provide an integrated, zero-additional-cost **Poster & Creative Studio** inside THRIVE so KVJ Analytics can design, edit, store, brand, reuse, and export marketing creatives in-house—eliminating dependence on paid external design subscriptions or paid AI image APIs.

It supports regular commercial marketing across all KVJ Analytics offerings:
- Online training programmes, College/Institutional training, and Corporate training
- Data Analytics & BI services, Excel automation, Software & technology solutions, and Consulting/project services
- Events, webinars, announcements, newsletters, social media campaigns, and general promotions

---

## 2. Functional Requirements

- **FR-PCS-001:** Provide a genuine **editable canvas studio** storing structured JSON design state (`design_json`) so saved designs reopen with full element/layer editability (never flattened-image-only storage).
- **FR-PCS-002:** Support predefined social, web, email, WhatsApp, and print canvas presets plus custom dimensions.
- **FR-PCS-003:** Provide a categorised, editable Template Library and centrally managed KVJ Analytics Brand Presets.
- **FR-PCS-004:** Reuse the `thrive-assets` Supabase Storage bucket with asset categorisation, search, replacement, and reference-protected archival.
- **FR-PCS-005:** Export designs to high-resolution **PNG** and **JPG/JPEG** in MVP (and **SVG / Print PDF** in Phase 2).
- **FR-PCS-006:** Associate creatives with Marketing Campaigns (Prompt 08) and share safe exported assets with Email Designer/Campaigns (Prompts 11–12).
- **FR-PCS-007:** Enforce Prompt 05 RBAC (`Own Only` default for personal drafts, protected shared templates/brand settings) and audit logging.

---

## 3. User Workflows

1. **Create from Template:** Select preset/category → pick template → edit text, colours, logo, and images → preview at target dimensions → save editable design → export PNG/JPG → link to Marketing Campaign.
2. **Create from Blank Canvas:** Choose format preset (or custom `W × H`) → apply KVJ Brand Preset → add background, shapes, text, and uploaded images → arrange layers & align → save & export.
3. **Duplicate & Reopen:** Open saved design from library → `Duplicate` (or `Edit` if owner) → modify copy/dates for a new batch/event → save as new version/design.

---

## 4. Editor Capabilities

- **Canvas & Objects:** Add, move, resize, rotate, duplicate, and delete Text boxes, Shapes (rectangle, circle, line, badge), Images, Logos, and Backgrounds.
- **Typography & Styling:** Font family (web/system-safe + bundled open-source Google Fonts), font size, weight, colour, alignment, line height, letter spacing, opacity, borders, corner radius, and padding.
- **Layer & Layout Controls:** Layer list (bring forward, send backward, lock/hide), multi-select align/distribute, undo/redo history stack, zoom/pan, and guides/grid snapping (Phase 2 for smart snapping).
- **Presets & Aspect Ratios:**

| Preset Name | Dimensions (px) | Aspect Ratio | Export Formats | Intended Use |
| :--- | :--- | :--- | :--- | :--- |
| **Instagram Post** | `1080 × 1080` | 1:1 | PNG, JPG | Social feed promotions |
| **Instagram Story** | `1080 × 1920` | 9:16 | PNG, JPG | Vertical stories & reels covers |
| **Facebook Post** | `1200 × 630` | 1.91:1 | PNG, JPG | FB feed & link share graphics |
| **LinkedIn Post** | `1200 × 1200` / `1200 × 627` | 1:1 / 1.91:1 | PNG, JPG | B2B corporate & training posts |
| **LinkedIn Banner** | `1584 × 396` | 4:1 | PNG, JPG | Company/profile cover banners |
| **WhatsApp Creative** | `1080 × 1080` | 1:1 | JPG, PNG | WhatsApp status & `wa.me` sharing |
| **Email Banner** | `600 × 250` | 2.4:1 | PNG, JPG | Header banners for Prompt 11/12 |
| **Website Promo Banner** | `1200 × 400` | 3:1 | PNG, JPG, SVG | Website / Prompt 14 landing pages |
| **Digital Poster** | `1080 × 1350` | 4:5 | PNG, JPG | Event & workshop flyers |
| **A4 Print** | `2480 × 3508` *(300 DPI)* | 1:1.414 | PDF, PNG, JPG | Printable brochures & flyers |
| **Custom Dimensions** | User-defined *(capped)* | Custom | PNG, JPG | Ad-hoc banners |

---

## 5. Template Library

Organised across **13 KVJ Analytics business categories**:
`Training Announcements`, `Course Promotions`, `Workshop Promotions`, `Corporate Training Offers`, `College Training Programmes`, `Analytics & BI Services`, `Excel Automation Services`, `Software & Technology Services`, `Consulting Promotions`, `Events & Webinars`, `Testimonials`, `Business Announcements`, `Social Media Promotional Posts`.

- Selecting a template clones its `design_json` into a new editable `creative_design`.
- Authorised users (Marketing / Super Admin) can publish designs into the shared Template Library (`Personal`, `Team`, or `Organisation-Wide` scope).

---

## 6. Brand Management

Centrally managed by **Super Admin** and **Marketing Team** (`thrive.creative_brand_settings`):
- Official **KVJ Analytics Logo** (primary, light/dark variants)
- Approved Brand Colour Palettes & Typography Presets
- Reusable Contact Details, Website URL, Social Handles, Standard CTA Styles, and Optional Footer Blocks
- One-click "Apply Brand Kit" inside the editor so users never recreate branding manually.

---

## 7. Asset Management

Reuses the Central Database's **`thrive-assets` Supabase Storage bucket**:
- **Separate Poster Upload Limit:** Prompt 11's **2 MB** cap applies to email-safe images only. Poster/print designs require higher-resolution photos and backgrounds; therefore, poster assets use a **5 MB per-file upload limit** (with optional client-side resize/compression before upload) to balance visual quality against Supabase Free-tier storage quotas.
- **Organisation & Reuse:** Categorise (`Logos`, `Backgrounds`, `People/Events`, `Icons/Badges`, `Uploads`), search, replace, and track usage across designs.
- **Reference-Protected Deletion:** An asset referenced by any active `creative_design` or `creative_template` **cannot be hard-deleted**; it is soft-archived (`is_archived = true`) so existing designs never break with missing images.
- **Licensing:** Only user-provided, KVJ-owned, or properly licensed assets permitted; no paid AI image APIs.

---

## 8. Export Requirements

- **MVP:** Client-side high-DPI **PNG** (supporting transparent backgrounds) and **JPG/JPEG** (configurable quality/compression, e.g., 85–95%, smaller file size for WhatsApp/Email).
- **Phase 2:** **SVG** vector export (for shapes/text/SVG logos) and **A4 Print PDF** export (via client-side `jsPDF`).
- **Rendering Fidelity:** Pre-load web fonts before canvas export so exported text matches the editor preview; cap max export scale factor (e.g., `3×` or `3508px` max dimension) to prevent browser memory crashes.

---

## 9. Technology Comparison and Recommendation

| Option | Pros | Cons | Licence / Cost |
| :--- | :--- | :--- | :--- |
| **Fabric.js (v6)** | Built-in `toJSON()` / `loadFromJSON()`, interactive selection/resize/rotate handles, rich `Textbox`, `toDataURL()` PNG/JPG, `toSVG()`. | Imperative canvas API (wrapped cleanly in a React hook/ref). | **MIT (Free / Open-Source)** |
| **Konva.js (`react-konva`)** | Declarative React bindings, fast 2D rendering. | No native rich multi-style text editing or built-in SVG export; requires building custom JSON schema & transformer UX. | **MIT (Free / Open-Source)** |
| **Custom SVG DOM Editor** | Crisp vector scaling, easy CSS styling. | Complex drag/resize/rotate math, inconsistent cross-browser SVG-to-PNG rasterisation with custom fonts. | **Free** (high dev effort) |

**Recommendation:** **Fabric.js (v6, MIT)** for the interactive canvas editor and JSON serialisation, paired with **client-side PNG/JPG export** in MVP and **`jsPDF` (MIT)** for Print PDF in Phase 2. Zero recurring fees, zero vendor lock-in, zero external Canva/AI SaaS dependencies.

---

## 10. Database Conceptual Model

All entities reside exclusively in the **`thrive` schema** of the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.creative_categories` → 13 business categories.
- `thrive.creative_brand_settings` → KVJ logo asset refs, colour palettes, font presets, footer/contact defaults.
- `thrive.creative_assets` → `id`, `file_name`, `storage_path`, `mime_type`, `size_bytes`, `category`, `is_email_safe`, `is_archived`, `uploaded_by`, `created_at`.
- `thrive.creative_templates` → `id`, `name`, `category_id`, `preset_type`, `width_px`, `height_px`, `design_json`, `thumbnail_url`, `visibility_scope`, `status`, `owner_id`.
- `thrive.creative_designs` → `id`, `title`, `template_id` *(nullable)*, `campaign_id` *(nullable FK → Prompt 08)*, `preset_type`, `width_px`, `height_px`, `design_json`, `preview_image_url`, `status` (`draft`/`saved`/`archived`), `owner_id`, `division`, `created_at`, `updated_at`.
- `thrive.creative_design_versions` → `design_id`, `version_number`, `design_json`, `created_by`, `created_at` (Phase 2 restore).

---

## 11. RBAC and Security

- **Permissions (Prompt 05):**
  - *Marketing Team & Super Admin:* Create/edit/delete own & shared designs, publish shared templates, manage `creative_brand_settings` and shared assets.
  - *Sales, Training BD, Project BD:* View/duplicate published templates, create/edit/export their own designs (`Own Only` default).
  - *CEO / Management:* View & export published creatives.
- **Security Controls:** Validate uploaded image MIME types (`PNG`, `JPG`, `WEBP`, sanitised `SVG`—strip `<script>`/`on*` handlers), enforce 5 MB file limit, never execute uploaded code, and serve private assets via authenticated/signed URLs.

---

## 12. Performance Requirements

- Lazy-load Fabric.js editor bundle only on `/creatives/[id]` routes.
- Paginate template and asset libraries (server-side, 20–30 items per page) with lightweight thumbnail previews.
- Cap canvas dimensions (e.g., max `4000 × 4000 px`) and auto-debounce autosave (e.g., every 10–15 seconds or manual save) to avoid excessive DB writes.

---

## 13. MVP / Phase 2 / Future Classification

- **MVP:** Editable Fabric.js canvas (text, shapes, images, logo, basic layers, undo/redo), core format presets, basic Template Library, KVJ Brand Presets, save/reopen/duplicate (`design_json`), `thrive-assets` upload (5 MB cap) with reference-protected archival, PNG/JPG export, Campaign linking (Prompt 08), and RBAC.
- **Phase 2:** Version history & restore, smart alignment guides/snapping, expanded 13-category template library, SVG & A4 Print PDF export, and asset tagging/replacement.
- **Future:** Multi-user real-time co-editing, direct social media API publishing (Meta/LinkedIn, subject to approval), and optional paid AI tools only if approved.

---

## 14. Dependencies
- **Prompt 05 (RBAC):** `Own Only` visibility, shared template/brand governance.
- **Prompt 08 (Marketing Management):** Linking creatives to Campaigns & Marketing Calendar.
- **Prompts 11 & 12 (Email Designer & Campaigns):** Shared `thrive-assets` bucket (keeping 2 MB email-safe distinction vs. 5 MB poster assets) and exporting email banners.

---

## 15. Risks and Limitations
- **Font Rendering Mismatch on Export:** Custom fonts must be loaded in browser before `toDataURL()`; fallback to bundled web fonts avoids OS font differences.
- **Supabase Free Storage Quota:** Large poster assets can consume 1 GB free storage quickly; mitigated by 5 MB cap, JPG compression, and client-side resizing.
- **Email Compatibility:** Exported full-size posters should not be pasted directly as entire emails without Prompt 11's email-safe layout structure.

---

## 16. Acceptance Criteria
1. **AC-PCS-01:** Users can create a design from a blank canvas or template using predefined presets.
2. **AC-PCS-02:** Saved designs reopen with all text, shapes, images, and layers independently editable (`design_json`).
3. **AC-PCS-03:** Users can duplicate and reuse existing designs without altering the original.
4. **AC-PCS-04:** PNG and JPG exports accurately preserve layout, fonts, colours, and transparency (PNG).
5. **AC-PCS-05:** KVJ Brand Presets and logo assets can be applied in one click and reused.
6. **AC-PCS-06:** RBAC prevents unauthorised users from editing another user's private designs or shared brand settings.
7. **AC-PCS-07:** Assets referenced by saved designs are archived rather than hard-deleted, preventing broken images.
8. **AC-PCS-08:** All MVP capabilities operate with zero paid external design or AI services.

---

## 17. Unresolved Decisions
1. **Poster Upload Limit:** Confirm **5 MB** per uploaded poster image (vs. 2 MB for email assets) based on Supabase Storage quota verification.
2. **Font Strategy:** Confirm bundling a curated set of 8–10 open-source Google Fonts (e.g., Inter, Poppins, Roboto, Montserrat, Playfair Display) for consistent cross-device export rendering.
3. **PDF Print Export Timing:** Confirm keeping A4 Print PDF (`jsPDF`) in Phase 2 while launching MVP with high-res PNG/JPG.
