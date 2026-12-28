# Testing and verification

## Automated local checks

Run from the repository root:

~~~bash
npm run lint
npm run typecheck
npx expo export --platform web
npx expo export --platform android
~~~

These commands pass in the current workspace. They check lint, TypeScript configuration and platform bundling; they do not replace device interaction tests.

## Local server

The web app was started with Expo offline mode because normal CLI startup attempted a network fetch in the restricted workspace:

~~~bash
npm run web -- --offline --port 8081
~~~

It returned HTTP 200 at http://localhost:8081. The development server is not a production host.

## Responsive checks

The landing page was screenshot-checked with an emulated 360x800 CSS viewport. Auth/signup screens were screenshot-checked at 360x800 and 340x720. A guest dashboard was inspected at 360x800. Document horizontal overflow was checked on the landing, auth, and dashboard routes at 340, 360, 390, 700, and 1280 CSS pixels; all measured scrollWidth == clientWidth.

The recipe form/details routes redirect to auth without a signed-in user, so their signed-in visual state was not independently screenshot-checked. The shared page container applies to those screens, and their web/Android bundles export successfully.

## Live Firebase checks

Against recipe-box-6d72f:

- Anonymous sign-in succeeded.
- Temporary Email/Password sign-up and sign-in succeeded.
- Anonymous guest upgrade to Email/Password preserved the same UID.
- An owner created, read, updated, and deleted a temporary recipe.
- A second authenticated user was denied read, update, and delete on the owner's test recipe.
- Every temporary recipe and Firebase test account created by the smoke checks was deleted.

Password-reset email delivery was not tested because that action sends an external email. The requested personal Firebase account was not created or verified.

## Manual test checklist

- [ ] Create an account and sign in with the project owner's intended account.
- [ ] Reset a password and confirm delivery to a mailbox the owner controls.
- [ ] Enter guest mode, add recipes, upgrade the guest account, and verify those recipes remain visible.
- [ ] Add/edit/view/favourite/delete recipes in the app UI on an authenticated session.
- [ ] Confirm a second account cannot access another owner's records.
- [ ] Check narrow Android, tablet, and iOS physical devices.
- [x] Web Google sign-in confirmed working by the project owner.
- [ ] Check profile, password reset, and sign-out from an authenticated physical-device session.
- [ ] Configure and test native Google sign-in if Android/iOS social login is required.

There is no checked-in automated test suite yet. Manual and live smoke test details above are current for the working tree as of 2026-12-29. `npm audit` could not reach the npm registry from this workspace, so dependency advisories were not refreshed; the prior install reported 43 findings.
