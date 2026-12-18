# Build status

## 2026-12-16 · M0 Project Foundation

Founder approved local M0 only. D0 and M1–M9 have not started. The screens use provisional styling. No production services, account data or credentials were used.

### M0 deliverables

- M0 workspace and CI — local Git initialized without a commit or remote. Added .gitignore, .nvmrc, .env.example, package.json, package-lock.json, eslint.config.mjs, .github/workflows/checks.yml, packages/config and README.md.
- M0 sample and tests — packages/domain and scripts/check-web.mjs. The only sample is a fictional dog. The development check cannot authorize access to user records.
- M0 web and mobile — apps/web and apps/mobile contain a home screen and sample navigation. Next generated apps/web/AGENTS.md during startup.
- Updated docs/STATUS.md. Product requirement IDs AUTH-01 onward remain future work.

### Evidence

- Homebrew Node 26.15.0 LTS and npm 11.21.3 were available. System Node 19 was left intact. Xcode completed component setup. Simulator inventory included iOS 18.5 and Android Medium_Phone_API_36.0.
- npm ci --prefer-offline --no-fund succeeded from clean workspace manifests in a temporary directory after an initial ENOTEMPTY error. Final lockfile and installed dependencies moved into Duke. npm reported 0 known vulnerabilities and an install-script warning for fsevents. A scoped override uses minimatch 11 for @expo/fingerprint to avoid the flagged v10 dependency. Revisit on Expo upgrade.
- Expo install --check passed after aligning React to 19.3.0. npm run lint, npm run typecheck and npm test passed (6 tests covering development and denied fixture modes).
- npm run build passed for Next.js and both Expo exports. These are bundles, not signed native builds.
- npm run dev:web and node scripts/check-web.mjs passed on 127.0.0.1:3000. node scripts/check-web.mjs --production passed on 127.0.0.1:3100 after server readiness, including 404 for /preview. HTTP checks verify navigation links without clicking them.
- npm run dev:mobile started Metro on port 8081. iOS and Android development bundle requests both returned 200.
- GitHub Actions has not run remotely. No real authorization endpoints exist in M0. Direct cross-tenant and role tests belong to M1.
- Browser check passed separately. Clicked View sample pet, verified Milo and the sample label, then clicked Back to home and confirmed the welcome heading.

### Outstanding M0 verification

The iPhone 16 Pro simulator remained on the Apple startup screen during the launch attempt. Stopped Metro and shut down the simulator. Free space dropped to about 5 GB during testing. Android emulator launch was deferred to limit disk pressure. Native screen rendering and tap navigation remain unverified. Retry on a compatible device or simulator with more available storage before closing M0. D0 requires separate approval.

### 16 December 2026 · M0 follow-up

Expo Go launched on iPhone 16 Plus (iOS 18.5). The initial screenshot revealed a missing button background. Updated apps/mobile/Screen.tsx to use a directly styled Pressable and Expo Router. Verified [home](evidence/m0-home.png) and [Milo](evidence/m0-profile.png) visually after the fix. The preview was opened with an Expo deep link. Native taps and Android runtime remain unverified. The simulator and Metro were stopped after the check.

### Approved product decisions · FEED-01 through FEED-05

Updated BLUEPRINT.md, DESIGN.md and BUILD_STEPS.md. The founder approved central Create, text posts and carousels, following, optional pet tagging, privacy-controlled pet profiles and expanded D0 previews. Short videos and Stories are P1. Messaging is deferred. No social feature code or D0 previews have been implemented. The founder selected Pendoya as the public name for all six interfaces. Duke remains the internal project name and still appears in M0 screens. Next steps are native tap verification and a separate D0 plan and approval.

Post-fix checks passed for lint, mobile and domain TypeScript, web TypeScript with --incremental false after a compiler delay, six unit tests and iOS/Android exports.

### M0 Android retry

The API 36 emulator booted, but Expo Go installation stalled before the accessibility tap test could run. Shut down the emulator. Android launch and native taps remain open. The founder-approved Pendoya visual comparison is a separate local web review and introduces no core feature implementation.

## 16 December 2026 · Pendoya identity comparison

