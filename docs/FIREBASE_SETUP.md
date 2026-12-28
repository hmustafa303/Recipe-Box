# Firebase setup

## Project

- Firebase project ID: recipe-box-6d72f
- Firebase Web App configuration: stored locally in ignored .env.local; keep .env.example as placeholders.
- The owner reports a Standard (default) Firestore database in nam5. The region is permanent and was not independently queried from this workspace.
- firebase.json points to the repository's firestore.rules, and .firebaserc targets recipe-box-6d72f.

## Local web configuration

1. In Firebase Console, open Project settings > General > Your apps and register/select the Web app.
2. Copy .env.example to .env.local.
3. Fill EXPO_PUBLIC_FIREBASE_API_KEY, AUTH_DOMAIN, PROJECT_ID, STORAGE_BUCKET, MESSAGING_SENDER_ID, and APP_ID from the Web App configuration. MEASUREMENT_ID is optional.
4. Keep .env.local out of Git. Expo public Firebase web configuration is visible in the client bundle; it is not a service-account secret. Never add service-account credentials to the app.

## Authentication providers

In Firebase Console > Authentication > Sign-in method, enable:

- Email/Password
- Anonymous

Both providers passed live smoke checks. Temporary test users were deleted. The app supports email/password and anonymous guest access. A personal account with the project owner's email was not created or verified during tests.

Web Google sign-in is implemented with Firebase Auth popup APIs. Enable Google in Firebase Console and add every local and production web hostname under Authentication > Settings > Authorized domains. A guest can link its Google credential to preserve the UID. Android/iOS Google sign-in is not implemented and still requires OAuth client IDs, platform files, a native module/config plugin, and a development build. The console toggle alone does not configure these app flows.

## Create and secure Firestore

Use Standard edition, Native mode, and production rules. The owner reports the (default) database is already created in nam5. A live owner/non-owner smoke test confirmed the effective access behavior.

The repository rules are in [firestore.rules](../firestore.rules). To publish or redeploy with Firebase CLI from the repository root:

~~~bash
npm install --global firebase-tools
firebase login
firebase deploy --only firestore:rules --project recipe-box-6d72f
~~~

To list the configured databases:

~~~bash
firebase firestore:databases:list --project recipe-box-6d72f
~~~

The Firebase CLI is not installed in the current workspace, so live REST smoke checks were used here instead.

## Rules and schema

Rules apply to recipes/{recipeId} and enforce signed-in owner-scoped access. Create requires the new document's ownerId to match the request UID and the recipe fields to have expected types. Update must retain the existing owner and valid fields. Delete requires the existing document to belong to the requester.

Every normal recipe created by the app has:

~~~text
ownerId: string
recipe_name: string
description: string
ingredients: string[]
favorite: boolean
category: string
cuisine: string
difficulty_level: string
preparation_time: number
cooking_time: number
servings: number
created_at: Firestore timestamp
updated_at: Firestore timestamp
~~~

## Existing data migration

If the database has records created before ownerId was added:

1. Export/back up the collection before changing it.
2. Identify the correct Firebase UID for each intended owner in Authentication > Users.
3. Add each document's correct ownerId.
4. Do not assign all records to one UID unless they all belong to that person.
5. Verify owner queries and rules after migration.

No automatic bulk migration is provided. An unowned document is intentionally excluded from the current dashboard query and denied by the rules.

## Native Google configuration prerequisites

If Google sign-in is required on Android/iOS, obtain and configure the OAuth client IDs and Firebase platform files (google-services.json, and GoogleService-Info.plist for iOS if shipping there). Register the Android package and relevant debug/release/Play signing SHA-1 fingerprints in Firebase/Google Cloud. Add the chosen native library's Expo config plugin, then rebuild a development/production build; Expo Go cannot load native Google sign-in modules.

Official setup references:

- [Expo Google authentication guide](https://docs.expo.dev/guides/google-authentication/)
- [Firebase JavaScript Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)
- [React Native Google Sign-In Expo setup](https://react-native-google-signin.github.io/docs/setting-up/expo)
