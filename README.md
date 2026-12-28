# Recipe Box

Recipe Box is a cross-platform recipe manager built with React Native and Expo. It supports Android, iOS, and web through Expo Router. Recipe data is stored in **Firebase Firestore**, so this is a frontend application connected to a managed cloud backend; this repository does not contain a separate Node/Express API or a self-hosted backend server.

## Features

- Create and edit recipes with name, description, ingredients, category, cuisine, difficulty, preparation time, cooking time, and servings.
- View recipe details and delete recipes after confirmation.
- Mark and unmark favorites.
- Search recipe names, descriptions, categories, and ingredients while Firestore updates the list in real time.
- Validate required recipe name and at least one ingredient.
- Responsive recipe list: one column on mobile, two columns on tablet, and three columns on wide screens.

## Requirements

- Node.js compatible with Expo SDK 54 (Node 20.19+ is recommended).
- npm.
- A configured Firebase project with Cloud Firestore enabled and rules that allow the intended access.
- For device development: Expo Go or a development build. Android Studio/Xcode are only needed for their respective native simulators/builds.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Fill the `EXPO_PUBLIC_FIREBASE_*` entries from Firebase Console > Project settings > General > Your apps > Firebase SDK setup.
3. Install dependencies and start Expo:

```bash
npm install
npm start
```

Then use the Expo CLI prompts to open Android, iOS, or Expo Go. To launch the web target directly:

```bash
npm run web
```

## Firebase backend

The Firebase web app configuration is read by [`config/firebase.js`](config/firebase.js) from `EXPO_PUBLIC_FIREBASE_*` environment variables. `.env.local` is ignored by Git; `.env.example` documents the required names. Expo public variables are included in client builds, so they are configuration, not secrets. Firestore security rules must enforce access. The client connects directly to the Firestore `recipes` collection; Firestore is the backend service (BaaS), and this repository has no custom API server, authentication flow, or server-side authorization layer. Configure Firestore security rules before using real data.

Recipe documents use these fields:

| Field | Type | Notes |
| --- | --- | --- |
| `recipe_name` | string | Required |
| `description` | string | Optional |
| `ingredients` | string array | At least one required by the form; comma-separated input |
| `favorite` | boolean | Defaults to false; can be toggled in the form or list |
| `category`, `cuisine`, `difficulty_level` | string | Optional |
| `preparation_time`, `cooking_time`, `servings` | number | Minutes and serving count; defaults are applied by the form |
| `created_at`, `updated_at` | Firestore timestamps | Set on the server when a recipe is created/updated |

## Project layout

```text
app/
  index.jsx                         Recipe list, live search, favorite, delete
  _layout.tsx                       Expo Router stack
  screens/RecipeFormScreen.jsx      Create/edit recipe form
  screens/RecipeDetailsScreen.jsx   Recipe detail view
components/                         Header and recipe list item
  AppButton.jsx                     Shared accessible button variants
  AppTextField.jsx                  Shared labeled input and error treatment
  ScreenContainer.jsx               Responsive centered page frame
  ScreenState.jsx                   Loading, empty, and error states
config/firebase.js                  Firebase app and Firestore initialization
styles/colors.js                    Shared colors, spacing, radii, and type scale
assets/images/                      Expo app icons and splash assets
docs/PROJECT.md                     Architecture, setup, and known limitations
```

## Checks

```bash
npm run lint
npm run typecheck
npx expo export --platform web
```

These commands check linting, TypeScript project configuration, and whether the web bundle can be produced. They do not replace manual CRUD checks against a configured Firestore project.

The web dev server was also launched locally and returned HTTP 200. Firestore CRUD was not exercised against live cloud data.

## Current limitations

- There is no sign-in or per-user recipe ownership; access depends on Firestore rules.
- Ingredients are entered as comma-separated text, so ingredient names containing commas are not represented cleanly.
- Automated test scripts and a test suite are not currently included.
- Android/iOS production builds need the relevant local tooling or an EAS build configuration/account.

For an implementation review and setup notes, see [`docs/PROJECT.md`](docs/PROJECT.md). The original course assignment is in [`ASSIGNMENT.md`](ASSIGNMENT.md).