Approved scope for this review was three directions. Added apps/web/app/brand/ (development route, interactive studio, identities, CSS, assets and licenses), updated apps/web/app/layout.tsx and page.tsx, scripts/check-web.mjs, docs/DESIGN.md and this log. Screenshots are in docs/evidence/brand/. M0 Android and tap checks remain open. No D0 sign-off or feature approval.

The workspace dependency cache contained cloud-offloaded files. Verified a source-matched temporary copy after installing from the existing lockfile. Lint, strict type checks, 6/6 unit tests and Next production build passed. Development and production route checks passed, including HTTP 404 for /brand and /preview in production.

A local Chrome test exercised 390, 768 and 1440 px layouts across four views. No horizontal document overflow, broken images or buttons under 44 × 44 CSS pixels in those comparisons after fixing the Store target. Verified keyboard focus and Enter switching, expanding and comparing directions, opening a feed, disabled blank submission, posting synthetic text, like/follow clicks and switching homepage sections. Primary button text, poster titles, body text on paper and avatar initials measured at least 5.72 to 1 contrast. No screen reader certification, native brand testing or user research. The founder selected Grove for all six interfaces. Recorded the direction in docs/DESIGN.md and docs/BLUEPRINT.md. The working tagline and individual screens remain open for review. Next is the D0 design system and prototype plan.

## 16 December 2026 · D0.1 Grove galleries ready for founder review

The approved design system scope is implemented for review. D0.2 and feature development have not started. M0 native taps and Android runtime remain unverified.

- Changed shared files in packages/design, root package.json and package-lock.json, scripts/icons.mjs and scripts/check-web.mjs. Added apps/web/ui, apps/web/app/system, apps/mobile/ui and apps/mobile/app/system.tsx. Updated the app manifests, workspace dependencies, navigation, mobile Screen.tsx, web home page and Next configuration. Updated README.md, DESIGN.md and this log.
- Verification used a temporary local copy with matching changed sources and lockfile. The workspace offline install stalled on cloud-backed files, so the two native font packages were copied from that install and the design workspace linked directly. Verified local resolution. Expo install --check passed. npm audit returned zero known vulnerabilities after removing react-native-svg and generating native icons with Sharp.
- npm run lint, npm run typecheck, npm test (10 of 10), npm run build (iOS and Android exports and web production build) passed. The final web build passed after a typography adjustment. Development and production HTTP checks passed, including denial of /system in production.
- Chrome tests at 390, 768 and 1440 pixels checked all three panels, keyboard selection, focus, button/input bounds of at least 44 pixels, no horizontal page overflow, blank input, saving, reset, selected navigation, error retry and urgent guidance. Screenshots are in docs/evidence/grove.
- Expo Go initially reported a startup error. After restart the iPhone 16 Plus simulator displayed the gallery through a deep link, captured in docs/evidence/grove/ios.png. No native tap test, Android runtime test, full screen reader evaluation or accessibility certification. Next decision is founder review of D0.1 before the consumer prototype plan.

### D0.1 · Navigation refinement for review

Updated apps/web/ui/Grove.tsx, apps/web/ui/grove.css, apps/web/app/system/Gallery.tsx, apps/mobile/app/system.tsx and packages/design/index.ts and index.test.ts. The current destination uses a circular forest background and bold label. Create is an action that preserves the selected destination. Chrome checks passed at 390, 768 and 1440 px including keyboard selection, minimum 44 px controls and Create retaining Store. Screenshots in docs/evidence/grove/navigation-*.png. Lint, typecheck and all 11 unit tests passed in the preview copy. Revised native UI has not been device tested. Native iOS 26 Liquid Glass is proposed for the app shell, not implemented in this gallery.

### D0.1 · Four destinations and Home-only Create

Replaced the prior two-circle demo with Glide and Ripple for review. Updated packages/design/index.ts and its tests, apps/web/ui/Grove.tsx and grove.css, apps/web/app/system/Gallery.tsx, NavigationReview.tsx and navigation.css, apps/mobile/app/system.tsx and docs/DESIGN.md. See docs/evidence/grove/compare-*.png. Lint, strict type checks and 12 tests passed in the local preview copy. Chrome checked Home-only Create, avatar access, current tab, bounds and overflow at 390, 768 and 1440 px. Sample posting and account paths passed at 390 px. Native interactions remain unverified. No real posts, profile writes or account settings were connected.


