# Architecture

## Overview

Recipe Box is an Expo Router application with React Native screens shared by Android, iOS, and React Native Web. It has no custom API server. The client calls Firebase Authentication and Cloud Firestore using the Firebase JavaScript SDK.

~~~text
Expo Router screens
      |
      +-- AuthProvider ---- Firebase Authentication
      |                         +-- Email/password
      |                         +-- Anonymous guest
      |
      +-- Recipe screens -- Cloud Firestore
                                +-- recipes collection
                                +-- ownerId rules
~~~

## Routes

| Route | File | Access |
| --- | --- | --- |
| / | app/index.jsx | Public landing |
| /welcome | app/welcome.jsx | Public landing and guest entry |
| /auth | app/auth.jsx | Public sign-in, signup, reset |
| /dashboard | app/dashboard.jsx | Signed-in account collection |
| /profile | app/profile.jsx | Signed-in account settings |
| /screens/RecipeFormScreen | app/screens/RecipeFormScreen.jsx | Signed-in add/edit |
| /screens/RecipeDetailsScreen | app/screens/RecipeDetailsScreen.jsx | Signed-in recipe details |

The root layout wraps the Expo Router stack in AuthProvider. Protected screens wait for the auth observer before loading data or redirecting to /auth.

## Authentication

components/AuthProvider.jsx exposes the current user, loading state, email/password sign-up and sign-in, anonymous sign-in, guest upgrade, password reset, and sign-out.

Web auth uses config/auth.js. Native auth uses config/auth.native.js and AsyncStorage persistence. Guest upgrade links an Email/Password credential to the existing anonymous user, preserving its UID and recipe ownership. Web Google popup sign-in is implemented; when a guest chooses Google, the provider links it to that anonymous user.

Android/iOS Google sign-in is not implemented. It needs a supported native module, OAuth configuration, Firebase platform files, and a development build.

The profile screen reads display name, email, photo, verification state, and provider names from the Firebase Auth user. It offers a password reset for accounts with an email/password provider, an account-upgrade action for guests, and a confirmation step before sign-out. Guest sign-out warns that the temporary collection may no longer be recoverable.

## Firestore data flow

The dashboard subscribes to a query where ownerId equals auth.currentUser.uid using onSnapshot. Add/edit/detail/favourite/delete screens use Firestore SDK document operations. Recipe listeners update the visible collection without a manual refresh.

### Recipe document

~~~text
recipes/{documentId}
  ownerId             string       Firebase Auth UID
  recipe_name         string       required
  description         string
  ingredients         string[]     at least one non-empty item in the form
  favorite            boolean
  category            string
  cuisine             string
  difficulty_level    string
  preparation_time    number       minutes
  cooking_time        number       minutes
  servings            number
  created_at          timestamp
  updated_at          timestamp
~~~

The form uses server timestamps for created_at and updated_at. Edits retain created_at and update updated_at.

## Authorization boundary

firestore.rules requires authentication for all recipe access, checks ownerId for reads/updates/deletes, checks the UID on create, and validates expected fields. Queries must include the owner filter because Firestore rules are not post-query filters.

Live checks confirmed owner CRUD succeeds and a second signed-in user is denied read, update, and delete. Rules remain the real data boundary; client-side filters alone are not security.

## Responsive layout

components/ScreenContainer.jsx calculates horizontal gutters from the viewport and constrains desktop content. Dashboard cards use one column below 700 px, two columns from 700 px, and three from 1100 px. Recipe detail layout widens at 760 px. Landing and auth pages use compact mobile layouts and scrollable content.

Browser checks at 340, 360, 390, 700, and 1280 CSS pixels found no horizontal document overflow. The landing feature panel uses intrinsic compact sizing to prevent text/card overlap.

## Design and motion

styles/colors.js defines the shared palette, spacing, radii, and type scale. The welcome page uses a short entrance animation. The existing [Figma design file](https://www.figma.com/design/pHp3popAIBt9xt8O597Ebo) is not synced to the latest mobile layout.

## Known constraints

- Web Google popup is implemented and the owner confirms it works. Native Google sign-in and OAuth client configuration are pending.
- No email verification/account deletion feature.
- Password reset UI is implemented, but delivery to an email inbox was not tested.
- Legacy records without ownerId are invisible to the owner-scoped query/rules until intentionally migrated.
- No automated test suite, production APK, or physical-device review is included.
