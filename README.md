# Recipe Box

Recipe Box is a responsive recipe manager built with React Native, Expo Router, and Firebase. It supports Android, iOS, and web. The project has no custom Node/Express API: the client uses Firebase Authentication and Cloud Firestore directly.

## Features

- Responsive welcome page with app introduction, sign-in, account creation, and guest entry.
- Firebase email/password sign-up, sign-in, password reset request, and sign-out.
- Anonymous guest sessions; linking a guest to email/password keeps its Firebase UID and recipe ownership.
- Profile screen with account identity, sign-in method, email status, password reset, guest upgrade path, and confirmed sign-out.
- Recipe create, read, update, delete, favourite toggle, live updates, search, category filters, and sorting.
- Recipe fields: name, description, ingredients, favourite, category, cuisine, difficulty, preparation time, cooking time, and servings.
- Owner-scoped recipe queries and Firestore rules. Every record has the authenticated user's ownerId.
- Shared blush, berry, sage, and warm-neutral design tokens; mobile, tablet, and desktop layouts.

Google sign-in is implemented on web with Firebase popup authentication; the project owner confirmed a successful sign-in. Android/iOS Google sign-in is not implemented yet; it needs native OAuth configuration and a development build. See the Firebase setup guide.

## Technology

| Area | Technology |
| --- | --- |
| Mobile and web UI | React Native 0.81, React Native Web |
| App shell and routes | Expo SDK 54, Expo Router 6 |
| Authentication | Firebase Authentication JS SDK (email/password, anonymous, web Google popup) |
| Data | Cloud Firestore |
| Native auth persistence | AsyncStorage through Firebase Auth |
| Build profiles | EAS configuration in eas.json |

## Run locally

Requirements: Node.js 20.19 or newer, npm, and this repository's dependencies. For native device runs, use Expo Go for the current app or a development build when native-only modules are added.

~~~bash
npm install
npm run web
~~~

Open http://localhost:8081. For the Expo developer menu and native targets:

~~~bash
npm start
npm run android
npm run ios
~~~

Create .env.local from .env.example and fill in the Firebase Web App configuration from Firebase Console > Project settings > Your apps. EXPO_PUBLIC values are bundled into client code and are not secret credentials. Do not put service-account keys or OAuth client secrets in these variables.

For Firebase, database, and rules setup, follow [Firebase setup](docs/FIREBASE_SETUP.md). For commands and verified results, see [Testing](docs/TESTING.md).

## Routes and source map

| Route or file | Purpose |
| --- | --- |
| / and /welcome | Public landing page and guest entry |
| /auth | Sign-in, account creation, password reset |
| /dashboard | Owner-scoped live recipe collection |
| /profile | Account details, password reset, guest upgrade, sign-out |
| /screens/RecipeFormScreen | Add and edit recipes |
| /screens/RecipeDetailsScreen | Recipe detail view |
| components/AuthProvider.jsx | Firebase auth state, guest sign-in, guest upgrade, web Google popup |
| config/firebase.js | Firebase app and Firestore initialization |
| config/auth.js | Web Auth initialization |
| config/auth.native.js | Native Auth persistence |
| components/ScreenContainer.jsx | Shared responsive page sizing and gutters |
| styles/colors.js | Palette, spacing, radii, and type tokens |
| firestore.rules | Owner-only Firestore access and recipe validation |

More detail is in [Architecture](docs/ARCHITECTURE.md). Phase status is in [PHASES.md](docs/PHASES.md).

## Data and security

Recipes are stored in the Firestore recipes collection. Every new record stores the current Firebase UID in ownerId. Dashboard queries filter by that UID, and rules deny other users' reads, updates, and deletes. Recipe schema and migration guidance are in [Firebase setup](docs/FIREBASE_SETUP.md).

Guest data belongs to an anonymous Firebase user. Upgrade it before signing out, clearing app data, or reinstalling; otherwise that identity may not be recoverable. Linking an email that already belongs to another Firebase user does not merge recipes automatically.

## Verification

~~~bash
npm run lint
npm run typecheck
npx expo export --platform web
npx expo export --platform android
~~~

These checks pass in the current workspace. Live Firebase smoke checks also passed for temporary email/password and anonymous accounts, guest upgrade with UID preservation, recipe CRUD, and non-owner denial. Test records and temporary accounts were deleted. Mobile browser widths 340, 360, 390, 700, and 1280 CSS pixels were checked for horizontal overflow.

There is no automated test suite yet. The owner confirmed web Google sign-in works; physical Android/iOS review and password-reset email delivery remain unverified. The requested personal Firebase account has not been independently verified. No production APK is included. See [TESTING.md](docs/TESTING.md) for exact scope and caveats.

## Current project status

Core recipe, auth, profile, responsive UI, and Firebase ownership work is implemented. Firebase Hosting is configured to publish the static web export from dist; no live Hosting deploy has been run from this workspace. The Firebase project is recipe-box-6d72f. The project owner reports the Standard (default) Firestore database is in nam5; the region was not read independently from this workspace. The latest code has not been synced to the [Figma file](https://www.figma.com/design/pHp3popAIBt9xt8O597Ebo), and no GitHub push was made.