### D0.1 · Ripple selected

The founder chose Ripple for Pendoya. Updated BLUEPRINT.md and DESIGN.md to supersede the central Create action. All four destinations remain labelled, Create appears only on Home, and the avatar opens Account on every tab. The comparison remains available. This decision covers navigation only. Native Liquid Glass implementation and verification remain pending.

### 2026-12-16 · D0.2 consumer preview, first group awaiting founder review

The first seven journeys are ready for review in Expo at `/consumer`. See README.md for the walkthrough. Splash, onboarding, sample registration, sign-in and recovery, optional pet setup, Home, post creation, profiles and settings share the Grove components and Ripple navigation. Profile editing and settings are separate entries under the avatar. Create is on Home only. Pets start private. Changing a public pet to private removes its links from local posts and drafts.

- Changed apps/mobile/app/{_layout,consumer}.tsx, Screen.tsx, app.json, package.json, consumer/ (screens, model, unit tests and copies of three synthetic brand photos), ui/icons/, packages/design/index.ts, package-lock.json, README.md, this log and docs/evidence/consumer/. Added Expo browser support. The preview server and checks used a temporary local copy to avoid cloud file delays. Verified the changed app sources and lockfile match the workspace.
- Lint, strict type checks, 17 unit tests, Expo dependency check, Next production build and Expo iOS, Android and web exports passed. The initial build retained unreachable sample code. After changing the development guard, repeated all Expo exports and verified the web redirect and absence of selected sample strings in all three bundles.
- Chrome checked onboarding with invalid and valid codes, password recovery, pet-free posting, pet registration, carousel ordering, camera denial, draft recovery, failed publish and retry, public tags and privacy changes, editing, deletion, following, comments, likes, reporting, blocking, profile changes and returning from Account across all four tabs. Checked sampled controls for 44 px minimum bounds and horizontal overflow at 390, 768 and 1440 px, selected button state and keyboard activation. Sampled forest, muted and ink text contrast on four light surfaces ranged from 5.02 to 14.33. Captured iPhone 16 Plus simulator welcome screen. Native gestures, Android runtime, screen readers, text scaling and native Liquid Glass remain unverified or pending.
- Development only. Accounts, verification, camera, gallery, reports and uploads are simulations. Reloading or using a scene shortcut clears the session. No backend, real media access, ranking service, durable drafts, authorization enforcement or live payments. Scan, Store and Clinics remain placeholders. Review this group before proceeding to the next D0.2 journeys. D0 is still open.

### D0.2 · Walkthrough logo refinement

Updated apps/mobile/consumer/Welcome.tsx to place the cream wordmark and apricot paw directly over both photos with a fading forest gradient. Refreshed walkthrough screenshots in docs/evidence/consumer. Chrome navigation passed at 390, 768 and 1440 px. Lint, type checks and 17 tests passed in the preview copy. The earlier iOS capture predates this change. Native rendering of the gradient remains unverified.

### D0.2 · Pet save confirmation

Updated apps/mobile/consumer/Preview.tsx. The shared notice banner has a dismiss button. Pet saved clears after four seconds. Chrome tests passed for keyboard dismissal and timeout in Account at 390 px and pointer dismissal after onboarding at 853 px. Screenshots in docs/evidence/consumer/notice*.png. Lint, type checks and all 17 tests passed in the preview copy. Native dismissal remains untested.

### D0.2 · Like feedback

Updated apps/mobile/consumer/Preview.tsx, scripts/icons.mjs and apps/mobile/ui/icons/{heartFilled.png,index.ts}. Chrome verified the filled heart, count, pressed state, unlike and consistency across feed and post details. Confirmed Edit/Delete for own posts and Report/Block for others. See docs/evidence/consumer/{liked,unliked}.png. Lint, type checks and 17 unit tests passed in the preview copy. Native rendering remains untested.

### D0.2 · Community post actions

Updated apps/mobile/consumer/{Preview.tsx,PostSheet.tsx,model.ts,model.test.ts}, packages/design/index.ts and apps/mobile/ui/icons/. The three dots open a bottom sheet. Saved posts live under Account and last for the session. Not interested hides a post from feeds and offers Undo. Unfollow appears for followed authors. Sharing is simulated with fictional recipients. Copy link writes a local preview URL or offers manual copying. Newly composed posts require the original session. No messages are sent.

