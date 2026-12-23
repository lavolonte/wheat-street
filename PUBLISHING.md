# Putting Wheat Street online

## Before any app store
1. **Check the name.** Search both stores for "Wheat Street" and make sure nobody is using it for a game.
2. **App ID:** `com.leefarm.wheatstreet`, already set everywhere. It is permanent once published.
3. **Fill in your support email** in `store/privacy-policy.md` and put that text on any public web page. Both stores ask for its link.

## Easiest: itch.io (free, no review)
1. Run `npm install`, then `npm run build`.
2. Zip `dist/index.html`. On itch.io create a project, choose "HTML", upload the zip, and tick "This file will be played in the browser".
3. You can add the Android `.apk` to the same page as a download.

## Google Play ($25 once)
1. Install Android Studio, then run `npm install` and `npm run sync`.
2. Make a signing key and keep a backup. You need it for every update:
   `keytool -genkey -v -keystore android/wheatstreet.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
3. Create `android/keystore.properties`:
   ```
   storeFile=wheatstreet.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```
4. Run `cd android && ./gradlew bundleRelease`. Upload `app/build/outputs/bundle/release/app-release.aab` in Play Console.
5. New personal developer accounts must run a closed test with at least 12 testers for 14 days before going public. Check Play Console for the current rule.

## Apple App Store ($99 a year)
No Mac: `codemagic.yaml` builds and uploads the app on a cloud Mac (codemagic.io).
With a Mac:
1. On a Mac with Xcode run `npm install`, `npm run sync`, `npx cap open ios`.
2. Choose your team under Signing, then Product > Archive > Distribute App.
3. Finish the listing in App Store Connect and submit for review.

Pictures and text for the listings are in `store/`.

## Changing the game
- `src/config.js`: prices, speeds, costs
- `src/models.js`: how everything looks
- `npm run dev`: play while you edit
- `npm run playtest`: a bot plays the whole game and prints the timing (needs Playwright)
- `npm run art`: redraw the icon and store pictures (needs Playwright)
- For each store update, raise `versionCode` and `versionName` in `android/app/build.gradle`, and the version in Xcode.
