# THRIVE — Organisation, Department & Contact Management

**Document Status:** Planning Stage 06 (Prompt 06)  
**Product:** THRIVE by KVJ Analytics  
**Module:** CRM Core — Organisation, Department & Contact Management (`thrive` schema)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)

---

## 1. Executive Summary

This specification defines the **Organisation, Department, and Contact Management** module of **THRIVE by KVJ Analytics**. It serves as the foundational CRM data backbone used across **Marketing**, **Sales**, **Training Business Development**, and **Project & Consulting Business Development**.

THRIVE models real-world institutional and corporate hierarchies—supporting colleges, universities, schools/training institutions, corporate companies, government bodies, NGOs, and individual business prospects—while keeping departments optional, allowing standalone contacts when appropriate, preventing duplicate records, and enforcing Prompt 05's **`Own Only`** default visibility (with configurable `Same Division/Team Read`). All data resides exclusively in the `thrive` schema of the Central Database, completely independent of `UCT`.

---

## 2. Organisation Management

### 2.1 Supported Organisation Types
- `College`
- `University`
- `Educational Institution`
- `School / Training Institution`
- `Corporate Company`
- `Government Organisation`
- `NGO / Non-Profit`
- `Individual Business Prospect` (when an individual operates independently)
- `Other`

### 2.2 Core Capabilities & Data Attributes
Users with permitted roles can **Create**, **Edit**, **View Profile**, and **Archive** Organisations.

| Attribute Group | Fields |
| :--- | :--- |
| **Identity** | Organisation Name *(mandatory)*, Legal Name *(optional)*, Organisation Type *(mandatory)*, Industry / Category *(e.g., IT, Manufacturing, Higher Education, BFSI)*. |
| **Contact & Web** | Website URL (normalised domain), Official Email, Primary Phone Number. |
| **Location** | Street Address, City, State, Country *(default India, configurable)*, PIN / Postal Code. |
| **Commercial Context** | Organisation Size *(e.g., Headcount / Student Strength band, optional)*, Source of Discovery *(Lead Source taxonomy)*, Relationship Status, Assigned Owner *(mandatory)*, Division Association *(optional: Training / Project / Both)*, Tags, Notes. |
| **Linked Records** | Associated Departments, Associated Contacts, Related Leads, Related Opportunities, Communication History, Activities & Follow-ups. |

### 2.3 Organisation Lifecycle & Validation Rules
- **Lifecycle Statuses:** `Prospect` → `Active` → `Dormant` → `Archived` (plus `Merged` when consolidated into a surviving record).
- **Validation Rules:**
  - Organisation Name and Organisation Type are mandatory.
  - Website URL, Official Email, and Phone Number must pass format validation when provided.
  - Archived organisations are excluded from active prospecting/outreach picklists by default, while remaining searchable in historical reports.

---

## 3. Department Management

Educational institutions and large corporates often have distinct decision-making units (e.g., *Computer Science*, *Information Technology*, *Commerce*, *Management*, *Human Resources*, *Finance*, *Administration*, *Training and Development*). However, small businesses or individual prospects may not have departments—so **departments are strictly optional**.

### 3.1 Core Capabilities
- Create and edit Departments linked to a parent Organisation.
- Assign a Department Head or primary Contact Person.
- Associate Contacts with a specific Department.
- View Leads and Opportunities scoped to a specific Department.

### 3.2 Duplicate Handling & Lifecycle
- **Duplicate Prevention:** Within the same parent Organisation, normalised Department names (e.g., trimming whitespace, case-insensitive match) must be unique to prevent creating both `"Computer Science"` and `"computer science"`.
- **Lifecycle Statuses:** `Active` → `Inactive` / `Archived`. Archiving a Department unlinks it from active selection without deleting historical Contacts or Opportunities.

---

## 4. Contact Person Management

### 4.1 Core Capabilities & Data Attributes
Each Organisation and Department may have multiple Contacts. Standalone Contacts (not yet linked to a known Organisation, e.g., inbound webinar registrants or individual learners/consultants) are also supported.

| Attribute Group | Fields |
| :--- | :--- |
| **Identity & Role** | Full Name *(mandatory)*, Designation / Job Title, Linked Organisation *(optional)*, Linked Department *(optional, must belong to Linked Organisation)*. |
| **Communication Channels** | Official Email, Alternative Email *(if permitted)*, Mobile Number, Office Number, WhatsApp Number, LinkedIn Profile URL, Preferred Communication Method (`Email`, `Phone`, `WhatsApp`, `Telegram`, `LinkedIn`). |
| **CRM & Qualification** | Contact Category *(e.g., Decision Maker, Influencer, Placement Officer, HR Lead, Technical Evaluator, Individual Prospect)*, Decision-Making Authority (`High`, `Medium`, `Low`, `Unknown`), Relationship Status, Assigned Owner *(mandatory)*, Tags, Notes. |
| **Engagement Tracking** | Last Contact Date *(auto-updated from logged activities/emails)*, Next Follow-up Date *(from open follow-ups)*, Email Opt-Out / Do-Not-Contact flag. |

