# Recipe Management Mobile Application — Assignment #2

Submitted by:

- Shiza Khalid (221654)
- Fatima Hania (221695)

Subject: Mobile App & Development  
Program: BSCS, 7th Semester (A-Morning)  
Submitted to: Dr. Bushra Zafar  
Government College University Faisalabad

## 1. Introduction

Recipe Box is a recipe management application built with React Native and Expo for Android, iOS, and web. The client reads and writes recipes directly to Firebase Cloud Firestore. Firestore is the managed backend service; this repository does not include a separate API server. The app does not currently implement sign-in or user-specific recipe ownership.

Recipe documents contain `recipe_name`, `description`, `ingredients`, `favorite`, `category`, `cuisine`, `difficulty_level`, `preparation_time`, `cooking_time`, `servings`, `created_at`, and `updated_at`. The last two fields use server-generated Firestore timestamps.

## 2. Main Features

- **Recipe management:** Add, view, edit, and delete recipes, with a confirmation before deletion.
- **Live updates:** The list subscribes to the `recipes` collection with Firestore `onSnapshot`.
- **Search:** Filters loaded recipe names, descriptions, categories, and ingredients as the user types.
- **Favorites:** Change favorite state from the list or the recipe form; the value is saved to Firestore.
- **Form validation:** Requires a recipe name and at least one ingredient; time and serving inputs accept digits.
- **Cross-platform UI:** Uses Expo Router, React Native, and Expo vector icons.

## 3. Database and Backend

The database is Firebase Cloud Firestore, a cloud backend service (BaaS). The app uses the `recipes` collection and Firebase SDK operations `addDoc`, `getDoc`, `updateDoc`, `deleteDoc`, `onSnapshot`, and `serverTimestamp`.

Firebase initialization: [`config/firebase.js`](config/firebase.js), configured from local Expo public environment variables documented in [`.env.example`](.env.example).

Firestore security rules are managed in Firebase Console and are not included in this repository. There is no authentication flow, so rules must be reviewed carefully before exposing the project to real users or data.

## 4. Distinctive Feature

The list combines a Firestore real-time subscription with local search filtering. New or changed documents appear through the listener, while search filters loaded names, descriptions, categories, and ingredients without a Firestore query for each keystroke.

## 5. Screens and Code Locations

- Home, list, search, favorite, and delete: [`app/index.jsx`](app/index.jsx)
- Add/edit form: [`app/screens/RecipeFormScreen.jsx`](app/screens/RecipeFormScreen.jsx)
- Recipe details: [`app/screens/RecipeDetailsScreen.jsx`](app/screens/RecipeDetailsScreen.jsx)
- Shared UI: [`components/`](components/)
- Firebase setup: [`config/firebase.js`](config/firebase.js)

## 6. Run and Build

```bash
npm install
npm start
```

Use Expo CLI to open a device or simulator. Run the web target with `npm run web`. An Android APK is not included in this repository, so a previously generated APK could not be verified from the project files. EAS build profiles are present in [`eas.json`](eas.json); a build requires the appropriate Expo account/project configuration.

## 7. Verification and Known Gaps

The project passes `npm run lint`, `npx tsc --noEmit`, and `npx expo export --platform web`. These checks validate code quality and web bundling; live Firestore CRUD still depends on network access and the Firebase project's rules.

There are no automated application tests in the repository. Authentication, per-user data isolation, and a checked-in Firestore rules file remain future work. More project details are in [`docs/PROJECT.md`](docs/PROJECT.md).
