# KrishiMitra memory context

## Read and update at every handoff

Use this file with the other five project docs to resume implementation. The current request establishes six files total, including memory, and requires iterative full-stack delivery through final integration and role-authorized login. The exact product baseline is preserved below from the supplied 65-line original `Pasted text.txt`.

| Item | Initial context |
| --- | --- |
| Product | KrishiMitra, AI-Powered Farmer Advisory & Market Information Hub for Indian farmers |
| Confirmed baseline | Purchased MERN Stack and MongoDB Atlas packs, modular monolith, premium farmer-friendly UI, original hackathon MVP before advanced AI |
| Adopted decisions (Slice 1) | Login identifier: normalized 10-digit Indian mobile or lowercase email (`identifier` + `identifierType`); Auth transport: Bearer JWT (`Authorization: Bearer <token>`, default `7d` expiry via `JWT_EXPIRES_IN`); Frontend state: React Context API (`AuthContext`, `LanguageContext`) + React Hook Form + Zod; UI: Tailwind + shadcn-style primitives + Lucide React + Framer Motion (`prefers-reduced-motion` respected) + EN/HI-friendly bilingual toggle |
| Open decisions | AI and storage providers (Cloudinary/equivalent), mandi source access/licensing (AGMARKNET/data.gov.in), weather need (Open-Meteo), deployment hosts, marketplace and revenue model; **New (2026-12-02):** exact buyer verification, payment/transport/partial sales & dispute rules for Crop Bidding; video & payment providers, fee/cancellation/no-show/refund policy for Expert Video Consultation |
| Implementation status | **ALL ROADMAP SLICES IMPLEMENTED & INTEGRATED** (2026-12-02): Auth + Roles (Farmer, Buyer, Mentor, Admin), Crop & District Profile, Knowledge Hub, Secure Uploads (Cloudinary + local fallback), Farmer Questions + Mentor Q&A + Admin Console, Mandi Bhav (`data.gov.in` AGMARKNET live + labelled sample fallback), AI Crop Doctor (Gemini multimodal + safe fallback), Crop Bidding (atomic Deal confirmation), Expert Video Consultation (Razorpay + Daily/WebRTC room + post-call summary), Crop Protection Store, and Stitch Direct Field UI/UX. |
| Next action | Demo-ready on localhost (`http://127.0.0.1:5173`) and synced to MongoDB Atlas + GitHub (`main`). |

## Feature intake log
- **2026-12-02 — Crop Bidding (फसल बोली) (`CROP_BIDDING.md`):** Farmers publish crop lots with profile crop/district prefill & optional secure photos; Buyers (`buyer` role, isolated from Crop Protection Store sellers) place per-unit bids with server decimal-safe total calculation; Farmer compares bids alongside labelled Mandi Bhav reference and manually confirms any active bid (no auto-accept on deadline or highest rate) in an atomic transaction creating an immutable `Deal`. Dependencies: Auth + Buyer role, Farmer Profile (Slice 2), Secure Image Upload (Slice 4), Sample Mandi Bhav (Slice 6). Scheduled as Roadmap Slice 8.
- **2026-12-02 — Expert Video Consultation (विशेषज्ञ वीडियो परामर्श) (`EXPERT_VIDEO_CONSULTATION.md`):** From any farmer question (even answered ones), farmers browse verified Agriculture Mentors (specialties, crops, languages, slots, fee, cancellation terms), consent to sharing specific question/photo/history context, confirm paid reservation via idempotent server payment verification, join private short-lived video calls (with rejoin; Admin excluded), and receive post-call advice appended to question history without auto-closing the question. Dependencies: Auth + Mentor Verification (Slices 1, 5), Farmer Profile language preference (Slice 2), Farmer Questions & Photos (Slices 4, 5), optional Crop Doctor context (Slice 7). Scheduled as Roadmap Slice 9.

## Delivery log

