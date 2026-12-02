# KrishiMitra UI and UX

Build a clean, trustworthy, mobile-first AgriTech SaaS interface on every screen following the **Stitch Direct Field** design system (`#f2fcf2` surface, `#ffffff` elevated card surfaces, `#ecf6ed` / `#e6f1e7` container layers, `#003322` / `#174a36` primary forest green, `#2c694e` secondary foliage, `#aeeecb` active chips, `#ffdcc3` / `#fe942c` amber alerts, `#151e18` ink, Noto Sans + Noto Sans Devanagari + Inter + Material Symbols Outlined). Avoid developer labels, slice tags, or repeated account banners on farmer-facing screens.

Design mobile-first (`360px`/`390px` up to tablet & `1440px` desktop): single column with `16px` horizontal padding, `48px` primary buttons, and a persistent mobile Bottom Navigation Bar (max 4 active/authorized destinations with permanent text labels and safe bottom clearance). On desktop, use left navigation, a focused main column, and an optional context rail. Support a clean `हिन्दी` / `English` language switcher that translates menus, forms, inline errors, and action labels. Provide loading, empty, error, retry, and success states without fabricated activity.

## Proposed screen flows

- **Entry and profile.** Short registration/login flow, role-appropriate navigation, and crop/district selection. Allow profile expansion after MVP.
- **Farmer questions.** Short form, optional photo preview, submission confirmation, and clear status and response history. Provide upload failure and retry states.
- **Mentor workspace.** Assigned question queue, safe image viewer, response form, and explicit status controls. Keep platform management visually distinct from agricultural guidance.
- **Knowledge Hub.** Searchable and categorized article cards with reading views, visible source and review information, and crop, region, and language organization where supported.
- **Mandi Bhav.** Compact location and crop filters, desktop table and mobile cards, clear min/max/modal definitions, units, dates and source labels. Keep sample, official, buyer offer, and estimate labels visible. Omit a grade comparison when the underlying evidence is absent.
- **Crop Doctor and chat.** Crop selection, photo capture/upload, plain-language description, and follow-up chat. Show symptoms, possible causes, immediate steps, prevention, precautions and sources in readable groups. Make uncertainty, requests for more information, and expert escalation easy to find.
- **Crop Protection Store.** Expose verified crop and target suitability, product and seller details, safety information, and verified external purchase links. Add checkout interactions only after approval and the marketplace prerequisites.
- **Admin.** Readable operational tables, filters, confirmations, and success/failure feedback. Restrict controls by role and pair visibility rules with backend enforcement.
- **Crop Bidding (फसल बोली).** "Sell My Crop" (`मेरी फसल बेचें`) flow from Farmer workspace and "Browse Crop Lots" (`फसल देखें`) flow for Buyers. Side-by-side bid comparison showing per-unit rate, quantity, server-calculated total, buyer terms, and clearly labelled Mandi reference; explicit confirmation modal before locking a `Deal`.
- **Expert Video Consultation (विशेषज्ञ वीडियो परामर्श).** "Consult Expert on Video" (`विशेषज्ञ से वीडियो परामर्श लें`) trigger inside Question Detail, verified expert cards with language/fee/slot selector, explicit data-sharing consent checklist, camera/network recovery & rejoin controls, and post-call advice appended to the question timeline.

## Mandatory delivery workflow

Build one small feature at a time as a working full-stack slice. Complete its frontend, backend, database integration, validation, authorization, and automated tests. Integrate it into the working app, run integration tests and regression tests for existing flows, fix failures, and then start the next feature. Deliver the related service, controller, and routes together.

Continuously accept new features from the user during development. Record each request and its dependencies in the roadmap and memory, integrate it as another full-stack slice, and keep existing flows working. Update affected contracts, design, and documentation in the same change. The final deliverable must be one integrated application with working registration and login, backend-enforced role authorization, a connected database, functioning APIs, responsive screens, and all agreed features verified together.
