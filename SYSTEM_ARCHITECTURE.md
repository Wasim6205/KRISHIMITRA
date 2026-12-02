# KrishiMitra system architecture

## Source requirements

Use a modular monolithic MERN application and the purchased MongoDB Atlas pack. The React/Vite frontend uses React Router, Tailwind, reusable components, shadcn/ui, Lucide React, Framer Motion where meaningful, React Hook Form, and Zod. Use 21st.dev for UI inspiration. Choose Context API or Redux Toolkit based on complexity.

Use Node.js and Express with a versioned REST API, preferably `/api/v1`. Separate routes, controllers, services, models, validators, and middleware. Use MongoDB Atlas with Mongoose validation, references, and indexes. Use JWT and bcrypt. Store crop photos in Cloudinary or equivalent secure object storage with access controls and persist references in MongoDB. Keep provider credentials on the backend. Isolate AI, storage, mandi sources, and marketplace integrations behind adapters. Enforce validation, roles, ownership, error handling, and rate limits on the server.

Use Postman for API checks, Jest or Vitest with Supertest for automation, and Git/GitHub for version control. AI provider, storage provider, and deployment services are choices. Vercel, Render, or equivalents are deployment candidates. Evaluate AGMARKNET and data.gov.in for access and licensing before integration. Open-Meteo is optional if weather is needed.

## Proposed database contracts

Names below are implementation proposals, including field names, indexes, and the extra mentor question collection. Use timestamps, validated references and required fields, and MongoDB indexes for ownership, access, and published queries. Reconcile with any existing schema before migration.

| Collection | Proposed fields and indexes |
| --- | --- |
| users | normalized login identifier (unique), passwordHash, role (farmer/mentor/admin/buyer), accountStatus. Add Seller only if approved |
| farmerProfiles | userId (unique), personal details, state, district, preferredLanguage, farmDetails, cropIds |
| cropCases | farmerId, crop, location, description, secure imageRefs, status. Index farmerId and createdAt |
| aiAssessments | caseId, provider, modelVersion, symptoms, possibleCauses, immediateActions, prevention, relevantOptions, precautions, sources, safetyStatus. Index caseId and createdAt |
| caseMessages | caseId, authorType, text, assessmentId or source refs as applicable. Index caseId and createdAt |
| farmerQuestions | farmerId, assignedMentorId, description, imageRefs, status, responses with author and timestamps. Index farmerId and assignedMentorId/status |
| knowledgeArticles | title, slug, body, crop, category, region, language, sources, reviewStatus, reviewer, publishedAt. Unique slug and publish/filter indexes |
| mandiPriceRecords | state, district, market, crop, variety, grade when verified, minPrice, maxPrice, modalPrice, unit, recordDate, sourceType, sourceRef, sourceRecordId if available. Index location/crop/date and enforce source-aware deduplication where identifiers support it |
| products | name, manufacturer, activeIngredient, formulation, approved crop/target pairs, verified usage, precautions, verification evidence, sellerRefs and verified purchase links. Index crop/target and publication status |
| sellers | Seller identity and verification evidence, plus public purchase information if used. Seller login is future scope |
| orders | Future only. Buyer, verified seller, items, amounts, and payment/fulfilment references pending approved marketplace design |
| auditLogs | actorId, action, resourceType/id, timestamp, and redacted change metadata. Index resource and timestamp |
| cropLots | farmerId, crop, variety, quantity, unit, state, district, qualityDescription, imageRefs, closingAt, status (open/deal_confirmed/closed), acceptedBidId. Index status/closingAt and farmerId |
| bids | lotId, buyerId, pricePerUnit, totalAmount (decimal-safe server calc), terms, status (active/accepted/rejected), createdAt. Index lotId/status and buyerId |
| deals | lotId (unique), farmerId, buyerId, acceptedBidId, crop, quantity, unit, ratePerUnit, totalAmount, confirmedAt |
| mentorProfiles | userId (unique), verifiedStatus, qualifications, expertiseCrops, languages, feeAmount, currency, availableSlots, cancellationPolicy |
| consultations | questionId, farmerId, mentorId, slotStart, slotEnd, feeAmount, currency, sharedContextConsent, paymentRef, paymentStatus, bookingStatus, summaryRef |

For mandi data, use a proposed source type enum of `official`, `buyer_offer`, `estimate`, and `sample`. Preserve original units, dates, and provenance. Require units, source, and date. For range-based records, validate min ≤ modal ≤ max when all three are supplied. Proposed normalization for non-range offers is to preserve the offer value separately and surface unavailable range data explicitly.

