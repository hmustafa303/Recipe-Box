# Recipe Box: project review and setup

## What this project is

Recipe Box is an Expo / React Native client application with file-based navigation. The same source can target Android, iOS, and the web. Data access is implemented in the client with the Firebase JavaScript SDK and Cloud Firestore.

**Backend answer:** it is not frontend-only. It has a cloud backend connection through Firebase Firestore, but there is no custom backend server or API in this repository. There is also no authentication implementation. Firestore rules therefore determine whether the current client can read and modify the `recipes` collection.

## Main code paths

| Path | Responsibility |
| --- | --- |
| `app/index.jsx` | Subscribes to `recipes` using `onSnapshot`, filters names/ingredients locally, and handles favorite and delete actions |
| `app/screens/RecipeFormScreen.jsx` | Adds and edits Firestore documents; validates recipe name and ingredients |
| `app/screens/RecipeDetailsScreen.jsx` | Loads one document and links to the edit form |
| `config/firebase.js` | Reads Expo public Firebase configuration, initializes the app once, and exports Firestore |
| `components/` | Shared header and recipe row UI |
| `components/AppButton.jsx` | Accessible button variants and loading feedback |
| `components/AppTextField.jsx` | Consistent labeled text input and validation errors |
| `components/ScreenContainer.jsx` | Safe-area page frame with responsive width and gutters |
| `components/ScreenState.jsx` | Reusable loading, empty, and error/retry states |
| `styles/colors.js` | Shared colors, spacing, radii, and type scale |
| `app/_layout.tsx` | Expo Router stack configuration |
| `app.json`, `eas.json` | Expo app identity, platform settings, and EAS build profiles |
| `.env.example` | Template for required Firebase client configuration |
| `package.json` | Expo commands and runtime/dev dependencies |

## Data and behavior

Collection: `recipes`. A recipe document has `recipe_name` (string), `description` (string), `ingredients` (string array), `favorite` (boolean), `category` (string), `cuisine` (string), `difficulty_level` (string), `preparation_time` (number), `cooking_time` (number), `servings` (number), and `created_at` / `updated_at` (Firestore timestamps written with `serverTimestamp()`).

The home screen listens to the entire collection and filters currently received records on the client by recipe name, description, category, and ingredients. It does not paginate, and the search does not query Firestore. The visible recipe count is the total loaded collection size, rather than the filtered result count. Deletion asks for confirmation on web and native platforms.

## Responsive UI system

The shared screen container centers content and changes its side gutters by viewport width. The home collection uses one column below 700 px, two columns from 700 px, and three columns from 1100 px. Search and add controls stack on narrow screens. The form uses a single column below 720 px and paired fields above it; recipe details switch to side-by-side cards on wider screens. Colors, spacing, corner radii, and type sizes come from `styles/colors.js`.

## Local setup

1. Install Node.js and npm. This project uses Expo SDK 54; use a supported Node release (Node 20.19+ recommended).
2. Copy `.env.example` to `.env.local` and fill the `EXPO_PUBLIC_FIREBASE_*` values from your Firebase web app settings. `.env.local` is excluded from Git.
3. Run `npm install` from the repository root.
4. In Firebase Console, ensure the configured Firebase project has Firestore enabled. Set Firestore rules for the intended access before using real data. There is no login screen or user-scoped ownership in this code.
5. Run `npm start` and choose a target from Expo CLI, or run `npm run web` for the web target.

The Firebase web app settings are supplied through Expo public environment variables and read in `config/firebase.js`. Expo public values are bundled into the client, so they must not be treated as secrets. Firebase web API keys identify the client project and do not replace Firestore security rules. A deployed app needs appropriate rules, and user-specific access would require an authentication flow plus rules that check identity. EAS builds need the same variables configured in the EAS environment when `.env.local` is not available to the build.

## Verification commands

```bash
npm run lint
npm run typecheck
npx expo export --platform web
```

Lint and export rely on Expo CLI. A successful web export proves bundling only; it does not prove that Firestore rules, network access, or add/edit/delete behavior work against the live project. This repository currently has no automated test script or test files. Manual CRUD testing requires a reachable Firestore project with suitable rules.

Latest local verification: lint passed with no warnings, `npm run typecheck` passed, and web export completed with the home, form, and detail routes. The Expo web development server started in offline mode and returned HTTP 200 at `http://localhost:8084`. No documents were created, edited, or deleted during this check, so live Firestore CRUD and its security rules remain unverified.

## Findings addressed during review

- Replaced generic Expo starter README content with project-specific setup and architecture notes.
- Fixed the recipe detail screen to use Expo Router's local search params hook and link to the actual edit screen with edit mode.
- Made list ordering support Firestore timestamps and older ISO date strings, and made search tolerate incomplete documents.
- Added user-facing failure messages for home-screen Firestore reads, deletes, and favorite updates.
- Enforced the ingredients requirement shown by the form label.
- Added the favorite switch to the form in the requested field order, search across description/category, and delete confirmation.
- Changed `created_at` and `updated_at` to server-generated Firestore timestamps.
- Added cuisine, difficulty, and favorite values to recipe details.
- Switched Material Icons imports to Expo's supported `@expo/vector-icons` package.
- Moved Firebase client settings to Expo environment variables, added a tracked `.env.example`, and kept this workspace's `.env.local` ignored by Git.
- Added explicit Expo Router stack entries, set the display name to Recipe Box, added a `typecheck` npm script, and excluded generated build folders from TypeScript's source scan.
- Added a shared visual token set, reusable button/text-field/page/state components, and responsive home, form, and detail layouts.
- Added a recipe grid that changes from one to three columns by available width, plus distinct loading, empty, no-match, and retryable error states.

## Remaining gaps

- Add authentication and per-user data ownership if recipes should be private or shared by account.
- Add a Firestore rules file and a documented deployment path; rules are not part of this repository.
- Add automated tests for form validation and recipe CRUD behavior.
- Consider ingredient chips or one ingredient per line instead of comma-separated input.
- Review the design on actual Android/iOS devices and at representative tablet/web widths; local web bundling does not replace visual device QA.
- Shared UI/config/style files were moved outside `app/` because Expo Router treats files under that directory as route candidates.
- There is an unusually named `assets/images/.png` file; verify whether it is intentional or remove it after confirming it is not needed.
