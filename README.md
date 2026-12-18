# Pendoya

Milestone 0 provides a local Next.js site and an Expo Router app for iOS and Android. Each has a welcome screen and a development-only sample pet. No accounts, database, payments, AI or external credentials are needed.

## First run on this Mac

Use Node 26 LTS. If your shell still selects Node 19, put Homebrew first in each terminal.

```sh
cd /Users/olanrewajuoredipe/Documents/Duke
export PATH="/opt/homebrew/bin:$PATH"
node --version
npm --version
npm ci
```

Run the install once at the repository root. It replaces generated dependencies using the lockfile. On other computers select Node 26 before installation.

## Preview

Run `npm run dev:web` and open http://127.0.0.1:3000. In another terminal in the same folder run `npm run dev:mobile`. Expo uses localhost on port 8081 by default. Press **i** for the iOS simulator or **a** for the Android emulator with a compatible Expo client. Follow the terminal if a port is occupied. Stop each server with Control-C.

On either welcome screen choose **View sample pet**. Check for Milo, a dog labelled as sample data. Select **Back to home**. These routes exercise navigation only. All content is synthetic.

## Local checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

The build exports Android and iOS JavaScript and assets and builds the Next.js site. It does not produce signed native applications. GitHub Actions is configured for future pushes and pull requests.

While the web development server runs on port 3000, run `node scripts/check-web.mjs` to verify links and sample content. After building, run `npm exec -w @duke/web -- next start -H 127.0.0.1 -p 3100` and in another terminal run `node scripts/check-web.mjs --production` to verify the sample route returns 404. These checks use HTTP and do not exercise a browser or device.

## Workspace

- `apps/web` holds the Next.js site.
- `apps/mobile` holds the native app.
- `packages/config` holds shared strict TypeScript settings.
- `packages/domain` holds the sample data function and tests.
- `docs` holds the blueprint, design gate, build guide and status.

Keep secrets out of the repository and both clients. The root .env.example reserves names for future server-only credentials. Leave these empty. Development visibility checks do not grant access to private records. Server authorization and database isolation are scheduled for M1.

## Grove component gallery

After the first-run setup, run `npm run dev:web` and visit `/system` on the local address printed by Next. To use port 3001, run `PORT=3001 npm run dev:web`. For the Expo gallery run `npm run dev:mobile` in another terminal and choose **Explore Grove components** from the welcome screen. Use fictional data. Refreshing clears all changes.

The shared library is in `packages/design`. Web components are in `apps/web/ui` and native components in `apps/mobile/ui`. After changing the icon paths, run `npm run icons` to refresh the native PNG files and static references. The root build also runs this step. Test development routes with `PORT=3001 node scripts/check-web.mjs` when using port 3001. The production check expects the gallery, brand studio and sample routes to return 404.

## Pendoya mobile journeys · D0.2

