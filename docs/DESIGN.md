# Pendoya design brief — proposed v1
## Brand name
The founder selected Pendoya for all six interfaces. Use Pendoya in public copy and D0 previews. The name draws inspiration from the Swahili word upendo (love). Pendoya is a coined name. The founder selected Grove as the visual direction for all six interfaces.

## Ownership and workflow
Codex owns UX research hypotheses, information architecture, flows, UX copy, visual design, implementation and testing. The founder acts as product manager and approves scope, design direction and release. No Figma input is required. Do not claim user research has been conducted. Use coded prototypes and screenshots; if screenshot tools are unavailable, provide local preview commands and disclose the limitation.
## Approved visual direction — Grove

The founder approved Peach + Deep Plum on 17 December 2026, replacing Peach + Deep Teal across all six interfaces.

Friendly, premium, caring, playful consumer experience; calm, professional healthcare and business workspaces. Use the paw-and-heart mark and the Peach + Deep Plum palette across all six interfaces. Use peach #FFAD8C for primary actions and selected controls with charcoal #202D34 labels and terracotta #974024 outlines on light surfaces. Use deep plum #593A62 for headings, icons and dark panels. Pair warm ivory #FFF8F3 backgrounds with white cards, soft lilac #F0E6F4 secondary surfaces and blush #FFE5D9 pressed states. Keep urgent, warning, error and success colours distinct. Avoid white labels on peach. Plus Jakarta Sans headings and Inter body, with system fallback. Use 4/8 spacing, restrained shadows, 12–20px card radii, consistent icon family and realistic synthetic content. Avoid excessive gradients, generic dashboard cards and emoji as navigation icons. Use licensed or original assets only; document provenance. No fake ratings, claims or testimonials.
## Interfaces
Consumer mobile: Use Ripple with Home, Scan, Store and Clinics. Label the Home-only top-left plus “Create post” for screen readers. Keep notifications accessible from Home and Account accessible via the top-right avatar on all four tabs. Design onboarding, pet profiles, social content, scan consent and urgent routing, private reports, commerce, booking, remote consultation entry, wallet history and settings. Make urgent care actions prominent and never mix emergency results with sales.
Merchant web: overview, products, inventory, orders, promotions, reviews, settlements, staff and settings. Prioritize actionable order queues and stock alerts.
Clinic manager web: overview, calendar, appointments, veterinarians, services/prices, patient access, earnings, reviews and staff. Vet workspace: assigned appointments, availability, consented records, notes and follow-up. Separate clinical and financial permissions.
Admin web: operational queues for verification, moderation, AI safety, disputes/refunds, support and audit. Mask sensitive information by default; require reasons for high-impact actions. No unrestricted clinical record access.
Public website: home, features, scan, shop, clinics, partner acquisition, about, FAQ, contact, legal and download. Clear calls to action and truthful availability; no unsupported clinical claims.
## Design milestone D0 (after scaffold, before feature implementation)
1. Draft sitemap, role navigation, core journeys and UX copy; identify assumptions.
2. Create shared semantic tokens, accessible primitives and component gallery for web and mobile. Include responsive, focus, disabled, loading, error, empty and success states.
3. Build coded preview routes with synthetic data for all six interfaces: consumer journeys listed below, merchant orders, clinic calendar, vet appointment, admin approval queue and website home. Clearly label previews; no real writes or payments. Restrict preview routes to development.
4. Run available preview tools; inspect at 390px mobile, 768px tablet and 1440px desktop (where relevant). Capture screenshots if supported. Test keyboard, contrast, touch targets, screen-reader labels and overflow. Report actual results.
5. Present preview links/commands, design decisions and open questions. Stop for founder approval. Do not implement full feature logic until approved. Record approved tokens and decisions in docs/DESIGN.md and STATUS.md.
### Consumer preview scope approved on 16 December 2026

Cover welcome and onboarding, Home, Create, post details and comments, user and public pet profiles, screening, Store, product details, cart and checkout, Clinics, booking and Account. Use original Pendoya layouts with familiar social interactions.

Demonstrate a user without a pet publishing a text post and an owner previewing a carousel with optional pet tagging. Include For You, Following, Explore, follow/unfollow, draft recovery, permission denial, failed upload and retry, successful publication and a private pet hidden from other users. Simulate these actions locally and clearly label sample content. Keep the visual direction and feature previews subject to founder review.

