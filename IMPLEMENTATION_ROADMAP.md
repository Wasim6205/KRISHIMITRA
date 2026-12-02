# KrishiMitra implementation roadmap

This slice order is proposed. The original hackathon baseline must work reliably before the advanced AI features. Adjust slice boundaries and sequencing to existing code and dependencies, and record changes in memory.

| Slice | Deliverable and verification gate |
| --- | --- |
| 1. Accounts and roles | React auth screens, Express auth, Atlas users, bcrypt/JWT, role guards and protected navigation. Test registration, login, invalid credentials, and attempts to acquire privileged roles |
| 2. Crop and district | Persist and display a farmer's crop and district. Test validation, reload persistence and cross-account access |
| 3. Curated crop care | Reviewed seeded articles, category search, list and reading screens. Test filtered results, publication rules, and accessibility states |
| 4. Farmer questions | Submission, history, status and optional secure image upload. Test with and without images, invalid uploads, and ownership |
| 5. Mentor workflow | Assigned question queue, mentor answers and statuses, farmer updates, and the admin controls needed for assignment. Test role boundaries, assignment restrictions and response visibility |
| 6. Sample mandi list | Date, source, unit and explicit sample labels. Test rendering, filtering and clear distinction from live information. Run all MVP tests and demonstrate the connected baseline |
| 7. AI Crop Doctor and chat | Implement assessment and follow-up as sequential slices. Verify provenance, uncertainty, escalation, provider errors and private case access. Keep keys server-side |
| 8. Crop Bidding (फसल बोली) | Buyer role login (isolated from store sellers), CropLot publishing with farmer profile crop/district prefill and secure photos, decimal-safe Bid submission, side-by-side comparison with sample/live Mandi Bhav reference, and transactional Deal confirmation without auto-accept. Verify owner-only accept, self-bid block, deadline cutoff, lower-rate bid acceptance, and concurrent accept idempotency |
| 9. Expert Video Consultation | Verified Agriculture Mentor profiles & Admin eligibility verification, slot & fee preview, explicit sharing consent per questionId, reservation/payment webhook idempotency, short-lived participant-only video join tokens with rejoin, and idempotent post-call summary linked to question history. Verify consent scoping, double-booking guard, unauthorized 3rd-party join block, and preserved free Q&A |
| 10. Mandi expansion | Add location, crop, variety, market and date filters and eligible source integrations. Verify provenance, data access/licensing, unit/date display, and grade evidence |
| 11. Product discovery | Verified crop/target catalog, sourced usage and safety information, and verified purchase links. Gate live checkout on seller verification, legal compliance, payment and fulfilment decisions |
| 12. Knowledge and farm profile expansion | Add regional/language organization, broader articles, farm details and approved personalization in separate slices |
| 13. Admin expansion and release | Complete agreed management and reporting slices. Verify all roles, connected services, data, responsive layouts, and deployment configuration. Run the final regression suite |

## Feature intake and release checks

Record new user requests with scope, dependencies, acceptance criteria and affected contracts. Place each into the roadmap while work continues. Use small migrations with compatibility checks for existing data. Use Git/GitHub, Postman, Jest or Vitest and Supertest. Check normal and failed requests, role access, unauthorized ownership, and dependent existing flows after each slice. Review mobile, tablet and desktop states.

At handoff, provide setup, environment variable names without values, startup and test commands, sample-data instructions, and the verified role flows. Record any pending optional decisions. Select deployment services when needed. Confirm the integrated app works with real collections and APIs and that sample prices remain visibly labelled.

## Mandatory delivery workflow

Build one small feature at a time as a working full-stack slice. Complete its frontend, backend, database integration, validation, authorization, and automated tests. Integrate it into the working app, run integration tests and regression tests for existing flows, fix failures, and then start the next feature. Deliver the related service, controller, and routes together.

Continuously accept new features from the user during development. Record each request and its dependencies in the roadmap and memory, integrate it as another full-stack slice, and keep existing flows working. Update affected contracts, design, and documentation in the same change. The final deliverable must be one integrated application with working registration and login, backend-enforced role authorization, a connected database, functioning APIs, responsive screens, and all agreed features verified together.
