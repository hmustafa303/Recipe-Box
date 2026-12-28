# Phase status

## Phase 1 — Foundation and analysis: complete

- React Native / Expo Router application structure documented.
- Firebase is the backend; there is no custom API server.
- Local environment setup and commands documented.

## Phase 2 — Recipe workflows and data: implemented and smoke-tested

- Add, view, edit, delete, search, favourites, category filtering, and sorting are implemented.
- Firestore onSnapshot keeps the signed-in user's list current.
- Recipe form validates recipe name, ingredients, and numeric values.
- Live owner CRUD passed; another signed-in user was denied read/update/delete.

## Phase 3 — UI and responsive layouts: implemented; device review pending

- Welcome, auth, dashboard, form, and detail screens use the shared blush/berry/sage palette.
- The mobile feature intro/card overlap and shared horizontal sizing issues were fixed.
- Browser overflow checks passed at 340, 360, 390, 700, and 1280 CSS pixels. Mobile screenshots were reviewed for welcome, auth/signup, and guest dashboard.
- Figma has not been synced to the latest code. Physical Android/iOS review remains pending.

## Phase 4 — Auth and onboarding: implemented and smoke-tested

- Email/password sign-up/sign-in, password-reset request, and anonymous guest mode are implemented.
- Guest upgrade preserves the Firebase UID; this passed a live temporary-account test.
- The requested personal Firebase account has not been created or verified.
- Web Google popup sign-in is implemented in the auth screen and auth provider; the owner confirms it works. Android/iOS Google sign-in is not implemented and needs OAuth IDs, platform files, and a development build.
- A profile screen shows account/provider status, supports password-reset requests, links guest users to account creation, and confirms sign-out.

## Firebase project status

- Project: recipe-box-6d72f.
- Owner reports a Standard (default) Firestore database in nam5; this region was not independently queried from the workspace.
- Auth, owner CRUD, and cross-user deny behavior passed live REST checks. Temporary records and test accounts were cleaned up.
- CLI deployment files target the project. Firebase CLI is not installed in the current workspace.

## Remaining work

1. Deploy the web build to Firebase Hosting. Hosting config and the npm deploy script are ready, but Firebase CLI is not installed/authenticated in this workspace.
2. Check profile, sign-out, and recipe workflows on physical Android/iOS devices; no emulator/device is available here.
3. Verify password-reset delivery and the project owner's personal account from a device/browser session the owner controls.
4. Add native Google sign-in only if it is required; native OAuth IDs and platform setup are not present.
5. Sync the latest code/design to the existing Figma file when the Figma tool limit is available.
6. Refresh dependency advisory results when npm registry access is available. The current `npm audit` request failed to reach the registry; a previous install reported 43 findings.
7. Decide and implement production privacy, email verification, and account deletion requirements before public app-store release.
8. Build and review a production Android/iOS package. Expo exports are bundles, not installable APK/AAB files.

No public Hosting deployment, GitHub push, or production APK has been made.