### 2026-12-02 — Slice 1: Accounts, Roles, Authentication & Interactive App Shell
- **Status:** Complete and verified.
- **Files / Contracts added:**
  - Backend (`server/`): `src/config/env.js`, `src/config/db.js`, `src/models/User.js`, `src/utils/AppError.js`, `src/utils/identifier.js`, `src/utils/response.js`, `src/validators/auth.validator.js`, `src/services/token.service.js`, `src/services/auth.service.js`, `src/middleware/auth.middleware.js`, `src/middleware/role.middleware.js`, `src/middleware/validate.middleware.js`, `src/middleware/rateLimit.middleware.js`, `src/middleware/error.middleware.js`, `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`, `src/routes/index.js`, `src/app.js`, `src/server.js`, `src/scripts/seedUsers.js`, `server/.env.example`.
  - Frontend (`client/`): `src/context/AuthContext.jsx`, `src/context/LanguageContext.jsx`, `src/lib/api.js`, `src/lib/validators.js`, `src/components/ui/*`, `src/components/layout/Navbar.jsx`, `src/components/layout/ProtectedRoute.jsx`, `src/pages/LandingPage.jsx`, `src/pages/AuthPage.jsx`, `src/pages/DashboardPage.jsx`, `src/pages/UnauthorizedPage.jsx`, `src/pages/NotFoundPage.jsx`.
- **Migrations:** Initial `users` collection schema & unique `identifier` index + `{ role, accountStatus }` index.
- **Tests & Results:**
  - `npm --prefix server test`: 9/9 passed (`tests/auth.test.js` — mobile/email registration, normalized duplicate 409 rejection, privileged role self-assignment 403 rejection, invalid payload 400 field errors, login + `/auth/me`, 401 invalid credentials/missing token, farmer/mentor/admin role boundary checks, suspended account block).
  - `npm --prefix client test`: 4/4 passed (`src/test/AuthFlow.test.jsx` — interactive landing preview tabs & crop filter, EN/HI bilingual toggle, live identifier badge detection, unauthenticated `/dashboard` redirect).
  - `npm --prefix client run build`: Vite production build passed.
- **Unresolved dependencies:** Production MongoDB Atlas `MONGODB_URI` & `JWT_SECRET` in `server/.env` (only `.env.example` committed).
- **Next step:** Implement Slice 2 (Crop & District Profile).

### 2026-12-02 — Slice 2: Crop & District Profile + Roadmap Feature Intake
- **Status:** Complete and verified.
- **Files / Contracts added:**
  - Docs: Recorded Crop Bidding (`CROP_BIDDING.md`) as Slice 8 and Expert Video Consultation (`EXPERT_VIDEO_CONSULTATION.md`) as Slice 9 across `IMPLEMENTATION_ROADMAP.md`, `PRODUCT_REQUIREMENTS.md`, `SYSTEM_ARCHITECTURE.md`, `UI_UX.md`, and `MEMORY_CONTEXT.md`.
  - Backend (`server/`): `src/models/FarmerProfile.js`, `src/validators/farmerProfile.validator.js`, `src/services/farmerProfile.service.js`, `src/controllers/farmerProfile.controller.js`, `src/routes/farmer.routes.js`, `src/routes/index.js`, `tests/farmerProfile.test.js`.
  - Frontend (`client/`): `src/lib/indiaAgriCatalog.js`, `src/pages/FarmerProfilePage.jsx`, updated `src/pages/DashboardPage.jsx`, `src/components/layout/Navbar.jsx`, `src/App.jsx`, `src/test/FarmerProfile.test.jsx`.
- **Migrations:** Added `farmerProfiles` collection with unique `userId` index and `{ state, district }` index.
- **Tests & Results:**
  - `npm --prefix server test`: 13/13 passed (`auth.test.js` 9/9 + `farmerProfile.test.js` 4/4).
  - `npm --prefix client test`: 5/5 passed (`AuthFlow.test.jsx` 4/4 + `FarmerProfile.test.jsx` 1/1).
  - `npm --prefix client run build`: Vite production build passed.
- **Next step:** Implement Slice 3 (Curated Crop Care Knowledge Hub).

