# THRIVE — Custom HTML Landing Page Builder

**Document Status:** Planning Stage 14 (Prompt 14)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Custom HTML Landing Page Builder (`thrive` schema)  
**Primary References:**  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [13-poster-creative-studio.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/13-poster-creative-studio.md)

---

## 1. Business Objective

Provide a self-hosted, zero-additional-cost **Custom HTML Landing Page Builder** inside THRIVE so KVJ Analytics can author, preview, version, and manage high-converting marketing pages without paid website builders or external landing-page SaaS platforms.

It supports both **full-code authoring** (pasting and editing complete HTML/CSS/JavaScript) and **template-based customisation** across all KVJ Analytics commercial lines (Online/Corporate/College Training, Data Analytics & BI, Excel Automation, Software Solutions, Consulting, Workshops/Webinars, and General Campaigns), feeding qualified enquiries into **Prompt 15 (Landing Page Publishing & Lead Capture)**.

---

## 2. Functional Requirements

- **FR-LPB-001:** Create landing pages from a blank project, from a reusable template, or by pasting a complete HTML document.
- **FR-LPB-002:** Edit HTML, CSS, and JavaScript source code without silently stripping or altering user code on save; display clear warnings if any security/compatibility rule flags or blocks an element.
- **FR-LPB-003:** Save drafts, reopen projects with full source fidelity, duplicate existing pages, and maintain **Draft vs. Published** separation.
- **FR-LPB-004:** Preview unpublished drafts across **Desktop**, **Mobile**, and **Tablet** viewports inside a strictly isolated sandbox.
- **FR-LPB-005:** Manage SEO and Open Graph social sharing metadata per landing page.
- **FR-LPB-006:** Reuse `thrive-assets` (Prompt 13) and KVJ Brand Presets without duplicating asset storage systems.
- **FR-LPB-007:** Maintain version snapshots and support restoring previous versions (MVP basic draft/published snapshot; Phase 2 full multi-version history & restore).

---

## 3. Editor Experience & Storage Architecture

### 3.1 Code Editor Capabilities
- Multi-tab source editor (**HTML**, **CSS**, **JavaScript**, plus **Metadata/SEO**), with a `"Paste Full HTML"` import utility that parses `<head>`/`<style>`/`<body>`/`<script>` cleanly into the project—or preserves a unified `raw_full_html` mode if the user prefers single-file editing.
- **Recommended Storage Model:** Store structured fields (`html_source`, `css_source`, `js_source`, `head_extra_html`) alongside `source_mode` (`split_tabs` vs. `single_document`) so users can both paste complete HTML documents seamlessly and edit HTML/CSS/JS cleanly in tabs without losing original formatting.
- **Editor Features:** Syntax highlighting, line numbers, search & replace, code formatting (e.g., Prettier/built-in formatter), basic HTML/CSS/JS syntax error indicators, manual Save + debounced Autosave, unsaved-change navigation warnings, and one-click Refresh Preview alongside Desktop/Tablet/Mobile viewport toggles.

---

## 4. Template System

- **10 Starting Templates:** `Online Training Programme`, `Corporate Training`, `College & Institutional Training`, `Data Analytics & BI Services`, `Excel Automation Services`, `Software & Technology Services`, `Consulting Services`, `Workshop & Webinar`, `Event Registration`, `General Marketing Campaign`.
- **Template Operations:** Preview template, `Use / Duplicate` (clones into a new `Personal` Draft without modifying the shared original), edit all HTML/CSS/JS/metadata, and publish new shared templates (for authorised Marketing/Super Admin users).

---

## 5. Asset Integration

Integrates directly with **Prompt 13 (`thrive-assets` Supabase Storage bucket)**—no duplicate asset system:
- Users can pick existing logos, banners, posters, and icons or upload new static assets (subject to Prompt 13 validation and quota caps).
- **Draft vs. Public Asset Distinction:**
  - *Private Draft Assets:* Stored in private `thrive-assets` paths and served via short-lived signed URLs during authenticated preview.
  - *Published Page Assets:* Marked `is_public_published = true` (or copied/served from a dedicated public-read prefix `public-pages/<page_id>/...`) only when the page is published, ensuring private internal drafts are never exposed publicly.
- Archival protection prevents hard-deleting assets still referenced by active landing pages.

---

## 6. Preview and Sandbox Security

**Critical Requirement:** User-authored HTML, CSS, and JavaScript are **untrusted content** and must **never** execute inside THRIVE's trusted application origin.

