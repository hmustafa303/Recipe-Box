# Recipe Management Mobile Application — Assignment #2

Submitted by:

- Shiza Khalid (221654)
- Fatima Hania (221695)

Subject: Mobile App & Development  
Program: BSCS, 7th Semester (A-Morning)  
Submitted to: Dr. Bushra Zafar  
Government College University Faisalabad

## 1. Introduction

Recipe Box is a recipe management application built with React Native and Expo for Android, iOS, and web. The client reads and writes recipes directly to Firebase Cloud Firestore and uses Firebase Authentication email/password accounts. Firebase is the managed backend service; this repository does not include a separate API server. New recipes belong to their signed-in user through an `ownerId` field.

Recipe documents contain `ownerId`, `recipe_name`, `description`, `ingredients`, `favorite`, `category`, `cuisine`, `difficulty_level`, `preparation_time`, `cooking_time`, `servings`, `created_at`, and `updated_at`. The last two fields use server-generated Firestore timestamps.

## 2. Main Features

- **Recipe management:** Add, view, edit, and delete recipes, with a confirmation before deletion.
- **Accounts:** Create an account, sign in with email/password or Google on web, request a password reset, view profile details, and sign out using Firebase Authentication.
- **Guest mode:** Explore with Firebase Anonymous Auth and upgrade to email/password without changing that guest's recipe UID.
- **Landing page:** Learn the workflow and app features before signing in or entering as a guest.
- **Private recipes:** Listeners filter by the signed-in user; Firestore rules restrict each document to its owner.
- **Introduction and dashboard:** Animated welcome slides lead into a mobile-first dashboard with recipe summaries.
- **Live updates:** The list subscribes to the `recipes` collection with Firestore `onSnapshot`.
- **Search:** Filters loaded recipe names, descriptions, categories, and ingredients as the user types.
- **Browse controls:** Filter by category or favorites; sort recent, alphabetically, or by total time.
- **Ingredient editor:** Add and remove individual ingredient rows in the form.
- **Favorites:** Change favorite state from the list or the recipe form; the value is saved to Firestore.
- **Form validation:** Requires a recipe name and at least one ingredient; time and serving inputs accept digits.
- **Cross-platform UI:** Uses Expo Router, React Native, and Expo vector icons.
- **Profile:** Shows the signed-in provider, email and verification state; guest users can start the account-upgrade flow.

## 3. Database and Backend

The backend uses Firebase Authentication and Cloud Firestore (BaaS). The app uses `recipes` and Firebase SDK operations `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `sendPasswordResetEmail`, `addDoc`, `getDoc`, `updateDoc`, `deleteDoc`, `onSnapshot`, and `serverTimestamp`.

Firebase initialization: [`config/firebase.js`](config/firebase.js), configured from local Expo public environment variables documented in [`.env.example`](.env.example).

Firestore security rules are provided in [`firestore.rules`](firestore.rules). The project owner reports that the rules have been published. Live checks confirmed owner CRUD and denied another signed-in user's access. Existing records without `ownerId` need a deliberate UID backfill; the app will not claim them automatically.

## 4. Distinctive Feature

The list combines a Firestore real-time subscription with local search filtering. New or changed documents appear through the listener, while search filters loaded names, descriptions, categories, and ingredients without a Firestore query for each keystroke.

## 5. Screens and Code Locations

- Landing page: [`app/index.jsx`](app/index.jsx), [`app/welcome.jsx`](app/welcome.jsx)
- Authenticated dashboard: [`app/dashboard.jsx`](app/dashboard.jsx)
- Authentication: [`app/auth.jsx`](app/auth.jsx)
- Account profile and sign-out: [`app/profile.jsx`](app/profile.jsx)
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

The project passes `npm run lint`, `npm run typecheck`, and Expo web and Android exports. Live Firebase smoke tests passed for temporary email/password and anonymous users, guest upgrade, owner recipe CRUD, and non-owner denial. The project owner confirms web Google sign-in works. These checks do not cover physical devices or password-reset email delivery.

There are no automated application tests in the repository. More project details and Firebase setup steps are in [`docs/PROJECT.md`](docs/PROJECT.md).