### 2026-12-02 — Mobile-First UI Redesign (`MOBILE_FIRST_UI_REDESIGN.md`)
- **Status:** Complete and verified.
- **Changes:**
  - Applied `#15583F` primary green, `#FAF9F5` warm background, `#FFFFFF` surfaces, `#18251E` ink, `16px` mobile base typography, and Devanagari fallback across `client/tailwind.config.js` and `client/src/index.css`.
  - Added `Field` (`FieldLabel`, `FieldError`) and `Sheet` UI primitives (`client/src/components/ui/field.jsx`, `client/src/components/ui/sheet.jsx`) and `48px` primary `Button` height.
  - Built `AppShell.jsx` with a compact header (`Navbar.jsx`), 4-item mobile Bottom Navigation Bar (`Home`, `Farm`, `More`, `Account`) with permanent labels and `pb-24` clearance, desktop left rail + optional right context rail, `More Services` sheet (`servicesCatalog.js`), and `Account` sheet (holding role badge, identifier, language toggle, and Sign Out).
  - Cleaned `DashboardPage.jsx` to remove dev slice labels, role-test widgets, and tall gradient banners; kept one-line greeting, live saved farm summary or single setup CTA, and compact upcoming services list.
  - Updated `FarmerProfilePage.jsx`, `AuthPage.jsx`, and `LandingPage.jsx` with full `हिन्दी` / `English` translation and inline `FieldError` placement.
- **Tests & Results:**
  - `npm --prefix client test`: 5/5 passed (`AuthFlow.test.jsx`, `FarmerProfile.test.jsx`).
  - `npm --prefix client run build`: Vite production build passed.
  - `npm --prefix server test`: 13/13 regression tests passed.

### 2026-12-02 — Full Platform Implementation (Slices 3–11) + Stitch Direct Field UI + External API Integrations
- **Status:** Complete and verified.
- **Features Delivered:**
  - **Knowledge Hub (Slice 3):** `KnowledgeArticle` model, seeded bilingual ICAR-aligned articles, category/crop/search filtering, and reading views (`/knowledge`, `/knowledge/:slug`).
  - **Secure Uploads, Farmer Questions, Mentor Q&A & Admin Console (Slices 4 & 5):** `UploadedImage` (magic-byte validation, Cloudinary signed upload + local fallback, scoped owner/mentor/lot authorization), `FarmerQuestion` (`Pending`, `Under Review`, `More Information Required`, `Answered`), Mentor response & status controls, and Admin console (`/admin`) with mentor assignment, user status management, reports, and `AuditLog`.
  - **Mandi Bhav (Slice 6 + Live AGMARKNET):** `MandiPriceRecord` (`minPrice <= modalPrice <= maxPrice` validation), `data.gov.in` live AGMARKNET adapter with caching (`includeLive=true`), and explicit `OFFICIAL LIVE` vs `SAMPLE DATA` badges (`/mandi`).
  - **AI Crop Doctor (Slice 7):** `CropCase`, `AiAssessment`, `CaseMessage` models, multimodal Google Gemini adapter (server-side key) with safe fallback, explicit uncertainty & escalation, anti-dosage-hallucination guard, and follow-up chat (`/crop-doctor`).
  - **Crop Bidding (Slice 8):** `buyer` public role registration, `CropLot`, `Bid`, `Deal` models, decimal-safe total calculation, self-bid block, private buyer bids, side-by-side comparison with Mandi reference, and atomic manual `Deal` confirmation (`/bidding`).
  - **Expert Video Consultation (Slice 9):** `MentorProfile` & `Consultation` models, verified expert listing & slot reservation concurrency guard, Razorpay Order + HMAC signature verification + sandbox failure/retry handling, Daily/WebRTC participant-only room join & rejoin (`/consultations/:id/room`), and idempotent post-call summary appended to question history without auto-closing.
  - **Crop Protection Store (Slice 11):** `Product` model with verified crop/target filtering, active ingredient, toxicity class, safety precautions, seller info, and external reference links (`/store`).
  - **UI/UX:** Applied Stitch Direct Field visual design system (`#f2fcf2`, `#ffffff`, `#174a36`, `#2c694e`, `#aeeecb`, Noto Sans + Devanagari, Material Symbols Outlined) across all screens and mobile bottom navigation.
