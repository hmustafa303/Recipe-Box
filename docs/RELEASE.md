# Build and release

## App identity

- Expo name/slug: Recipe Box / recipe-box
- Android application ID: com.shizakhalidofficial.recipebox
- Expo scheme: recipebox
- Expo SDK: 54
- EAS project ID is configured in app.json.

## Local development

~~~bash
npm install
npm run web
npm start
~~~

npm run android and npm run ios open native targets when their toolchains/devices are available. The current workspace has no adb or Android emulator installed, so native device interaction has not been verified.

## EAS internal preview

Install/login to EAS CLI and build from the repository root:

~~~bash
npm install --global eas-cli
eas login
eas build --platform android --profile preview
~~~

The preview profile in eas.json builds an internal distribution. A production build command is:

~~~bash
eas build --platform android --profile production
~~~

For web:

~~~bash
npm run build:web
npm run deploy:web
~~~

Firebase Hosting is configured in firebase.json to serve the generated dist/ directory. Install Firebase CLI and sign in to an account with access to recipe-box-6d72f before running deploy:web. This workspace has not deployed the site. The generated dist/ directory is ignored by Git. Android export creates a JS bundle; it is not an installable APK. No production APK is currently included.

## Before a public release

- Verify .env.local values locally and configure equivalent EXPO_PUBLIC_FIREBASE_* values in EAS environments.
- Add the final Firebase Hosting hostname under Firebase Authentication > Settings > Authorized domains if it is not already listed. The default Firebase Hosting domains are normally authorized automatically.
- Verify Firebase Auth providers and publish Firestore rules to the target project.
- Complete the personal-account, password-reset, and signed-in UI checks in TESTING.md.
- Web Google popup sign-in is implemented; verify the Google provider and authorized web domains before release. Native Google sign-in is not implemented and needs OAuth IDs, Android SHA-1 fingerprints, Firebase platform files, a native plugin, and a development build before testing.
- Review the UI on physical Android/iOS devices and confirm system safe areas/keyboard behavior.
- Review privacy policy, support contact, data retention, account deletion, and email verification requirements before public distribution.
- Review npm audit findings before release. A previous install reported 43 findings (1 low, 16 moderate, 21 high, 5 critical); this workspace has not performed broad dependency upgrades.
- Keep secrets and generated signing credentials out of Git.
- Push or publish only when explicitly authorized by the project owner.
