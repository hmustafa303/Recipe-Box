# Recipe Box project notes

Recipe Box is a mobile-first React Native app built with Expo Router. It runs on web, Android, and iOS and uses Firebase Authentication and Cloud Firestore directly; this repository has no custom API server.

## Current capabilities

- Public welcome and onboarding page, email/password sign-in and signup, guest mode, password reset request, and web Google popup sign-in.
- Guest accounts can be linked to email/password or Google on web while retaining their Firebase UID.
- Owner-scoped recipe CRUD, live Firestore updates, search, category filters, favourites, and sorting.
- Account profile with Google/email provider details, password reset, guest upgrade, and confirmed sign-out.
- Responsive blush, berry, sage, and warm-neutral UI.

## Documentation map

- [Main README](../README.md): setup, commands, features, and status.
- [Architecture](ARCHITECTURE.md): routes, data flow, ownership, and layout.
- [Firebase setup](FIREBASE_SETUP.md): configuration, providers, rules, and schema.
- [Testing](TESTING.md): commands and verified test scope.
- [Release guide](RELEASE.md): build and release steps.
- [Phase status](PHASES.md): completed work and remaining external/device tasks.

The project uses Firebase project `recipe-box-6d72f`. The owner reports the Standard Firestore database is in `nam5`; that region was not independently queried from this workspace. Firebase web settings live in ignored `.env.local`; never commit service account keys or user passwords.

Web Google sign-in is implemented with Firebase Auth popup APIs and the owner confirmed it works. Android/iOS Google sign-in still requires platform OAuth configuration and a native development build. The Figma file has not been synced to the latest implementation. No GitHub push or production APK was made.

Firebase Hosting now points at the Expo static export in dist, and npm run deploy:web builds and deploys that folder. The live Hosting deployment still needs to be run from an authenticated Firebase CLI session.