- **Tests & Results:**
  - `npm --prefix server test`: **23 / 23 passed** across 7 suites (`auth`, `farmerProfile`, `knowledgeAndMandi`, `questionsAndAdmin`, `cropDoctorAndStore`, `cropBidding`, `videoConsultation`).
  - `npm --prefix client test`: **7 / 7 passed** across 2 suites (`AuthFlow`, `FarmerProfile`).
  - `npm --prefix client run build`: Vite production build passed (`446.04 kB` JS bundle).

### 2026-12-02 — Presentation Dataset Expansion, Dashboard Live Lot Alert & Atlas Index Fixes
- **Status:** Complete and verified.
- **Changes:**
  - Expanded seeded presentation datasets across `server/src/services/article.service.js` (8 bilingual ICAR/DAC-referenced articles), `server/src/services/product.service.js` (6 verified crop-protection products), `server/src/services/mandi.service.js` (10 explicitly `sample`-labelled mandi records across 7 states, paired with live AGMARKNET feed when configured), and `server/src/scripts/seedUsers.js` (7 demo accounts, 2 farmer profiles, 2 verified mentor profiles with live slots, 4 farmer questions covering all workflow statuses, 1 confirmed video consultation, 1 AI Crop Doctor case + 3 follow-up messages, and 3 open crop lots with competing buyer bids).
  - Updated `client/src/pages/DashboardPage.jsx` to fetch `/mandi-prices?includeLive=true&limit=3` and `/crop-lots?scope=mine` and render the Stitch-style Active Crop Lot (`खरीदार बोली अलर्ट`) preview card.
  - Fixed MongoDB Atlas text/compound index compatibility in `server/src/models/KnowledgeArticle.js` (`language_override: 'searchLanguage'`) and `server/src/models/Product.js` (split parallel-array compound index on `approvedCrops` and `approvedTargets` into two single-array indexes).
- **Tests & Results:**
  - `npm --prefix server run seed:dev`: Exited 0; seeded presentation dataset into MongoDB Atlas safely.
  - `npm --prefix server test`: **23 / 23 passed** across 7 suites.
  - `npm --prefix client test`: **7 / 7 passed** across 2 suites.
  - `npm --prefix client run build`: Vite production build passed (`447.31 kB` JS bundle).

### 2026-12-02 — Cross-System Deployment Hardening (Render + Vercel + Localhost)
- **Status:** Complete and verified.
- **Changes:**
  - Server (`server/`): Set `trust proxy` (`1`), cross-origin `helmet` resource policy, `0.0.0.0` binding on default `PORT=5000`, trailing-slash-insensitive CORS normalization allowing `https://krishimitra-eosin.vercel.app`, `krishimitra-*.vercel.app`, `localhost`/`127.0.0.1`, and `CLIENT_ORIGIN`, root health routes (`GET /`, `GET /health`), and OS temp fallback in `storage.adapter.js` for read-only container filesystems.
  - Client & Infra (`client/`, root): Added smart API URL resolution in `client/src/lib/api.js` (`resolveApiBase`, `resolveApiUrl` used by `ProtectedImage`), friendly 502/503/504 cold-start retry errors, `client/vercel.json` (SPA fallback + `/api/*` rewrite to `https://krishimitra-mpi9.onrender.com`), `client/.env.example`, `render.yaml`, and root `start` / `install:all` scripts.
- **Tests & Results:**
  - `npm --prefix server test`: **24 / 24 passed** across 7 suites (added Render health & Vercel/localhost CORS check).
  - `npm --prefix client test`: **8 / 8 passed** across 2 suites (added `resolveApiBase` / `resolveApiUrl` unit test).
  - `npm --prefix client run build`: Vite production build passed (`448.28 kB` JS bundle).

After each slice, record the date, feature, status, files or contracts changed, migrations, tests and results, unresolved dependencies, and next step. Record newly supplied features with their acceptance criteria and whether they supersede earlier decisions. Update companion docs together with verified changes. Keep credentials and personal farmer data out of handoff notes.

## Mandatory delivery workflow

Build one small feature at a time as a working full-stack slice. Complete its frontend, backend, database integration, validation, authorization, and automated tests. Integrate it into the working app, run integration tests and regression tests for existing flows, fix failures, and then start the next feature. Deliver the related service, controller, and routes together.