- **Sandboxed Preview Architecture:**
  - Preview renders inside `<iframe sandbox="allow-scripts">`—explicitly **omitting** `allow-same-origin`, `allow-top-navigation`, `allow-popups-to-escape-sandbox`, and `allow-forms` (or intercepting form submits cleanly in preview).
  - *Preferred:* Serve preview content from a **separate preview origin/subdomain** (where hosting supports it) or `srcdoc` with `sandbox="allow-scripts"` (which assigns an opaque `null` origin) + strict **Content Security Policy (CSP)** meta/header.
- **Zero Secret Exposure:** Supabase URLs/keys, session cookies, JWTs, and internal API routes are never injected into previewed or published page bundles.
- **External Script & Resource Policy:** Restrict external `<script src>` / `<link>` / `<img>` sources to an Admin-configurable HTTPS allowlist (e.g., approved CDNs like Tailwind CDN, Google Fonts, KVJ domains) or warn clearly when unapproved external scripts are detected.
- **Safe `postMessage` Validation:** If preview resize/console messages are passed from the iframe to the editor UI, validate `event.source === iframe.contentWindow` and strict Zod message schemas (never `eval` or inject HTML from `postMessage`).
- **Trade-off Transparency:** Allowing custom JavaScript gives maximum landing-page flexibility (e.g., interactive calculators, tabs, form UX) at zero SaaS cost, but carries inherent XSS/external-resource risk if improperly isolated—hence strict origin/sandbox separation is non-negotiable. Never silently strip JS without notifying the user.

---

## 7. Draft / Published Version Architecture & Prompt 15 Boundary

### 7.1 Draft vs. Published Separation
- Editing and saving updates only the **Draft** (`draft_version`). The live **Published** version (`published_version`) remains completely unchanged until an authorised user explicitly clicks **Publish**.
- **Unpublish:** Immediately takes the live public page offline without deleting the Draft.
- **Versioning:** Each publish (and manual checkpoint) creates an immutable `landing_page_versions` snapshot for audit and rollback.

### 7.2 Technical Contract with Prompt 15 (Publishing & Lead Capture)
- **Prompt 14 (This Document) Owns:** Page authoring, HTML/CSS/JS storage, templates, asset linking, SEO metadata, sandboxed preview, and draft/version snapshots.
- **Prompt 15 Owns:** Public URL routing/slugs, live publish/unpublish deployment, public form rendering/mapping, lead capture, existing-contact update verification, spam/rate-limit protection, public API security, and CRM Lead attribution.

---

## 8. SEO and Metadata

Editable per page (`thrive.landing_page_metadata`):
- Page `<title>`, Meta Description, Canonical URL, Favicon/Brand Icon
- Open Graph (`og:title`, `og:description`, `og:image`) + live Social Share Preview card
- **Quality Checks:** Basic accessibility/SEO hints (missing `<h1>`, missing `alt` text, missing meta description, viewport meta tag check) and page weight warning.
- *Indexing Note:* Search engine indexing is only possible after Prompt 15 publishes the page to a public URL (never promised for drafts).

---

## 9. Branding

Integrates with **Prompt 13 KVJ Brand Presets**: one-click insertion of the official KVJ Analytics logo, brand colour CSS variables, typography stack, standard header/footer snippets, contact info, and CTA button styles—while letting authors customise freely.

---

