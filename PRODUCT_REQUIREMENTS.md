# KrishiMitra product requirements

Indian farmers need reliable help identifying crop diseases and pests, choosing appropriate next steps, improving soil fertility and farming practices, and comparing mandi prices across varieties and grades. Informal advice and limited access to experts can lead to crop losses, needless expenses, and lower selling prices. KrishiMitra brings practical, regionally accessible guidance and transparent market information together.

## Roles

| Role | Access |
| --- | --- |
| Farmer | Crop assistance, mandi information, farming articles, product discovery, own profile and questions |
| Agriculture Mentor | Review assigned questions, request information, respond with qualified guidance, update status |
| Admin | Manage users, farmer accounts, mentors, articles, questions, products, mandi records, reports, and platform content. Admin privileges alone confer no agricultural expertise |
| Seller (future) | Potential marketplace account if seller and product management are approved |

## Feature requirements and acceptance

1. **AI Farming Assistant and AI Crop Doctor.** A signed-in farmer selects a crop, uploads or captures a leaf, fruit, or plant image, and describes the issue. Consider available crop and location context. Return a preliminary assessment covering observed symptoms, possible diseases, pests or other causes, immediate actions, prevention, relevant crop-protection options, precautions, and supporting sources when available. Allow in-app follow-up chat. Ask for more information when uncertain and route high-risk cases toward qualified help. Never guarantee diagnosis accuracy or produce unsupported pesticide dosages.
2. **All-India Mandi Bhav.** Browse and filter by state, district, market, crop, variety, and date. Display crop, variety, market, minimum, maximum, modal price, unit, date, and original source. Show grade or quality only for verified grade-specific records or actual buyer offers. Explicitly distinguish official prices, buyer offers, estimates, and demo samples. Never invent live prices or quality premiums.
3. **Crop Protection Store.** Discover products suited to a verified crop and target combination. Show product, manufacturer, active ingredient, formulation, approved crop and target, verified usage and safety information, seller information, and verified purchase links. Seller accounts, carts, payments, orders, delivery, and live checkout are future scope. Live checkout requires seller verification, legal compliance, payments, and fulfilment decisions.
4. **Farming Knowledge Hub.** Publish free, understandable, reviewed content from credible agricultural sources. Cover modern farming, crop care, pest prevention, soil fertility, water, hybrid crops, sustainability, environmental issues, and seasonal practices. Organize by crop, category, region, and language where possible. MVP includes curated crop-care articles and category search.
5. **Farmer Questions and Agriculture Mentor Support.** Farmers submit questions and optional photos, and see their own history, guidance, and status. Assigned mentors review, respond, and update Pending, Under Review, Answered, or More Information Required. Guidance comes from qualified mentors or verified sources.
6. **Farmer Profile and Farm Information.** Support personal details, location and district, preferred language, farm details, and cultivated crops. Use approved information to personalize advice, market information, and articles. Expand beyond MVP crop/district selection gradually.
7. **Admin Dashboard.** Protect operational management of users, farmers, mentors, articles, questions, product information, mandi records, reports, and content through backend role checks.

## MVP release gate

Verify registration and login, crop and district selection, curated articles with category search, farmer questions with optional crop photos, mentor responses/status, and sample mandi listings with clear sample, date, and source labels. Verify role boundaries and ownership with multiple accounts. Demonstrate the connected flows before starting AI.

## Potential business models

Validate FPO, cooperative, or institution subscriptions, optional consultations with verified experts, transparent commissions from verified sellers, and future premium analytics or services before implementation. Keep essential information accessible and clearly identify sponsored recommendations.

## Mandatory delivery workflow

Build one small feature at a time as a working full-stack slice. Complete its frontend, backend, database integration, validation, authorization, and automated tests. Integrate it into the working app, run integration tests and regression tests for existing flows, fix failures, and then start the next feature. Deliver the related service, controller, and routes together.

Continuously accept new features from the user during development. Record each request and its dependencies in the roadmap and memory, integrate it as another full-stack slice, and keep existing flows working. Update affected contracts, design, and documentation in the same change. The final deliverable must be one integrated application with working registration and login, backend-enforced role authorization, a connected database, functioning APIs, responsive screens, and all agreed features verified together.