Continuously accept new features from the user during development. Record each request and its dependencies in the roadmap and memory, integrate it as another full-stack slice, and keep existing flows working. Update affected contracts, design, and documentation in the same change. The final deliverable must be one integrated application with working registration and login, backend-enforced role authorization, a connected database, functioning APIs, responsive screens, and all agreed features verified together.

## Original 65-line product summary

# KrishiMitra — AI-Powered Farmer Advisory & Market Information Hub

Act as a senior software architect, product designer, and full-stack MERN developer. We are building a project named **KrishiMitra**, an AI-powered Farmer Advisory and Market Information Hub designed to help Indian farmers make smarter farming decisions, improve crop productivity, reduce avoidable losses, and get better access to reliable agricultural information. Our main target audience includes small-scale and large-scale farmers who may not have advanced technical knowledge or easy access to agricultural experts. The platform should provide a simple, accessible and trustworthy digital farming experience where farmers can find crop-related solutions, understand market prices, learn modern farming techniques and discover suitable agricultural products in one place.

## Problem Statement

Indian farmers face several challenges throughout the farming process. They often struggle to identify crop diseases and pest attacks, understand which treatment is appropriate, access reliable agricultural guidance, learn modern farming techniques, improve soil fertility and find accurate mandi prices for their crops. Many farmers depend on local advice or informal sources, which may be incomplete, outdated or difficult to verify. They may also lack information about different crop varieties and quality grades, which can affect the price they receive when selling their produce. Additionally, small farmers may not have easy access to qualified agricultural experts. These problems can lead to crop losses, unnecessary expenses, poor farming decisions and lower selling prices. KrishiMitra aims to address these challenges through a centralized digital platform that combines AI-powered crop assistance, agricultural knowledge, transparent market information, human expert support and crop-protection product discovery.

## Project Vision and Solution

Our vision is to make KrishiMitra a smart digital farming companion for Indian farmers. It should support farmers from understanding crop problems to learning better farming practices and making informed selling decisions. Instead of using separate platforms for crop diseases, farming knowledge, mandi prices and product discovery, farmers should be able to access these services through one application. The platform should prioritize trustworthy information, simple explanations, regional accessibility and practical recommendations. We want to build a product that provides genuine value to farmers rather than just displaying information or acting as a basic mandi-rate listing website.

## Main Features and Functionality

The first major feature is the **AI Farming Assistant and AI Crop Doctor**. Farmers should be able to register or log in, open the AI assistant, select their crop, upload or capture a photograph of an affected leaf, fruit or plant, and describe the problem in simple language. The AI system should analyse the image and description, consider available crop and location information, and provide a preliminary assessment of possible diseases, pests or other crop-related issues. Its response should include observed symptoms, possible causes, practical immediate actions, preventive measures, relevant crop-protection options, safety precautions and supporting sources wherever available. Farmers should also be able to continue the conversation through an in-app AI chatbot and ask follow-up questions. If the AI is uncertain or the issue is high-risk, it should ask for more information or recommend contacting a qualified agricultural expert. Never claim that AI can identify every disease with 100% accuracy or provide unsupported pesticide dosage instructions.

The second major feature is **All-India Mandi Bhav**. Farmers should be able to explore agricultural market prices from different Indian states, districts and mandis. They should be able to filter information by state, district, market, crop, variety and date. Where reliable data supports it, the platform should also display grade- and quality-based price information. Each price record should clearly show the crop name, variety, market, minimum price, maximum price, modal price, unit, date and original data source. One of our key ideas is to help farmers understand that different crop varieties and quality grades may receive different prices. For example, better-quality onions may receive a different price from lower-quality onions, but KrishiMitra must only show this difference when supported by verified grade-specific records or actual buyer offers. Never invent current mandi prices or unsupported quality premiums. Official mandi prices, buyer offers and estimated prices must be clearly distinguished.

The third feature is the **Crop Protection Store**. Farmers should be able to discover relevant pesticides and other crop-protection products based on their crop and the identified farming problem. Product information should include the product name, manufacturer, active ingredient, formulation, approved crop and target information, verified usage instructions, safety precautions, seller information and purchase links. Product recommendations must be based on verified crop and target suitability. Do not generate random product suggestions or unverified purchase links. A future version may include seller accounts, shopping carts, payments, orders and delivery, but live checkout should only be implemented after seller verification, legal compliance, payment and fulfilment arrangements have been decided.