## Per-feature design gate
Before implementation, propose screen inventory, user flow, copy, permissions, interaction states and acceptance criteria. Build preview, request approval, then connect backend and test. Reuse approved components; do not redesign unrelated features. Verify mobile safe areas, keyboard, text scaling, responsive tables, focus and reduced motion. Use WCAG 2.2 AA as web target. Distinguish mock data from live data. Report screenshots or preview commands, test evidence, blockers and next decision. Founder approval is not clinical/legal/security certification.

## Pendoya identity review · 16 December 2026

The founder chose Grove. Bounce and Hearth remain comparison references. “A better life together.” is the working tagline pending copy review.

| Direction | Mark and heading | Primary | Intended emphasis |
|---|---|---|---|
| Grove | Heart in a paw, Plus Jakarta Sans | #104B39 | Calm care and everyday community |
| Bounce | Smiling puppy, Nunito | #243CC3 | Playful social discovery |
| Hearth | Curled tail P, Fraunces | #86361F | Personal stories and a quieter tone |

Run `npm run dev:web` and open `/brand` at the displayed local address. Compare Identity, Welcome, Feed and Website. Expand a direction to view the wider website. Try a sample text post using Create post. All interactions are temporary and reset on leaving the feed.

The SVG marks are original project artwork. The three synthetic photos were generated for this review using OpenAI image generation on 16 December 2026. The WebP assets and locally hosted Latin variable fonts from Fontsource (Inter, Plus Jakarta Sans, Nunito and Fraunces) are in apps/web/app/brand/assets alongside their font licenses. Check extended language coverage before localization.

These web mockups are for identity selection. The full mobile journeys, native components, professional portals and comprehensive accessibility checks remain separate D0 work.

## D0.1 · Grove reusable components for review

Use the semantic values in `packages/design/index.ts`. The approved colours are complemented by white surfaces, muted text, borders and dedicated feedback pairs. Use forest on mint, ink on apricot and white on forest. Reserve dark red with explicit text for urgent escalation. Never signal a warning with colour alone.

- Plus Jakarta Sans headings and Inter body. The base scale is 36, 24, 20, 16, 14 and 13. Native text allows system scaling. The web gallery hero scales independently.
- Spacing uses 4, 8, 12, 16, 24 and 32. Inputs use 12 radius, cards use 20. Interactive controls target a minimum height of 48.
- Shared line icons are original Pendoya paths. Native PNGs are generated from those paths using Sharp. Native fonts use Expo Google Fonts with the bundled font licenses. The web gallery reuses the licensed fonts and synthetic imagery from the brand review.
- The galleries demonstrate input validation, selected and disabled states, a visibility switch, busy and saved states, reset confirmation, a sample card and navigation. Feedback includes empty, loading, success, error, offline, permission and urgent examples. Text, role and state accompany colour changes. Preview buttons never grant permissions, contact a clinic or create a real record.
- Test by clearing the pet name, saving, entering a fictional name, selecting Cat, toggling visibility, saving and resetting. In Feedback choose Error and Try again. Confirm that Urgent provides immediate veterinary guidance without a store or scan action.

These previews do not implement account access, profile persistence or the D0.2 consumer journeys. They require separate design review.

## Approved mobile navigation · Ripple

In the D0.1 preview, Home, Scan, Store and Clinics are the four destinations. The top-left Create post button is exclusive to Home. The top-right avatar opens Account from every destination. Edit profile groups the photo, display name and bio. Settings groups notifications, privacy, security and accessibility. Closing Account preserves the selected destination.

The founder selected Ripple. Use a floating bar with four persistent labels and a forest-green capsule that moves to the selected destination. Respect reduced motion and use an opaque fallback when needed for legibility. Glide remains at /system#navigation for comparison only. The translucent web treatment illustrates the concept. The native sample uses solid surfaces and menu placeholders. Native iOS Liquid Glass, full settings and the consumer feed are outside this comparison.

## D0.2 · Approved consumer preview decisions

The first consumer group uses Grove and Ripple. The walkthrough places the light wordmark and apricot paw directly over a shaded photo. Pet save confirmation can be dismissed and clears after four seconds. A solid heart indicates a like. Post options open in a bottom sheet. Save, Share and Copy link are common actions. Authors can edit or delete their own posts. Other posts offer Not interested with Undo, conditional Unfollow, Report and Block. Saved posts are under Account.