Lint, typecheck and 20 tests passed in the matching preview copy. Chrome verified owner and other menus, saving and removing, hide and undo, unfollow, sharing simulation, copying, clipboard denial, post links, report, block, blocked links and saved items, edit, delete and Escape. Screenshots in docs/evidence/consumer/sheet*.png and own390.png cover 390, 768, 853 and 1440 px. Native interaction, clipboard and deep links are unverified. D0 remains open for review.

### D0.2 · First consumer group approved

Founder approved the reviewed mobile prototype through the community post options. Design decisions are recorded in docs/DESIGN.md. This is design approval only. Native verification gaps and mock limitations above remain open. Next proposed preview is Scan (SCAN-01 through SCAN-05), pending plan approval. Store, Clinics and the remaining interfaces are still ahead. No feature or service changes in this update.

### D0.2 · Scan preview awaiting founder review

Open `/consumer?preview=scan` on the Expo development server. Updated apps/mobile/consumer/Preview.tsx, added Scan.tsx, screening.ts and screening.test.ts, updated README.md and captured docs/evidence/scan/. The development preview reuses the synthetic pet photos. All photos, outcomes, access grants and clinic handoffs are simulated locally. No device permissions or live AI. Refreshing ends the session.

The emergency route bypasses photo selection and screening for both Yes and Unsure. The four examples were checked against [VCA Salinas triage priorities](https://vcahospitals.com/all-pets-salinas/-/media/2/d6085fef5fc64c91b65dfd70d787af24.ashx). Veterinary review of language and triage policy remains required before any live use.

The matching local preview copy passed lint, type checks and 25 unit tests. Expo exported iOS, Android and web. Selected fixture strings were absent from production bundles. Chrome verified both emergency responses, cancellation, denied camera, blurry and unsupported samples, consent reset on retake, timeout and retry, four sample outcomes, per-pet history, registration, sharing consent, revocation and deletion. An extra scenario run timed out at startup while the simulator was running and passed on rerun with a longer wait. Sampled button and switch bounds and keyboard entry checked across 390, 768 and 1440 px layouts. iPhone 16 Plus simulator home screen captured. Native interactions, Android runtime, full assistive technology testing, actual image analysis and server-side authorization remain unverified or outside this design preview. Store and Clinics remain pending.

### D0.2 · Scan design approved

The founder approved the Scan journey for design purposes. Clinical review and live integrations remain pending. Next proposed consumer preview is Marketplace and Checkout, awaiting plan approval. No application code changed in this review.

### D0.2 · Marketplace and Checkout awaiting founder review

Open the Expo development route `/consumer?preview=store` or use Store in Ripple. See README.md for a walkthrough. Updated apps/mobile/consumer/Preview.tsx, apps/mobile/consumer/marketplace/ (catalogue, checkout, state, model, tests, shared UI and nine original AI-generated product images), packages/design/index.ts, apps/mobile/ui/icons/, README.md and docs/evidence/store/.

The Store suggests products from the first pet’s species. Each product has a full view and a magnified crop. Prices, inventory, reviews, delivery estimates, discount and tax examples, seven-day returns and addresses are fictional. The preview simulates confirmation, shipment updates and item refunds locally. Resetting clears everything. No real payments, orders, card details, device uploads or external integrations. Inventory reservations, payment verification, tenant isolation, merchant processing and final tax and return policies remain future work.

Verified the marketplace files against the local preview copy. Lint, strict type checks, 29 unit tests and Expo web, iOS and Android exports passed. Selected mock strings were absent from production bundles. Chrome checked shopping, wishlist, stock limits, recent searches, multi-seller totals, repricing, failure and retry, pending and confirmed payment, separate parcel updates, sample reviews, returns and refunds. Checked selected controls and layouts at 390, 768 and 1440 px including keyboard quick-add. The iPhone 16 Plus simulator revealed an oversized featured image. Fixed it, captured the corrected Store home and reran Chrome checks. Native interactions, Android runtime and full accessibility review remain pending. Clinics and booking are next after approval.

### D0.2 · Simplified mobile headers

Updated apps/mobile/consumer/{Preview,Scan,Welcome,marketplace/Catalogue}.tsx and docs/DESIGN.md. Chrome checked tab navigation, Account return, orders, wishlist, cart and emergency access at 320, 390, 768 and 1440 px and sign-in at desktop width. New screenshots in docs/evidence/consumer/header*.png. Lint, type checks and 29 tests passed in the verified local copy. Revised headers have not been checked on native devices.

### D0.2 · Store header

Removed the duplicate My orders shortcut in apps/mobile/consumer/Preview.tsx. Updated docs/DESIGN.md and docs/evidence/store/store*.png. Chrome verified its absence at 390, 768 and 1440 px and exercised Account → My orders, tracking, returns and refund simulation. Lint, type checks and 29 unit tests passed in the preview copy. Native header changes remain untested.

### D0.2 · Home discovery grid for review

Open Home → Explore or `/consumer?preview=explore`. Updated apps/mobile/consumer/{Preview.tsx,Kit.tsx,model.ts}, added explore/ components, filters, tests and 12 synthetic photos. The three-column layout uses Grove, the existing post viewer and likes, a Saved shortcut, topic chips and sorting. All engagement is fictional. No video playback or live recommendations. The supplied reference guided layout only.

Lint, strict type checks and 32 unit tests passed in the matching preview copy. Chrome checked the grid at 320, 390, 768, 853 and 1440 px, keyboard access, search, filters, empty results, return position, likes, saving, carousels, following and blocking. Fixed overlapping rows found on the iPhone 16 Plus simulator, captured the corrected screen and repeated the browser checks. See docs/evidence/explore. Native taps and Android runtime remain untested.

### D0.2 · Search focus and selection

Updated apps/mobile/consumer/Kit.tsx, explore/Explore.tsx and marketplace/Catalogue.tsx. Shared search focus follows the rounded field in Explore and Store. Clearing keeps focus. Explore uses mint for active filters and forest for the selected topic. Chrome checks at 390 px passed for searching, selecting, clearing and retaining focus. Captures in docs/evidence/explore and docs/evidence/store. Lint, type checks and 32 unit tests passed in the matching preview copy. Native search focus remains unverified.

## 2026-12-17 · D0.2 colour review

Founder selected peach as primary. Proposed #FFAD8C with deep teal #104F5C, with forest and plum alternatives in [the colour study](evidence/peach/palette.html). Exact palette pending approval. Shared tokens remain unchanged. Booking and navigation are illustrative only. Chrome checks passed for all three palette selections and horizontal fit at 390 and 1080 px. Charcoal on peach measures 7.81:1.

### D0.2 · Peach + Deep Teal approved and applied

Updated packages/design tokens and contrast tests, mobile Grove controls, consumer screens, Ripple, search and Store selections, web Grove components, brand study, foundation screens and docs/DESIGN.md. The palette applies to future interfaces through the shared design system. No new feature or portal was built. See [Explore](evidence/peach/focus390.png), [Store](evidence/peach/headerStore390.png), [Scan](evidence/peach/headerScan390.png) and [web components](evidence/peach/system-1440-Components.png).

Lint, strict type checks and all 33 tests passed in the matching preview copy. Chrome passed mobile navigation checks at 320, 390, 768 and 1440 px, Explore and Store search at 390 px, and web component layout checks at 390, 768 and 1440 px. Checked keyboard focus, form and error states, Home-only post creation and the peach Ripple indicator on web. Native iOS and Android colour rendering remains unverified. Marketplace feature approval remains separate.

### D0.2 · Peach + Deep Plum preview

Replaced teal and sea mist in the shared palette, mobile and web previews with deep plum #593A62 and soft lilac #F0E6F4 for founder review. Peach remains primary. Green success feedback is retained. Updated packages/design and contrast tests, apps/mobile, apps/web and docs/DESIGN.md. [Explore](evidence/plum/focus390.png) · [Store](evidence/plum/headerStore390.png) · [Web](evidence/plum/system-1440-Components.png).

Lint, type checks and 33 unit tests passed in the matching preview copy. Chrome passed search and navigation checks, mobile layouts at 320, 390, 768 and 1440 px and web component checks at 390, 768 and 1440 px. Native iOS and Android rendering remains unverified.

### 2026-12-17 · D0.2 palette approved

The founder approved Peach + Deep Plum across all six Pendoya interfaces. This supersedes Peach + Deep Teal. The shared colours already match the approved preview. Marketplace feature review remains open.

### 2026-12-18 · D0.2 Marketplace approved, consumer Clinics awaiting review

Founder approved Marketplace and Checkout. The next consumer design preview is available at `/consumer?preview=clinics`. Added apps/mobile/consumer/clinics/{Clinics.tsx,model.ts,model.test.ts}, connected Preview.tsx and Scan.tsx, updated README.md and docs/DESIGN.md. See [list](evidence/clinics/clinics390.png), [time selection](evidence/clinics/slots.png), [review](evidence/clinics/review.png) and [confirmation](evidence/clinics/confirmed.png).

The matching local preview copy passed lint, strict type checks and 37 tests. Expo exported web, Android and iOS. Three selected mock strings were absent from the exported files. Chrome checked list widths at 320, 390 and 853 px and exercised emergency access, filters, empty results, consent, expiry, declined and pending payments, confirmation, simulated video, time changes, cancellation, refund, rating and the removal of a booked time from the same session.

Lagos clinics, fees, credentials, appointments, five-minute holds and policies are illustrative. No real provider, server authorization, persistent records, concurrent reservations or money movement. Native device behaviour, clinical review and policy approval remain open. Clinic management and vet workspaces remain separate D0 previews.

### 2026-12-18 · Clinics approved, D0.3 merchant orders awaiting founder review

Recorded founder approval of the consumer Clinics prototype. Added the development-only Next.js route `/merchant` and a preview link in apps/web/app/page.tsx. New files in apps/web/app/merchant include page.tsx, Merchant.tsx, merchant.css, model.ts and model.test.ts. Updated README.md and docs/DESIGN.md. See [desktop](evidence/merchant/orders1440.png), [tablet](evidence/merchant/orders768.png), [phone](evidence/merchant/orders390.png), [order details](evidence/merchant/details.png) and [stock](evidence/merchant/inventory.png).

The matching local copy passed lint, strict type checks, 41 tests and the production web build. Local production returned 404 for /merchant and selected sample text was absent from the rebuilt web bundles. Chrome checked 320, 390, 768, 850 and 1440 px for overflow and control sizes, plus keyboard open/Escape/focus return, filtering, fulfilment, missing tracking and delivery evidence, finance review, unpaid orders, read-only access, invalid and successful stock adjustments and reset.

All orders and inventory changes remain local examples. No backend authorization, real finance, shipping, persistence or mobile synchronization. Full screen-reader testing remains open. Next design preview after approval is the clinic management calendar.

### 2026-12-18 · D0.4 clinic calendar awaiting founder review

Approved to begin the clinic management calendar. Added the development-only /clinic route in apps/web/app/clinic with Calendar.tsx, page.tsx, calendar.css, schedule.ts and schedule.test.ts. Linked the preview from apps/web/app/page.tsx. Updated README.md and docs/DESIGN.md. See [desktop](evidence/calendar/calendar1440.png), [tablet](evidence/calendar/calendar768.png), [phone](evidence/calendar/calendar390.png), [rescheduling](evidence/calendar/mobile-edit.png), [consent](evidence/calendar/consent.png) and [history](evidence/calendar/history.png).

The matching preview copy passed lint, strict type checks, 46 tests and the production web build. Production returned 404 for /clinic and three selected fixture strings were absent from the built static and server directories. Chrome checked widths of 320, 390, 768, 900 and 1440 px, control sizes, keyboard opening and Escape focus return, vet filters, closures, consent, preserving a booking on failure, rescheduling, cancellation history, view-only mode and reset.

All schedule changes, role checks, audit history, owner notifications and refund review are simulated. No real records, concurrent booking protection, mobile synchronization or live communications. Full screen-reader review remains open. The veterinarian workspace is a separate preview.

### 2026-12-18 · Clinic calendar approved, D0.5 veterinarian workspace awaiting founder review

Recorded calendar approval. Added apps/web/app/vet/{page.tsx,Workspace.tsx,vet.css,encounter.ts,encounter.test.ts}, linked /vet from apps/web/app/page.tsx and updated README.md and docs/DESIGN.md. See [desktop](evidence/vet/vet1440.png), [tablet](evidence/vet/vet768.png), [phone](evidence/vet/vet390.png), [signing](evidence/vet/mobile-sign.png), [summary](evidence/vet/summary.png) and [availability](evidence/vet/availability.png).

The matching local preview copy passed lint, strict type checks, 51 unit tests and a production web build. Local production returned 404 for /vet and three sample strings were absent from static and server bundles. Chrome checked five widths (320, 390, 768, 960 and 1440 px), control sizes, keyboard focus return, report withdrawal, separate patient drafts, simulated video, signing, summary privacy, release, completion, correction, no-show and availability conflicts.

This is a single-day prototype with a fixed synthetic vet. Changes stay in memory. Real authentication, consent enforcement, durable signatures, calls, notifications, synchronization, clinical validation and full screen-reader testing remain outstanding. Next proposed design preview is the super admin approval queue.

### D0.3 · Merchant filter spacing and navigation

Updated apps/web/app/merchant/Merchant.tsx and merchant.css. Order and stock filters reserve space around the dropdown arrow. Inventory Back restores the Orders search and status. Detail breadcrumbs return to the filtered list or parent order. [Inventory at 919 px](evidence/merchant/inventory919.png) · [Phone](evidence/merchant/inventory390.png) · [Details](evidence/merchant/drawer.png).

Lint, type checks and 51 tests passed in the matching local preview copy. Chrome verified navigation, dropdown spacing and filter restoration at 320, 390, 768, 919 and 1440 px. Merchant fulfilment and inventory browser regression checks passed.

### 2026-12-18 · D0.6 Super Admin verification awaiting review

Founder approved proceeding to D0.6. Added apps/web/app/admin/{page.tsx,Dashboard.tsx,admin.css,verification.ts,verification.test.ts}, a development link in apps/web/app/page.tsx, README.md instructions and docs/DESIGN.md decisions. [Desktop](evidence/admin/admin1440.png) · [Tablet](evidence/admin/admin768.png) · [Phone](evidence/admin/admin390.png) · [Review](evidence/admin/application.png) · [Confirmation](evidence/admin/confirm.png) · [Audit](evidence/admin/audit.png).

Lint, strict type checks, 55 unit tests and the web production build passed in the matching local copy. Local production returned 404 for /admin. Three selected mock strings were absent from built static and server directories. Chrome checked layout and controls at 320, 390, 768, 919 and 1440 px. Exercised search, empty results, Back with filter retention, keyboard focus, evidence and reason validation, approval, changes, rejection, suspension, role restrictions, audit entries and reset.

Fictional entries, simulated permissions and in-memory decisions only. No live identity checks, account changes, durable audit, messages or clinical access. Full screen-reader testing, backend enforcement, MFA and other admin modules remain outstanding. The next proposed D0 preview is the public website homepage.

### 2026-12-18 · D0.6 approved, D0.7 public homepage awaiting founder review

The founder approved the Super Admin preview. The sixth interface is available at /website in development. Added apps/web/app/website/{page.tsx,Website.tsx,website.css,interest.ts,interest.test.ts}, a development link in apps/web/app/page.tsx and updates to README.md and docs/DESIGN.md. [Desktop](evidence/website/home1440.png) · [Tablet](evidence/website/home768.png) · [Phone](evidence/website/home390.png) · [Features](evidence/website/features.png) · [Waitlist](evidence/website/form.png).

Lint, strict type checks, 58 unit tests and web production build passed in the matching temporary copy. Local production returned 404 for /website and two selected demo strings were absent from the generated web bundles. Chrome checked 320, 390, 768, 919 and 1440 px for overflow and control sizing, keyboard focus, responsive navigation, feature switching, partner choice, FAQ expansion and form consent, validation and simulated success. No live submissions or deployment. Full screen-reader testing and final D0 approval remain outstanding. M1 has not started.

### Cloud development preference

The founder chose hosted Supabase for development to conserve Mac memory. The Git remote is oredipe/Duke on GitHub. Vercel should target apps/web with access to shared workspace packages. All D0 routes remain development-only. This change does not authorize production deployment, paid services or live data. Cloud project links and backend setup remain pending.
