# THRIVE — API Contract Specification

All `/api/thrive/*` routes enforce `authorizeApiRequest(module, action)`, Zod input validation, and structured JSON error responses (`400`, `401`, `403`, `404`, `409`, `429`, `500`, `503`).
- **CRM & Leads:** `GET/POST/PATCH` `/api/thrive/organisations`, `/api/thrive/contacts`, `/api/thrive/leads`, `GET/POST` `/api/thrive/departments`.
- **Sales & BD:** `GET/POST/PATCH` `/api/thrive/opportunities`, `/api/thrive/proposals`, `/api/thrive/follow-ups`, `GET/POST` `/api/thrive/training-bd`, `/api/thrive/project-bd`, `/api/thrive/activities`.
- **Marketing, Studios & Comms:** `GET/POST/PATCH` `/api/thrive/campaigns`, `/api/thrive/landing-pages`, `/api/thrive/social-ads`, `GET/POST` `/api/thrive/email-templates`, `/api/thrive/creatives`, `/api/thrive/inbox`.
- **Analytics & Admin:** `GET` `/api/thrive/analytics/summary`, `/api/thrive/me`, `GET/PATCH` `/api/thrive/integrations`, `GET/POST/PATCH` `/api/thrive/admin/users`.
- **Public & Webhooks:** `POST` `/api/public/forms/[slug]`, `GET` `/api/public/unsubscribe`, `POST` `/api/webhooks/telegram`, `POST` `/api/tg/auth/verify`, `GET` `/api/health`.