The fourth feature is the **Farming Knowledge Hub**. This section should provide free and understandable agricultural information about modern farming methods, crop-care techniques, pest prevention, soil fertility management, water management, hybrid crop information, sustainable agriculture, environmental issues and seasonal farming practices. Articles should be organized by crop, category, region and language wherever possible. The information should come from credible agricultural sources and should be reviewed before publication. The platform should avoid presenting unverified farming claims as professional recommendations.

The fifth feature is **Farmer Questions and Agriculture Mentor Support**. Farmers should be able to submit agricultural questions through a form and optionally upload crop photographs. Agriculture mentors should be able to view submitted questions, review the information, respond with guidance and update the question status. Farmers should be able to see their previous questions, mentor responses and status, such as Pending, Under Review, Answered or More Information Required. The Admin role should manage the platform and its content, while agricultural guidance should come from appropriately qualified mentors or verified sources.

The sixth feature is the **Farmer Profile and Farm Information**. Farmers may maintain their personal profile, location, district, preferred language, farm details and crops they cultivate. This information can help personalize crop guidance, market information and farming content. This feature can be expanded gradually after the original MVP is complete.

The seventh feature is the **Admin Dashboard**. Administrators should be able to manage users, farmer accounts, agriculture mentors, farming articles, submitted questions, product information, mandi records, reports and platform content. Administrative access must be protected through role-based authorization. Admins should not automatically be treated as agricultural experts.

## User Roles

The application should initially support three primary roles: Farmer, Agriculture Mentor and Admin. Farmers can access crop assistance, mandi information, farming articles, product discovery and their own questions. Agriculture Mentors can review assigned farmer questions and provide guidance. Admins can manage users, content, data and platform operations. A Seller role may be introduced in a future version if the product marketplace requires seller accounts and product management.

## Technology Stack

We have selected and purchased the MERN Stack Pack and MongoDB Atlas Pack for this project. The main frontend technology should be React.js with Vite, Tailwind CSS, React Router and reusable component architecture. Use shadcn/ui as the primary component foundation and 21st.dev as a source of premium React UI component inspiration. Use Lucide React for icons and Framer Motion for smooth, meaningful animations where appropriate. Use React Hook Form and Zod for form handling and validation, and Context API or Redux Toolkit for application state depending on complexity. The backend should use Node.js and Express.js with a modular REST API architecture. MongoDB Atlas should be the primary database, with Mongoose for schema modelling, validation and indexing. JWT and bcrypt should be used for authentication and password security. Use Cloudinary or an equivalent secure object-storage service for crop image uploads rather than storing large image files directly in MongoDB. AI functionality should be integrated through a suitable AI model API, with all provider credentials stored securely on the backend. AGMARKNET and data.gov.in can be evaluated as mandi-data sources subject to actual access and licensing. Open-Meteo may be integrated for weather information if required. Use Postman for API testing, Jest or Vitest and Supertest for automated testing, Git and GitHub for version control, and Vercel, Render or equivalent services for deployment.

## Database Architecture

The MongoDB database should be designed around clearly separated collections such as users, farmerProfiles, cropCases, aiAssessments, caseMessages, knowledgeArticles, mandiPriceRecords, products, sellers, orders and auditLogs. Each collection should have suitable validation, references and indexes. Crop cases should store the farmer's problem description, crop details, location, uploaded image references and current status. AI assessments should store the assessment, provider and model version, supporting sources, safety status and relevant case reference. Mandi records should include the market, crop, variety, grade where supported, price values, unit, date and source. Product records should contain verified manufacturer, formulation, active ingredient, approved crop and target information, safety details and seller information. User roles and permissions must be validated on the backend.

## System Architecture

