# THRIVE — Milestone 2 Implementation Readiness Checklist

**Target Milestone:** M2 — CRM Foundation (Organisations, Departments, Contacts & Leads)  
**Authoritative References:** [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md) & [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
**Status:** **Prepared — Blocked from Starting Until M1 Hosted DB/RLS Verification Completes**

---

## 1. M2 Scope & Readiness Checklist

| Area | Requirements to Implement in M2 | Schema / RBAC Dependencies |
| :--- | :--- | :--- |
| **1. Organisations** | CRUD + Archive (`College`, `University`, `Corporate`, `Government`, `NGO`, `Individual`), normalised domain, lifecycle (`Prospect`, `Active`, `Dormant`, `Archived`, `Merged`), tabbed Organisation Profile. | `thrive.organisations` + RLS (`Own Only` default) |
| **2. Departments** | Optional per Organisation (`Computer Science`, `HR`, `Training & Dev`, etc.), unique normalised name per Org, Department Head link. | `thrive.departments` |
| **3. Contacts** | CRUD + Archive, standalone-capable (nullable `organisation_id`), email/mobile/WhatsApp/LinkedIn, `email_opt_out`, Contact Profile. | `thrive.contacts` |
| **4. Duplicate Detection** | Exact email/domain block + fuzzy name/phone/city warning; manual merge approval UI with `Merged` pointer & `audit_logs` (never auto-merge uncertain matches). | Server-side normalised lookup |
| **5. Lead Lifecycle** | CRUD, `New → Not Contacted → Contacted → Initial Discussion → Requirement Identified → Qualified → Converted / Not Interested / Disqualified / On Hold / Archived`, `needs_master_linking`, 7-calendar-day stale indicator. | `thrive.leads`, `thrive.lead_assignment_history` |
| **6. Lead Qualification** | 9-point qualification checklist + `Hot` / `Warm` / `Cold` Lead Temperature (numeric scoring deferred to Phase 2). | `thrive.leads` |
| **7. Lead Attribution** | Configurable `thrive.lead_sources` master, immutable `original_lead_source`, `latest_lead_source`, `campaign_id`, UTM fields. | `thrive.lead_sources` |
| **8. Unassigned Queue** | Shared queue for unrouted inbound leads; manual assignment/reassignment with `lead_assignment_history` & `audit_logs`. | Marketing / Super Admin / Div Leads |
| **9. Division Isolation** | Strict `Training BD` vs. `Project BD` isolation on Leads & CRM views (`Own Only` default, configurable `Same Division Read`). | Prompt 05 RBAC + PostgreSQL RLS |
| **10. Search & Pagination** | Server-side debounced search, indexed filters, sorting, pagination (25/50/100 rows), permission-gated & audited CSV Export. | Composite indexes + BFF RBAC |