The founder approved the D0.2 Scan preview. Keep emergency help directly accessible, route possible emergencies away from screening, require consent before processing and keep per-pet reports private with separate, revocable permission for each simulated share.

Use the Pendoya wordmark on splash, walkthrough and Home inside the mobile app. Authentication and other destinations lead with their page titles. Keep primary tab actions and the account avatar in the header.

The Store header keeps Wishlist, Cart and Account. Order history and tracking are available under Account → My orders.

### 2026-12-18 · Consumer Marketplace approved

The founder approved the Marketplace and Checkout design preview. Keep Wishlist, Cart and Account in the Store header and My orders in Account. This approval covers the prototype only.

### Clinics proposal for review

Compare sample Lagos clinics by pet type, area, format and price. Show emergency help before booking. Select a veterinarian, a time in WAT, a pet and a reason. Ask permission before sharing pet details. A scan report requires its own permission. Use fictional fees, a five-minute sample hold and illustrative refund terms. Show pending payment separately from confirmation. Offer a simulated waiting room for eligible video visits, appointment changes and a rating after completion. Review the terms, location, medical content and provider choices separately before live use.

### 2026-12-18 · Consumer Clinics approved

The founder approved the consumer Clinics and appointment design. Clinic operations and veterinarian tools remain separate previews. The sample policies, credentials, providers and hold duration remain illustrative.

## D0.3 · Merchant orders for review

Orders opens with actionable queues for accepting, packing, shipping and delivery. A side panel keeps the queue in context. Smaller screens group each order into a compact record. Staff can review paid amounts, add tracking and record delivery evidence. Finance requests pause fulfilment. Inventory highlights variants at or below two units and records reasons for adjustments. The threshold and fulfilment role permissions are preview assumptions. Read-only mode demonstrates unavailable actions. Future implementation requires server-side store scoping, authorization, durable audit records and financial controls.

## D0.4 · Clinic calendar for review

Use the clinic’s local time and compare individual vets side by side. Show visit format in words alongside colour. Use the agenda at widths up to 880 px. Keep the existing slot until a change succeeds. Restrict alternate veterinarians by visit format, record owner agreement for reassignment and require a reason for every change. Keep cancelled records separate from active visits. Clinic operations exclude clinical notes, reports and consultation links.

The fictional week, three vets, 30-minute visits, closures, shifts and refund policy are preview assumptions. Real access checks, owner consent, availability, notifications and audit records require backend enforcement.

### 2026-12-18 · D0.4 clinic calendar approved

The founder approved the clinic calendar preview. Keep operational scheduling separate from the treating vet’s private workspace.

## D0.5 · Veterinarian appointment preview for review

Show only the sample vet’s assigned visits. Open patient details alongside the schedule on desktop and below it on compact screens. A shared record can disappear when consent is withdrawn. Keep private notes, visit outcomes and corrections out of the owner summary. Confirm signing before locking the note. Append corrections separately. Preview the owner summary and follow-up before explicit release. Protect booked times and clinic breaks in Availability. Real access, consent, signature integrity and notifications require server-side controls.

### 2026-12-18 · Approval before D0.6

The founder approved proceeding from the vet and merchant review to the Super Admin Dashboard. Carry forward the merchant dropdown spacing, detail breadcrumbs and Back navigation with filter restoration.

## D0.6 · Super admin verification queue for review

Give verifiers a searchable list of merchants, clinics and vets. Show masked evidence and the decision side by side on wide screens. Require an evidence check, reason and confirmation. Block approval for unresolved evidence issues. Keep suspensions separate from routine rechecks and require an impact plan. Simulate super admin, reviewer and read-only roles. Keep prior and new states, reviewer, time, reason and impact in the session audit log. Clinical records and finance operations are outside this preview.

### 2026-12-18 · D0.6 admin preview approved

The founder approved the Super Admin verification and audit preview. The demo does not grant production privileges.

## D0.7 · Prelaunch public homepage for review

Use the approved Peach + Deep Plum palette and existing synthetic photography from the Grove study and consumer catalogue. Introduce the community, screening, store and clinics through an interactive feature section. Keep pet lover and partner calls to action distinct. Show a separate pet store and clinic introduction, an About section and expandable FAQs. State the proposed Lagos location and prelaunch status. Use sample addresses and explicit consent to demonstrate the waitlist without collecting data. Production copy, contact and policy pages, live partner applications and download links are deferred to the website milestone.