### 4.2 Contact Lifecycle & Validation Rules
- **Lifecycle Statuses:** `New` → `Engaged` → `Active` → `Do Not Contact` / `Archived` (plus `Merged`).
- **Validation Rules:**
  - Contact Name and Assigned Owner are mandatory.
  - At least **one** contactable method (Official Email, Mobile Number, or Office Number) is required on creation.
  - Email addresses, phone numbers, and LinkedIn URLs must pass format validation.
  - If a Department is selected, it must belong to the selected Organisation.

---

## 5. Relationship Architecture

THRIVE models commercial relationships cleanly without forcing artificial hierarchies:

- **Hierarchy:** `Organisation (1) ──< Departments (0..*) ──< Contacts (0..*)` (Contacts may also link directly to an Organisation without a Department, or exist standalone).
- **Commercial Links:**
  - `Organisation (1) ──< Leads (0..*)` and `Contact (1) ──< Leads (0..*)`
  - `Organisation (1) ──< Opportunities (0..*)` and `Contact (1) ──< Opportunities (0..*)` (an organisation can have both Training BD and Project BD opportunities simultaneously).
  - `Organisation / Contact ──< Activities & Follow-ups`
  - `Organisation / Contact ──< Campaign Responses & Communication History`
- **Anti-Duplication Principle:** Multiple Leads or Opportunities for the same institution/company must reference the **same** Organisation and Contact records rather than creating duplicate company profiles.

---

## 6. Duplicate Detection

A practical, non-destructive duplicate detection strategy protects CRM data quality:

| Check Target | Exact Duplicate Rule (Block / Require Existing Link) | Possible Duplicate Rule (Warn & Prompt Review) |
| :--- | :--- | :--- |
| **Organisations** | Exact normalised Website Domain (excluding generic free email domains) or exact normalised Official Email. | Normalised Organisation Name similarity (e.g., ignoring `"Pvt Ltd"`, `"College of"`, punctuation) + matching City/Phone. |
| **Contacts** | Exact lowercase Official/Alternative Email match across active Contacts. | Exact normalised Mobile/WhatsApp number match, or same normalised Full Name + same Organisation. |

### 6.1 Merge & Prevention Workflows
- **During Create & Lead Capture:** Before saving a new Organisation or Contact (or when a Landing Page form creates a Lead), THRIVE runs the exact & fuzzy checks. Exact matches prompt the user to link the existing record (or auto-link/append on inbound forms); possible matches display a non-blocking warning card with side-by-side comparison.
- **Manual Merge Approval:** Uncertain matches are **never** auto-merged. Authorised users (Super Admin or permitted owners) review a side-by-side merge screen, select the surviving primary record, and approve the merge.
- **Merge History:** Merged records transition to `Merged` status pointing to the surviving record ID, and all child Leads, Opportunities, Activities, and Notes are re-linked with an immutable entry in `audit_logs`.
- **Future CSV Imports:** Batch imports run the same exact/fuzzy checks in a pre-import preview step.

---

## 7. Search, Filtering and Data Organisation

All list views use **server-side search, filtering, sorting, and pagination** (never loading the entire database into the browser):

- **Global & Module Search:** Instant debounced search across Organisation Name, Website, City, Contact Name, Email, Phone, and Department Name.
- **Structured Filters:** Filter by Organisation Type, Industry, Relationship Status, Lifecycle Status, Owner, Division, City/State, Tags, and Last Contacted / Next Follow-up ranges.
- **Sorting & Pagination:** Configurable page size (e.g., 25/50/100 rows) with indexed sorting on Name, Created Date, Last Contact Date, and Next Follow-up Date.
- **Quick Access:** Recently viewed records list and optional saved filter presets per user (Phase 2 if needed for complex queries).

---

## 8. Profile Page Requirements

Access to all tabs and financial figures on profile pages is strictly governed by Prompt 05 RBAC and record visibility.