After installing from the current lockfile with `npm ci`, run `npm run dev:mobile` from the project root. Open `/consumer` at the Expo address (usually http://127.0.0.1:8081/consumer) or select **Try Pendoya mobile** from the development home screen in Expo Go. Use fictional details only. Refreshing or selecting a desktop shortcut clears your session.

- Choose **Get started** and try the sample code **123456**. Skip pet registration to try posting with text alone.
- Choose **Home feed** on desktop or **Try feed** on mobile for an existing owner. Open the avatar, edit Milo, enable the public profile and save. Close Account and tap **+** on Home to select photos and tag Milo.
- Try saving a draft, changing photo order and simulating a failed publish on the review screen. Switch Milo back to private to remove his public tags.

The account, camera, gallery, posting and moderation flows are local simulations. The other three destinations show placeholders.

### Pet scan preview

Open `/consumer?preview=scan` on the Expo development server, select **Pet scan** from the desktop shortcuts or choose **Scan** in the mobile dock. All images and results are fictional fixtures. Do not use the preview for clinical decisions.

1. Select Milo and a body area. Try **I’m not sure** to see the emergency route. Close it to restart.
2. In a new fictional scenario choose **None of these**. Try a blurry or unsupported sample, then retake it.
3. On Review, select **Preview scenarios** to change the sample result or trigger a timeout. Enable processing consent and start screening.
4. View the report in **Scan history**, preview sharing with a fictional vet and revoke access. Reports disappear when the session resets.

No camera, uploads, AI service, real vet sharing, clinic search or booking are connected.

### Marketplace and Checkout preview

Open `/consumer?preview=store` on the Expo development server or tap **Store**. Use the sample data only. No payment provider or merchant is connected.

1. Quick-add the Citrus tug rope and select the 700 ml Sage ceramic bowl. Open the cart to see two sellers and a ₦20,000 total with delivery to the first sample address.
2. Choose a Lagos delivery address. On Checkout, try **Simulate price change** to return to the cart for review. This adds ₦500 per unit to sample prices for the rest of this session.
3. Continue to payment. Try failure, retry and confirmation. The preview will never ask for card information.
4. Track each parcel separately. Simulate the first seller's updates through delivery, write a sample review and request a return. Preview approval and refund. Check **Account → My orders**.
5. Restart the preview to clear local state. The delivery fees, product reviews, stock and seven-day return window are fictional examples for design review.

### Clinics and booking preview

Open `/consumer?preview=clinics` on the Expo development server or tap **Clinics**. Use fictional details only. Reload to reset the session.

1. Search for Lekki, choose Video and open Clover Animal Care. Choose the vet, a time and a pet. Enter a sample reason.
2. Review the fee and the example cancellation terms. Try **Simulate expired hold**, then **Change time**. Consent is required again before simulated payment.
3. Try Declined, Pending and Success. A pending visit needs **Simulate payment confirmation** before joining the mock waiting room. No calls, charges, refunds or reservations are real.
4. Reschedule or cancel from **My appointments**. Open the completed sample appointment to see the released summary and rate the visit. Appointments are also available in Account.
5. Emergency help opens the existing urgent guidance. The Scan handoff does not transfer a report.

### D0.3 merchant preview

Run `npm run dev:web` and open `/merchant` on the local Next.js port. Select **View** on #PP-1048. Accept the order and open it again to pack, ship and record delivery. Use sample references only. Filter by status, try a cancellation request or open stock alerts to record a count and reason. Switch the preview role to **View only** to inspect restricted controls. Reload or choose **Reset preview** to restore the fictional session. No real orders, finance requests or stock changes are sent.

### D0.4 clinic calendar preview

Run `npm run dev:web` and open `/clinic` on the local Next.js port. Friday 18 December 2026 is the start of the fictional week. Open Milo’s 09:00 visit, choose Reschedule, then try another veterinarian and a free time. Use a fictional reason and test the consent requirement. Open the moved appointment to see its change history. Cancelling keeps a record in the cancelled list. Try View only or Reset preview. The schedule is local to this tab and resets on reload. No real appointments, notifications or refunds are created.

### D0.5 veterinarian workspace

Run `npm run dev:web` and open `/vet` on the local Next.js port. Use only fictional details. Start Milo’s appointment, draft a private note and switch to Nala to try a simulated video visit. Return to Milo to sign the note, review the separate owner summary and release it. Complete the visit with an outcome and append a correction. Try consent withdrawal and the no-show reason on a fresh visit. Under Availability, compare a booked slot with an open one. Reset preview or reload to discard this tab’s changes.

### D0.6 super admin verification preview

Run `npm run dev:web` and open `/admin` on the local Next.js port. Use fictional reasons only. Open Willow Veterinary Centre, check its masked evidence, record a reason and review the decision before confirming. Check the Audit log. Try Paws & Whiskers for a mismatch, or Clover Animal Care to see how a suspension requires an impact plan. Compare the Reviewer and View only simulations. Reset preview or reload to clear all decisions. No live verification, account changes or communications occur.

### D0.7 public homepage preview

Run `npm run dev:web` and open `/website` on the local Next.js port. Explore the four features, switch between pet stores and clinics in For partners, and try the FAQ and navigation. The waitlist and partner demos accept only sample example.com addresses with consent. They do not register anyone. The homepage is development-only pending design review.