## 10. Database Conceptual Model

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.landing_pages` → `id`, `title`, `slug` *(for Prompt 15)*, `campaign_id` *(optional FK → Prompt 08)*, `template_id` *(nullable)*, `source_mode`, `draft_version_id`, `published_version_id`, `status` (`draft`/`published`/`unpublished`/`archived`), `owner_id`, `division`, `created_at`, `updated_at`.
- `thrive.landing_page_versions` → `id`, `landing_page_id`, `version_number`, `html_source`, `css_source`, `js_source`, `head_extra_html`, `is_published_snapshot`, `created_by`, `created_at`.
- `thrive.landing_page_templates` → `id`, `name`, `category`, `description`, `html_source`, `css_source`, `js_source`, `thumbnail_url`, `visibility_scope`, `status`, `owner_id`.
- `thrive.landing_page_assets` → join table linking `landing_page_id` to `thrive.creative_assets` (`asset_id`, `is_public_published`).
- `thrive.landing_page_metadata` → `landing_page_id`, `seo_title`, `meta_description`, `canonical_url`, `og_title`, `og_description`, `og_image_asset_id`, `favicon_asset_id`, `noindex_flag`.

---

## 11. RBAC and Permissions

Following Prompt 05:
- **Marketing Team & Super Admin:** Create/edit/duplicate pages, manage shared templates & branding, Publish/Unpublish pages.
- **Sales, Training BD, Project BD:** View/duplicate published templates; create/edit their own private drafts (`Own Only` default); **cannot** publish live pages or modify shared templates unless explicitly granted `Publish` permission.
- **CEO / Management:** View pages and analytics.

---

## 12. Technology Comparison and Recommendation

| Component | Options Evaluated | Recommendation | Licence & Cost | Why Recommended |
| :--- | :--- | :--- | :--- | :--- |
| **Code Editor** | **CodeMirror 6** vs. Monaco Editor | **CodeMirror 6 (`@uiw/react-codemirror`)** | **MIT ($0)** | Lightweight (~150 KB vs. Monaco's multi-MB bundle), fast mobile/desktop loading, modular HTML/CSS/JS/search extensions. |
| **Preview Sandbox** | Direct DOM render vs. **Sandboxed `<iframe>` + CSP** | **Sandboxed `<iframe>` (`allow-scripts`, no `allow-same-origin`)** | **Web Standard ($0)** | Opaque origin blocks access to THRIVE cookies/tokens/DOM; zero extra cost. |
| **Project Storage** | Raw blob vs. **Structured `html`/`css`/`js` + Version Snapshots** | **Structured Columns in `thrive`** | **Existing DB ($0)** | Preserves exact user code while enabling tabbed editing and full-HTML paste. |

---

## 13. Zero-Cost Feasibility

- **Achievable at $0:** CodeMirror 6 editor, sandboxed preview, `thrive` DB storage, `thrive-assets` reuse, and Next.js hosting.
- **Practical Limits:** Recommend max page source size (e.g., 500 KB HTML+CSS+JS), debounced autosave (e.g., every 15s) to minimise DB writes, and asset size limits (Prompt 13) to protect Supabase Free 1 GB storage and egress quotas.

---

## 14. MVP / Phase 2 / Future Classification

- **MVP:** Full HTML/CSS/JS CodeMirror 6 editor, Paste Complete HTML, save/reopen/duplicate drafts, strict isolated `<iframe sandbox>` preview (Desktop/Mobile), basic 10-category templates, `thrive-assets` integration, KVJ Brand Presets, SEO/OG metadata, Draft/Published version separation, and RBAC.
- **Phase 2:** Full multi-version diff & one-click rollback UI, advanced code linting/diagnostics, Tablet/custom device preview presets, and automated image compression.
- **Future:** Visual drag-and-drop block page builder, A/B testing, and advanced heatmap/scroll analytics.

---

## 15. Risks and Limitations
- **Arbitrary JS / XSS:** Mitigated by opaque-origin `<iframe sandbox>`, strict CSP, separate public serving origin (Prompt 15), and external script allowlist.
- **User Layout Mistakes:** Broken HTML/CSS can break page rendering; mitigated by syntax warnings, Desktop/Mobile preview, and Draft/Published separation.
- **Asset Availability:** Deleting an image breaks live pages; mitigated by Prompt 13 reference-protected soft archival.

---

## 16. Dependencies
- **Prompt 05:** RBAC, `Own Only` draft isolation, Publish permissions.
- **Prompt 08:** Linking Landing Pages to Marketing Campaigns & Calendar.
- **Prompt 13:** `thrive-assets` Storage bucket and KVJ Brand Presets.
- **Prompt 15:** Public URL routing, live publishing, form-to-CRM mapping, spam protection, and lead capture.

---

## 17. Acceptance Criteria
1. **AC-LPB-01:** User can paste a complete HTML document and edit HTML, CSS, and JS without silent code loss.
2. **AC-LPB-02:** Saved drafts reopen with exact source fidelity and autosave/unsaved-change protection works.
3. **AC-LPB-03:** Preview renders in an isolated sandbox; user-authored JS cannot read `document.cookie`, `localStorage`, or THRIVE auth tokens of the parent app.
4. **AC-LPB-04:** Desktop and Mobile previews render accurately.
5. **AC-LPB-05:** Draft edits do not alter the currently published version snapshot.
6. **AC-LPB-06:** Shared templates can be duplicated without modifying the original template.
7. **AC-LPB-07:** Existing `thrive-assets` and KVJ Brand Presets can be inserted and reused.
8. **AC-LPB-08:** RBAC blocks unauthorised users from viewing private drafts, editing shared templates, or publishing pages.
9. **AC-LPB-09:** MVP operates with zero paid website builder or external SaaS subscriptions.

---

## 18. Unresolved Decisions
1. **External Script Allowlist vs. Open HTTPS:** Should published/previewed pages restrict `<script src>` to an Admin-approved CDN allowlist (stricter security) or allow any `https://` CDN with a security warning?
2. **Preview Origin:** Confirm during hosting verification whether a separate subdomain (e.g., `preview.<domain>`) is available or if opaque-origin `<iframe sandbox srcdoc>` is used for MVP preview.
3. **Max Page Source Size:** Confirm `500 KB` max combined HTML/CSS/JS size per landing page version.