### 8.1 Organisation Profile Page
- **Header:** Organisation Name, Type badge, Relationship & Lifecycle status, Owner, Quick Actions (`Edit`, `Add Contact`, `Add Lead`, `Add Opportunity`, `Schedule Follow-up`, `Archive`).
- **Overview Tab:** Legal Name, Industry, Website, Official Email, Phone, Full Address, Size, Source of Discovery, Tags, Notes.
- **Departments Tab:** List of Departments with Head/Primary Contact and quick-add Department action.
- **Contacts Tab:** All associated Contacts with Designation, Department, Email, Phone/WhatsApp (`wa.me` link), and Authority level.
- **Leads & Opportunities Tab:** Separate or filterable views of Leads, Training BD Opportunities, and Project BD Opportunities (respecting division visibility).
- **Activities & Communication Tab:** Chronological timeline of Calls, Meetings, Follow-ups, Notes, and CRM-logged Emails.
- **Revenue Summary Card:** Expected Pipeline Value and Closed-Won Revenue for that Organisation (visible only to roles permitted to view those division financials).

### 8.2 Contact Profile Page
- **Header:** Contact Name, Designation, Decision-Making Authority, Relationship Status, Owner, Quick Actions (`Send Email`, `WhatsApp Link`, `Log Call/Meeting`, `Schedule Follow-up`, `Create Lead`).
- **Details Panel:** Official/Alternative Email, Mobile/Office/WhatsApp, LinkedIn URL, Preferred Method, Parent Organisation & Department link, Tags, Notes.
- **Commercial Links:** Related Leads and Related Opportunities.
- **Timeline:** Unified Communication History (CRM-logged emails), Activities, Follow-ups, and Notes.

---

## 9. Import and Export

- **Classification (Consistent with Prompt 02):**
  - **MVP:** Single-record creation/editing + basic permission-controlled **CSV Export** of filtered Organisation/Contact lists (for reporting/backup).
  - **Phase 2:** **Bulk CSV / Excel Import** with interactive column-to-field mapping, pre-import duplicate detection preview, row-level validation, downloadable error report CSV, and an Import History audit log.
- **Security:** Only `Super Admin` (and explicitly permitted roles like `Marketing` for import) can perform bulk imports/exports; every export/import is logged in `audit_logs`.

---

## 10. Ownership and Permissions

Applying Prompt 05 ([05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)):

- **Creator vs. Owner:** `created_by` is immutable for audit; `owner_id` determines primary commercial responsibility and can be reassigned.
- **Default Visibility Rule:** **`Own Only`** by default for Sales, Training BD, and Project BD executives—users see Organisations and Contacts they own or are explicitly assigned to.
- **Configurable Visibility:** Super Admin can enable `Same Division/Team Read` if team-wide collaboration within a division is desired.
- **Marketing & CEO Visibility:** Marketing can view/create/edit Organisations & Contacts for campaign operations; CEO/Management has company-wide read & export visibility.
- **Ownership Transfer & Offboarding:** Authorised Managers/Super Admin can reassign single or bulk Organisations and Contacts when an employee changes roles or is deactivated, preserving full activity history.

---

## 11. Audit and History

Every significant lifecycle event is recorded in `thrive.audit_logs` (actor, timestamp, entity type/ID, action, and changed fields):
- Organisation/Department/Contact creation and archiving.
- Modifications to key identity/contact fields (e.g., email, phone, status).
- Ownership transfers and Admin reassignments.
- Manual record merges (recording source ID, surviving ID, and approver).
- Bulk CSV/Excel imports and exports.
- *Privacy Note:* Audit logs record field-change metadata without unnecessarily duplicating sensitive personal payloads.

---

## 12. UI Workflows

All interfaces use clean, responsive THRIVE branding (incorporating the official KVJ Analytics logo once supplied):

1. **Organisation Listing:** Searchable, filterable paginated table with Type/Status badges, Owner, Contact count, and `+ New Organisation` CTA.
2. **Create Organisation:** Slide-over drawer or form with real-time duplicate check on Name/Website/Email before save.
3. **Organisation Profile:** Tabbed workspace (Overview, Departments, Contacts, Leads/Opportunities, Timeline, Revenue Summary).
4. **Department Management:** Inline tab within Organisation Profile to add/edit/archive Departments and assign Department Heads.
5. **Contact Listing:** Paginated table with quick `Email` and `WhatsApp (wa.me)` action icons, Organisation/Department links, and Filters.
6. **Create Contact:** Form with optional Organisation & cascading Department selector, format validation, and real-time email/phone duplicate warning.
7. **Contact Profile:** Two-column layout (Contact Details & Links on left; Activity/Email Timeline & Follow-ups on right).
8. **Duplicate Warning:** Non-blocking alert modal/banner showing matching existing record(s) with `Link Existing` or `Proceed Anyway` (for fuzzy matches only).
9. **Ownership Assignment:** Owner dropdown on Create/Edit + bulk `Reassign Owner` action for Super Admin.
10. **Search & Filtering:** Persistent top global search bar + collapsible filter chips on list views.