Build the initial application as a modular monolithic MERN application rather than introducing unnecessary microservices. The React frontend should communicate with a versioned Express REST API, preferably using the `/api/v1` prefix. The backend should separate routes, controllers, services, models, validators and middleware. Authentication, role-based access, input validation, resource ownership checks, error handling and rate limiting should be implemented consistently. AI providers, image storage, mandi-data sources and product marketplace integrations should be connected through separate service or adapter layers so that external providers can be changed without rewriting the entire application. All sensitive API keys must remain on the server. Crop images should be stored using secure external storage with appropriate access controls.

## Premium UI/UX Design Requirements

The most important design requirement is that **KrishiMitra must look and feel like a premium, polished, modern and advanced AgriTech SaaS product across every page and feature**. Use shadcn/ui as the primary UI component library and 21st.dev as inspiration for premium React components, dashboards, layouts, forms, cards, navigation, chatbot interfaces, tables, modals and other interactive elements. Use a consistent Tailwind design system with reusable design tokens, a premium agriculture-inspired colour palette based on deep agricultural green, natural green and warm neutral surfaces, readable typography, refined spacing, polished cards, clear visual hierarchy and consistent iconography. The UI must feel professional and visually impressive without looking like a generic admin template. At the same time, the platform must remain extremely easy for farmers with limited digital literacy. Use simple language, Hindi-friendly wording, large touch targets, clear icons with labels, short forms, minimal steps and explanations of technical agricultural terms. Design mobile-first and ensure the interface works properly on mobile, tablet and desktop. Premium quality must never be sacrificed for simplicity. Every feature, page, dashboard, form, chatbot, modal, table and interaction must follow the same design system. Every screen must include appropriate loading, empty, error, success, disabled and responsive states. Do not leave dead buttons, broken links or unfinished interactions. Inspect the compatibility, accessibility and licensing of external components before adapting them.

## Business Model

KrishiMitra should provide essential agricultural information in an accessible way while generating revenue through useful additional services. Potential business models include subscriptions for Farmer Producer Organizations, cooperatives and agricultural institutions; optional paid consultations with verified agriculture experts; transparent commissions from verified crop-protection product sellers; and future premium farm analytics or additional services. These are possible revenue opportunities and should be validated before implementation. Do not mislead farmers, hide important information behind unnecessary payments or allow sponsored recommendations to appear as independent expert advice.

## MVP and Development Priorities

The original hackathon MVP should be completed before implementing every advanced feature. The MVP must include farmer registration and login, crop and district selection, curated crop-care articles with category search, a farmer question form with optional image upload, mentor responses and question status, and a sample mandi-price list with visible date and source labels. After this baseline works reliably, implement the AI Crop Doctor and in-app AI assistant as the main advanced differentiator. Then expand mandi information, crop-protection product discovery, the farming knowledge hub, farm profiles and other future capabilities. Demo and seed prices must be explicitly labelled as sample data, not real-time market information.

## Development Rules for the AI Coding Agent

Before writing code, inspect the existing repository and read the project's product requirements, system design, UI/UX design, database design, API documentation and implementation roadmap. Identify missing decisions and explain the proposed implementation plan before making major changes. Do not start implementing the entire application at once. Work on one logical feature at a time, complete its frontend, backend, database integration and tests, and then move to the next feature. For implementation requests, provide the complete related service, controller and route implementation together rather than splitting one feature across unrelated responses. Follow the existing architecture and naming conventions. Do not overwrite unrelated files, silently change API contracts or modify database structures without explaining the impact. Add validation, authorization, error handling and relevant automated tests. Update the project documentation whenever an API, schema, feature or design decision changes. Never expose secrets in frontend code or commit real environment variables. Do not invent AI diagnoses, pesticide instructions, mandi prices, data sources, seller verification or agricultural expert credentials. Clearly communicate uncertainty and refer high-risk cases to qualified experts.

## Final Product Goal

KrishiMitra should become a trustworthy digital farming companion that connects AI-powered crop advisory, human agricultural expertise, transparent mandi information, free farming knowledge and relevant crop-protection product discovery in one platform. Our goal is not simply to build another agriculture website. We want to create a practical solution that helps Indian farmers understand crop problems, make informed farming decisions, reduce avoidable losses and improve access to useful agricultural information.

**KrishiMitra — Smart Farming. Better Decisions. Stronger Farmers.**
