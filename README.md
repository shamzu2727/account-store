# Account Store (com.szc.accountstore), full project

A shop tracker for game accounts and items (Coins, Moons, Gems, Sunstone, Skin...).
The whole app is ONE file: `web/index.html` (HTML + CSS + JS, no build step).
It runs two ways:
- iPhone/web: GitHub Pages, repo `shamzu2727/account-store` (https://shamzu2727.github.io/account-store/). `web/` is that repo's content.
- Android: a WebView wrapper APK that loads `assets/index.html` and gives it a JS bridge called `Android`.

Current version: 1.6.1 (APP_VER in index.html).

## Folders
- `web/` the app. `index.html`, `sw.js` (offline cache; bump `CACHE` on every release so iPhones update), `store-manifest.json`, `fonts/`, `icons/`.
- `android/base/AccountStore_1.0_original.apk` the compiled Android wrapper. There is no Java/Kotlin source for it; new versions are made by swapping `assets/index.html` inside this APK.
- `android/build_apk.sh` builds `apk/AccountStore_<ver>.apk` from `web/index.html` (swap, zipalign, sign). Usage: `KS_PASS='<keystore password>' ./android/build_apk.sh 1.3`.
- `android/keys/accountstore.jks` signing key (same certificate as the v1.1 and 1.2 APKs, SHA-256 57f87db0...). The password is NOT in this project. The first 1.0 install used a different (debug) key, so moving from it needs: back up in the app, uninstall, install, restore.
- `android/js_bridge_methods.txt` every `Android.*` method index.html calls (save, load, exportFile, pickImages, setReminderTimes...). On the web these are missing, and the app falls back to IndexedDB/localStorage.
- `android/manifest_badging.txt`, `android/AndroidManifest_dump.txt` package info (minSdk 26, targetSdk 35, versionCode 1).
- `apk/` built APKs (1.2 is the latest signed one).
- `dev/history/` index.html of the original 1.0 and of 1.2, for comparing.
- `dev/scripts/` how 1.3 was made from 1.2: `patch3.py` + `feat.js/css` (All orders page, filters, select many, Bin auto-clean, confirms), then `stack.py` + `rank.js/css` (Top customers) + `cb.js/css` (rewards). `shots7.py` makes screenshots (WebKitGTK + xvfb). From now on you can just edit `web/index.html` directly.
- `screenshots/` how 1.3 looks.

## Data
Stored under localStorage key `gsm_data_v1`, IndexedDB `accountstore` (store `kv`), and on Android through `Android.save/load`. `migrate()` in `loadData()` upgrades old data; add new migrations there with a flag in `settings` so they run once.

## Rewards rule (1.4)
Only money the customer really PAID counts (unpaid orders do not). In New sale the cart total counts too: paid $200 before + a $50 sale now = $250, so the reward is $25 and can be used on that same sale. Once at $200 or more, reward = 10%. The used amount is saved as `order.reward` and the count starts again from 0 (that sale's money was already counted in the reward it used). See `rewardInfo(c, extra)`, constants `RW_MIN`, `RW_PCT`.

## Item pictures (1.4/1.5)
`ITEM_IMG` in index.html holds small webp pictures (data URLs, so the Android APK has them too) for the built-in item types, taken from the Wolf Field Guide. `iIco(t)` shows the picture, or the emoji for the user's own types. Text messages still use the emoji. `skIco()` is the Skin picture used for skin accounts (1.5).

## Signing key (from 1.5)
1.5 and later are signed with the NEW key `android/keys/accountstore_v2.jks` (alias `accountstore`, cert SHA-256 66aa778c...). The old `accountstore.jks` (57f87db0..., used for 1.1/1.2) is kept only for reference; its password was lost.
Moving a phone from 1.2 to 1.5: back up in the app, uninstall, install 1.5, Import. After that, updates install over the top.
Windows build: `android/SIGN_APK.bat` (set VER at the top; it signs `AccountStore_<VER>_unsigned.apk` with accountstore_v2.jks). `android/NEW_KEY_BUILD_APK.bat` is the one that made the key (put it next to `AccountStore_x_unsigned.apk`, `uber-apk-signer.jar` and the keystore; it asks for the password and copies the APK to Desktop\Account Store 1.5 APK).

## Release checklist
1. Edit `web/index.html`, bump `APP_VER` and add a `CHANGES` entry.
2. Bump `CACHE` in `web/sw.js`.
3. Push `web/` to the GitHub repo (Pages deploys it).
4. Build the APK: swap index.html into the base APK (unsigned), then sign with accountstore_v2.jks (NEW_KEY_BUILD_APK.bat on Windows, or `KS_FILE=android/keys/accountstore_v2.jks KS_PASS=... ./android/build_apk.sh <ver>`). Cert must be 66aa778c...