---

## 13. Conceptual Data Requirements

All entities belong exclusively to the **`thrive` schema** in the Central Database (no SQL/DDL created here; zero dependency on `UCT`):

- **`organisations`:** `id`, `name`, `legal_name`, `org_type`, `industry`, `website`, `normalised_domain`, `official_email`, `phone`, `address_line`, `city`, `state`, `country`, `pin_code`, `size_band`, `discovery_source_id`, `relationship_status`, `lifecycle_status`, `owner_id`, `division_scope`, `tags`, `notes`, `merged_into_id`, `created_by`, `created_at`, `updated_at`.
- **`departments`:** `id`, `organisation_id` *(FK → organisations)*, `name`, `normalised_name` *(unique per org)*, `head_contact_id` *(nullable FK → contacts)*, `status`, `notes`, `created_by`, `created_at`, `updated_at`.
- **`contacts`:** `id`, `organisation_id` *(nullable FK → organisations)*, `department_id` *(nullable FK → departments)*, `full_name`, `designation`, `official_email`, `alternative_email`, `mobile_number`, `office_number`, `whatsapp_number`, `linkedin_url`, `preferred_channel`, `contact_category`, `authority_level`, `relationship_status`, `lifecycle_status`, `email_opt_out`, `owner_id`, `last_contacted_at`, `next_followup_at`, `tags`, `notes`, `merged_into_id`, `created_by`, `created_at`, `updated_at`.
- **Constraints:** Composite uniqueness on `(organisation_id, normalised_name)` for `departments`; indexed lookup on `normalised_domain`, `official_email`, `mobile_number`, `owner_id`, and `lifecycle_status`.

---

## 14. Acceptance Criteria

1. **AC-CRM-01:** An authorised user can create an Organisation, add multiple Departments to it, and add multiple Contacts to each Department (or directly to the Organisation).
2. **AC-CRM-02:** A user can create a standalone Contact without linking an Organisation when no Organisation is yet known.
3. **AC-CRM-03:** Attempting to create a Contact with an already-existing Official Email triggers an exact duplicate warning/block before saving; fuzzy matches display a warning without auto-merging.
4. **AC-CRM-04:** Under default `Own Only` visibility, a Sales/BD user cannot view or edit another user's Organisations or Contacts via UI or direct API ID tampering.
5. **AC-CRM-05:** The Organisation Profile displays associated Departments, Contacts, Leads, Opportunities, Activities, and Revenue Summary (filtered by the viewer's division/role permissions).
6. **AC-CRM-06:** An authorised Super Admin can transfer ownership of Organisations and Contacts from one user to another, and the transfer is recorded in `audit_logs`.
7. **AC-CRM-07:** Archiving an Organisation or Contact removes it from active prospect picklists while preserving historical Leads, Opportunities, and Audit history.

---

## 15. Dependencies and Risks

| Dependency / Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Duplicate Creation from Concurrent Imports/Forms** | Simultaneous landing page submissions or imports could create duplicates. | Enforce server-side normalised email/domain checks and transaction-safe lookup before insert. |
| **Department-Organisation Mismatch** | Selecting a Department from a different Organisation corrupts hierarchy. | Validate `department.organisation_id == contact.organisation_id` on the backend. |
| **Slow Search on Large Contact Lists** | Unindexed `ILIKE` queries degrade performance as CRM grows. | Plan trigram/B-tree indexes on name, email, phone, and domain with strict server-side pagination. |

---

## 16. Unresolved Questions

1. **Default Country & Address Format:** Confirm whether India (`PIN Code`, `State`) should be the default address template with optional international fields.
2. **Alternative Email Visibility:** Should `alternative_email` also participate in strict duplicate blocking or only trigger a warning?
3. **CSV Export Permissions:** Should Sales/BD executives be allowed to export their own Contacts in MVP, or should CSV Export be restricted to `Super Admin` and `CEO / Management`?

---

## 17. Final Recommendation

Adopt this **Organisation → Department (optional) → Contact (standalone-capable)** model in the `thrive` schema, paired with **non-destructive duplicate detection**, **server-side paginated search**, **`Own Only` default visibility**, and **MVP single-record + CSV export** (deferring bulk CSV/Excel import to Phase 2). This gives KVJ Analytics a clean, duplicate-free CRM backbone ready for Leads, Training BD, and Project BD workflows.