## Proposed REST API contracts

Paths below are relative to `/api/v1`. Responses expose public DTOs, omit password hashes and internal storage keys, and include provenance for agricultural and market content. Proposed success shape is `{data, meta?}`. Proposed error shape is `{error:{code,message,fields?}}`. Return 201 on creation, 400 for invalid payloads, 401 for missing or invalid authentication, 403 for denied actions, 404 for absent or intentionally concealed resources, 409 for conflicts, and 429 on rate limits. Use bounded pagination on lists.

| Method and path | Request and response | Access |
| --- | --- | --- |
| POST /auth/register | Farmer registration fields and password → safe user profile | Public. Farmer role assigned server-side (403 on non-farmer role attempt) |
| POST /auth/login; GET /auth/me | Credentials → authenticated session and safe user; session → current user | Public login; authenticated self lookup |
| GET /auth/roles/farmer-check; /mentor-check; /admin-check | Role guard verification endpoints → `{ authorized, role, expectedRole }` | Authenticated + strict matching role (`farmer` / `mentor` / `admin`) |
| GET/PATCH /farmer/profile | Profile fields including crop and district → own profile | Farmer self |
| GET /articles; GET /articles/:slug | Category/search/crop filters, plus region and language when available → reviewed published articles and sources | Farmer UI; public reads are a proposed option |
| POST /uploads/crop-images | Validated photo → opaque scoped reference | Authenticated. Owner and resource access checked on reuse/view |
| POST/GET /questions; GET /questions/:id | Description, crop context, optional photo refs → question; lists/detail include history and status | Farmer own; mentor assigned; Admin management |
| POST /questions/:id/responses; PATCH /questions/:id/status | Response text or status → updated question | Assigned mentor. Admin operational permissions separately defined |
| GET /mandi-prices | Location, crop, variety, date and optional verified grade/source filters → provenance-labelled price rows | Farmer UI; public reads are a proposed option |
| POST /crop-cases; GET /crop-cases/:id | Crop, description, context, image refs → case and assessment state/detail | Farmer own |
| POST /crop-cases/:id/assessments; POST /crop-cases/:id/messages | Request assessment or submit follow-up → preliminary assessment or safe processing/error state | Farmer own |
| GET /products; GET /products/:id | Crop/target filters → eligible verified product and seller information | Farmer UI; public reads are a proposed option |
| GET/PATCH /admin/users/:id; PATCH /admin/questions/:id/assignment | Account operations or mentorId → safe account or assigned question | Admin |
| GET /admin/reports; POST/PATCH /admin/:resource | Reports or resource-specific validated content → report data or saved record | Admin. Allowlist concrete resource routes for articles, products, mandi records and other approved content |
| POST/GET /crop-lots; POST/GET /crop-lots/:id/bids; POST /crop-lots/:id/accept | Publish lot / list open lots; submit decimal-safe bid / view owner comparison or own bid; atomic transaction deal acceptance | Farmer owner for lot creation & accept; Buyer for browsing & bidding (self-bid blocked) |
| GET /experts; GET /experts/:id/slots; POST /questions/:id/consultations; POST /consultations/:id/join; POST /consultations/:id/summary | Verified experts & slots; time-limited reservation + server-verified payment confirmation; short-lived video token; post-call advice into question history | Farmer owner & verified Mentor participant only (Admin excluded from call rooms) |

Choose login identifier, JWT session transport and expiry before implementing auth. Provision Mentor/Admin via a protected workflow. Validate image type/size and ownership server-side, grant scoped image access, and avoid logging sensitive farmer data. Treat provider failures and uncertain AI assessments as explicit states. Keep sample data and live data distinct. Version or explain breaking changes and verify migrations against existing data.

## Mandatory delivery workflow

Build one small feature at a time as a working full-stack slice. Complete its frontend, backend, database integration, validation, authorization, and automated tests. Integrate it into the working app, run integration tests and regression tests for existing flows, fix failures, and then start the next feature. Deliver the related service, controller, and routes together.

Continuously accept new features from the user during development. Record each request and its dependencies in the roadmap and memory, integrate it as another full-stack slice, and keep existing flows working. Update affected contracts, design, and documentation in the same change. The final deliverable must be one integrated application with working registration and login, backend-enforced role authorization, a connected database, functioning APIs, responsive screens, and all agreed features verified together.
