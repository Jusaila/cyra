# Cyra: what only you can do to publish

## 1. Accounts (one time)
- **Apple Developer Program**: $99 a year at https://developer.apple.com/programs/enroll/ (approval can take a day or two).
- **Google Play Console**: $25 once at https://play.google.com/console/signup. New personal accounts must run a closed test with at least 12 testers for 14 days before going public.
- **Expo account** (free) at https://expo.dev/signup.

## 2. Put the privacy policy online
Both stores need a public link. Your repo is private, and GitHub Pages on a private repo needs a paid plan, so the easiest way is:
1. First replace `CONTACT_EMAIL` in `docs/privacy.html` with the email you want people to use.
2. Create a new **public** GitHub repo, for example `cyra-privacy`.
3. Upload `docs/privacy.html` to it and rename it `index.html`.
4. In that repo: Settings, then Pages, then Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
5. After a minute your link is `https://jusaila.github.io/cyra-privacy/`.

## 3. Build the app (in the Cyra folder)
```powershell
npx eas-cli@latest login
```
```powershell
npx eas-cli@latest build:configure
```
```powershell
npx eas-cli@latest build --platform android --profile production
```
```powershell
npx eas-cli@latest build --platform ios --profile production
```
EAS asks a few questions the first time. Say yes to letting it create the signing keys. For iOS it asks you to sign in with your Apple Developer account.

Then send the builds to the stores:
```powershell
npx eas-cli@latest submit --platform ios
```
```powershell
npx eas-cli@latest submit --platform android
```
(The first Android upload may need to be done by hand in Play Console.)

## 4. Fill in the store listings
- App name "Cyra", short description, full description, category Health & Fitness.
- Screenshots: iPhone 6.9" screenshots for Apple; phone screenshots for Google.
- Privacy policy link from step 2.
- Apple "App Privacy": choose **Data Not Collected**.
- Google "Data safety": **No data collected, no data shared**.
- Google content rating questionnaire and target audience (18+ is simplest).
- Support email.
