# THRIVE — HTML Email Designer

**Document Status:** Planning Stage 11 (Prompt 11)  
**Product:** THRIVE by KVJ Analytics  
**Module:** HTML Email Designer & Template Library (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [09-gmail-outlook-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/09-gmail-outlook-integration.md)  
- [10-unified-inbox-communication-history.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/10-unified-inbox-communication-history.md)

---

## 1. Module Objective

Provide a self-hosted, zero-cost **HTML Email Designer and Template Library** inside THRIVE so Marketing, Sales, Training BD, and Project BD teams can create, preview, test, and reuse responsive, email-client-compatible HTML emails and newsletters without writing HTML manually—while also supporting direct HTML source editing for advanced users.

> **Scope Boundary:** This module covers **email design, template governance, personalisation placeholders, asset management, and 1:1 test sending**. Recipient segmentation, bulk campaign scheduling, unsubscribe suppression enforcement, and delivery analytics belong to **Prompt 12 (Email Campaigns)**.

---

## 2. Business Use Cases

Supports all KVJ Analytics commercial and marketing communications:
- Training programme announcements & online course promotions
- College and institutional outreach
- Corporate training proposals and announcements
- Project and consulting service promotions (Data Analytics, BI, Excel/Process Automation, Software)
- Newsletters and business announcements
- Event / webinar invitations
- Follow-up and customer communication templates

---

## 3. User Journeys

1. **Design from Pre-Built Template:** User opens Template Library → filters by category → clicks `Use / Duplicate Template` → customises blocks, text, colours, and images → previews Desktop/Mobile → sends Test Email → saves as Personal or Team template.
2. **Design from Blank Canvas:** User starts blank → drags/adds Header, Hero Image, Text, CTA Button, and Compliance Footer → inserts merge fields → saves Draft → publishes to Library.
3. **Import / Paste Custom HTML:** Marketing user switches to HTML Source mode → pastes external HTML → system sanitises unsafe tags (`<script>`, `<iframe>`, `<form>`) and warns if any markup was stripped → previews → saves custom HTML template.

---

## 4. Functional Requirements

- **FR-EMD-001:** Provide a visual block-based email editor supporting blank canvas, template-based creation, editing, duplicating, and draft auto/manual saving.
- **FR-EMD-002:** Support 16 reusable content blocks with configurable styling, layout, and mobile-responsive properties.
- **FR-EMD-003:** Provide an HTML Source Editor with sanitisation, URL validation, and Desktop/Mobile/Source previews.
- **FR-EMD-004:** Maintain a categorised, searchable, permission-scoped Template Library with version history (Phase 2) and save-as-copy protection for shared templates.
- **FR-EMD-005:** Provide a safe merge-field personalisation engine with sample preview values, fallbacks, and HTML escaping.
- **FR-EMD-006:** Provide an image asset library backed by existing Supabase Storage (`thrive-assets`) with file validation.
- **FR-EMD-007:** Support sending Test Emails through the logged-in user's own Prompt 09 Gmail/Outlook account, respecting the **50-email-per-user-per-day** THRIVE safety cap.

---

## 5. Editor Capabilities

- **Visual Block Editor:** Structured JSON block-tree representation compiled cleanly into email-safe table HTML + inline CSS.
- **Design Customisation:** Global and block-level controls for font family (email-safe stacks), font size, text/background/button colours, content width (e.g., 600px standard), padding/spacing, alignment, borders, corner radius, image dimensions, column layouts, and header/footer styles.
- **Brand Presets:** Super Admin / Marketing can maintain KVJ Analytics & THRIVE brand presets (official KVJ logo, brand colours, standard footer) without forcing rigid identical layouts.
- **Visual ↔ HTML Source Switching:**
  - *Visual → HTML:* Always lossless (compiles block tree to email-safe HTML).
  - *HTML → Visual:* **Cannot guarantee perfect round-trip conversion** for arbitrary custom HTML. Custom pasted HTML is stored as a `custom_html` template (or inside a `Custom HTML Block`) with a clear UI warning if switching back to visual mode would flatten or strip unsupported markup.

---

## 6. Content Block Specifications

| Block Type | Key Editable Properties |
| :--- | :--- |
| **Header & Logo/Brand Area** | Official KVJ logo / custom image, alignment, background colour, optional nav/tagline text. |
| **Text Heading & Paragraph** | Rich text (bold, italic, links, lists), heading level, font family/size, colour, line height, padding. |
| **Image & Image with Text** | Asset picker / URL, alt text *(encouraged/validated)*, width/alignment, link URL, stack-on-mobile toggle. |
| **Two-Column & Three-Column** | Column width split (e.g., 50/50, 33/33/33), vertical alignment, gap, mobile stacking behaviour. |
| **Call-to-Action (CTA) Button** | Button label, target URL, background colour, text colour, border radius, padding, alignment. |
| **Divider & Spacer** | Line thickness/style/colour (Divider); vertical height in `px` (Spacer). |
| **Social Media Links** | Platform icons (LinkedIn, YouTube, Instagram, Facebook, Website), URLs, icon size/alignment. |
| **Contact Info & Footer** | Company name, address, phone, email, website, copyright text. |
| **Unsubscribe / Compliance** | Configurable unsubscribe link placeholder (`{{unsubscribe_url}}`) & preference/consent notice. |
| **Custom HTML Block** | Raw sanitised HTML snippet for advanced users. |

---

## 7. Template Library Design

- **10 Categories:** `Training Promotions`, `Online Training`, `College & Institutional Outreach`, `Corporate Training`, `Project & Consulting Services`, `Newsletters`, `Announcements`, `Event Invitations`, `Follow-up Emails`, `General Business Communication`.
- **Template Metadata:** Name, Category, Description, Visual Thumbnail/Preview, Created By, Created/Modified Dates, Version Number, Status (`Draft`, `Published`, `Archived`), `is_reusable`, and Visibility Scope (`Personal`, `Team/Division`, `Organisation-Wide`).
- **Governance & Copy Protection:** Users editing an `Organisation-Wide` or `Team` template they do not own are prompted to **Save as Copy** (creating a new personal/draft template) rather than accidentally overwriting an approved shared template.

---

## 8. Personalisation Architecture

- **Approved Merge Fields:** `{{contact.name}}`, `{{contact.first_name}}`, `{{contact.email}}`, `{{organisation.name}}`, `{{department.name}}`, `{{sender.name}}`, `{{sender.designation}}`, `{{company.name}}`, `{{company.website}}`, `{{campaign.name}}`, `{{unsubscribe_url}}`.
- **Safe Merge-Field Engine:**
  - **Field Picker:** Shows only fields the user is authorised to access.
  - **Preview Mode:** Renders realistic sample values (e.g., `"Priya Sharma"`, `"ABC Engineering College"`).
  - **Fallbacks:** Supports explicit fallbacks (e.g., `{{contact.first_name | "there"}}`) to prevent broken greetings like `"Hi ,"`.
  - **HTML Escaping:** All dynamic values are strictly HTML-escaped before insertion to prevent HTML/XSS injection.

---

## 9. HTML Sanitisation and Security

- **Strict Untrusted-HTML Policy:** Every imported, pasted, or Custom HTML Block payload is sanitised server-side (and before preview) using an allowlist sanitiser.
- **Blocked / Stripped Elements:** `<script>`, `<iframe>`, `<object>`, `<embed>`, `<form>`, `<input>`, inline `on*` event handlers (`onclick`, `onerror`, etc.), and `javascript:` / `data:` URIs.
- **URL & Image Validation:** Only `https://` (and approved internal asset URLs) are permitted; users are warned clearly whenever unsafe markup is removed or modified.
- **No Secret Exposure:** OAuth tokens and DB credentials are never embedded in templates.

---

## 10. Email Client Compatibility

- **Target Clients:** Gmail (Web/Mobile), Microsoft Outlook (Desktop/Web), Apple Mail, and common mobile clients.
- **Compilation Standards:** Table-based structural layout (`<table>`, `<tr>`, `<td>`), inline CSS for critical styling, email-safe font stacks (`Arial`, `Helvetica`, `Georgia`, `sans-serif`), explicit image width/height attributes, alt text, accessible colour contrast, and bullet-proof CTA buttons.
- **Preview Modes:** **Desktop View**, **Mobile View**, and **HTML Source View**.
- **Compatibility Caveat:** THRIVE explicitly informs users that in-app previews cannot guarantee 100% identical rendering across every email client version (especially older Outlook desktop Word-engine versions), recommending a Test Email before campaigns.

---

## 11. Asset Management

- **Reusable Asset Library:** Upload, view, search, reuse, and delete images (if permitted and not locked by published templates), with alt-text and dimension metadata.
- **Zero-Cost Storage:** Uses existing Central Database Supabase Storage (`thrive-assets` bucket) with strict MIME allowlist (`PNG`, `JPG/JPEG`, `WEBP`, `GIF`), max file size (e.g., 2 MB per image for fast email loading), and quota monitoring.
- **No Paid Image SaaS:** Paid CDN/optimisation or paid AI image generation APIs remain disabled.

---

## 12. Test-Send Workflow

Integrated with **Prompt 09 (Gmail & Outlook Integration)**:
1. User clicks **Send Test Email** in the designer.
2. User selects their own connected Gmail or Outlook sender account and enters authorised test recipient email(s) (max e.g. 5 per test).
3. Pre-send validation checks for missing images, broken links, and unresolved merge fields (rendering sample values).
4. Backend sends via the user's connected account, enforces the **50-email-per-user-per-day THRIVE safety cap** and provider quotas, and logs the test send in `thrive.email_test_logs`.
5. Never uses another employee's mailbox.

---

## 13. Database Conceptual Model

All entities belong exclusively to the **`thrive` schema** in the Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.email_template_categories` → 10 seeded/configurable categories.
- `thrive.email_templates` → `id`, `name`, `category_id`, `description`, `editor_mode` (`visual_blocks` / `custom_html`), `design_json`, `compiled_html`, `thumbnail_url`, `visibility_scope` (`personal`/`team`/`org`), `division`, `status` (`draft`/`published`/`archived`), `is_reusable`, `owner_id`, `created_by`, `updated_at`.
- `thrive.email_template_versions` → `template_id`, `version_number`, `design_json`, `compiled_html`, `created_by`, `created_at`.
- `thrive.brand_presets` → KVJ Analytics / THRIVE approved logo, colours, fonts, and compliance footer defaults.
- `thrive.email_assets` → `id`, `file_name`, `storage_path`, `mime_type`, `size_bytes`, `alt_text`, `uploaded_by`, `created_at`.
- `thrive.email_test_logs` → `template_id`, `sender_account_id`, `sent_by`, `recipient_emails`, `status`, `sent_at`.

---

## 14. RBAC and Privacy

Following Prompt 05:
- **Marketing Team & Super Admin:** Create, edit, publish, and manage Organisation-Wide, Team, and Personal templates and Brand Presets.
- **Sales, Training BD & Project BD:** View/use/duplicate Published shared templates; create/edit/delete their own Personal templates.
- **CEO / Management:** View Published templates.
- **Division & Mailbox Privacy:** Template editing never exposes private mailboxes or other divisions' restricted CRM data; test-sending uses only the logged-in user's own OAuth mailbox.

---

## 15. Zero-Cost Technology Recommendations

| Component | Recommended Open-Source Stack | Licence | Why Recommended | Risks / Maintenance |
| :--- | :--- | :--- | :--- | :--- |
| **Email HTML Compiler** | **MJML (`mjml-browser`)** or **React Email (`@react-email/render`)** | MIT | Compiles clean JSON/React blocks into Outlook/Gmail-compatible table HTML + inline CSS with zero SaaS fees. | MJML `mjml-browser` bundle size (~1MB) should be lazy-loaded on the designer route only. |
| **Visual Block Editor** | **Custom React Block-Tree Editor + `@dnd-kit/core`** | MIT | 100% self-hosted, native Tailwind UI, zero vendor lock-in or branding watermarks (unlike commercial Unlayer tiers). | Requires maintaining custom block property panels in React. |
| **HTML Source Editor** | **CodeMirror 6 (`@uiw/react-codemirror`)** | MIT | Lightweight, accessible HTML syntax highlighting without heavy bundle overhead. | Minimal maintenance risk. |
| **HTML Sanitiser** | **`isomorphic-dompurify` / `sanitize-html`** | MIT / Apache-2.0 | Prevents stored XSS on pasted HTML and previews. | Keep allowlist rules updated. |

---

## 16. MVP / Phase 2 / Future Scope

- **MVP:** Visual block-based editor (core blocks + drag/reorder), basic reusable KVJ templates, HTML source editor with strict sanitisation, Desktop/Mobile/Source preview, save/edit/duplicate/reuse, basic brand presets, safe merge fields with fallbacks, basic Supabase Storage asset library, compliance footer placeholders, and Test Email via Prompt 09 Gmail/Outlook (with 50/day cap).
- **Phase 2:** Full version history & restore, expanded 10-category template library, richer multi-column layout controls, advanced asset search/tagging, team-level approval workflows, and automated compatibility linting (e.g., missing alt text/broken link scanner).
- **Future:** Real-time multi-user collaboration, automated multi-client screenshot rendering tests (if paid service approved), and advanced design systems.

---

## 17. Dependencies on Prompts 05, 09, 10 (and 12)
- **Prompt 05 (RBAC):** Template visibility scopes and asset permissions.
- **Prompt 09 (Gmail/Outlook) & Prompt 10 (Unified Inbox):** Test-send execution using user's connected mailbox within the 50/day safety cap.
- **Prompt 12 (Email Campaigns):** Consumes published templates, resolves merge fields against real recipient lists, and enforces actual unsubscribe/suppression processing.

---

## 18. Risks and Limitations
- **Arbitrary HTML Round-Tripping:** Pasted third-party HTML cannot reliably convert back into editable visual blocks without layout loss; handled by keeping `custom_html` mode separate.
- **Email Client Quirks:** Previewing in a browser cannot replicate every Outlook Desktop Word-rendering quirk; mitigated by MJML/React-Email table compilation + Test Email workflow.
- **Storage Quota:** Uncontrolled image uploads could fill Supabase Free storage; mitigated by 2 MB file caps and reusable asset library.

---

## 19. Acceptance Criteria
1. **AC-EMD-01:** A user can create an email using visual blocks, insert merge fields with fallbacks, preview Desktop/Mobile views, and save it as a reusable template.
2. **AC-EMD-02:** Pasting HTML containing `<script>` or `<iframe>` strips the unsafe tags, warns the user, and prevents XSS execution.
3. **AC-EMD-03:** Editing a shared Organisation-Wide template by a non-owner prompts `Save as Copy` without altering the original shared template.
4. **AC-EMD-04:** Sending a Test Email uses only the logged-in user's connected Gmail/Outlook account, respects the 50/day cap, and renders sample merge values.
5. **AC-EMD-05:** Unauthorised users cannot edit or delete Organisation-Wide templates or brand presets.

---

## 20. Unresolved Decisions
1. **Compiler Choice:** Confirm preference between **MJML** (battle-tested Outlook table compatibility) vs. **React Email** (native TypeScript/React components) for the email HTML compiler.
2. **Image Max Size & Quota:** Confirm default max upload size per email image (recommended `2 MB`) and whether images in published templates can be deleted or only archived.
3. **Test Email Cap:** Confirm whether test emails count toward the user's **50-email-per-user-per-day** THRIVE safety cap (recommended: yes, to stay conservative with Gmail/Outlook limits).
