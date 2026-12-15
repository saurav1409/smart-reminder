# Dayboard Android App & Home Screen Widget

Dayboard is packaged with **Capacitor** and includes a native Android home screen widget (`DayboardWidgetProvider`) that syncs automatically with your Dayboard account—no extra Firebase Android setup or `google-services.json` required.

## What the Widget Includes
- **Live Tab Switching:** Switch between **Today**, **Work**, **Workout**, and **Skills** right on your home screen, with active counts on each tab.
- **Tap to Complete:** Tap any **Today** or **Work** task to check it off immediately on the widget (completions sync to Firestore and award XP/streaks automatically).
- **Workout & Skills Quick Log:** Tap a Workout or Skills item to open Dayboard directly on that tab to log sets or hours.
- **Quick Add (`+`):** Opens Dayboard straight to the Add Task modal pre-selected to the widget's active tab.
- **Progress, Streak & Medicine Alerts:** Displays daily completion progress, streak badge, and a clickable banner whenever a medicine dose is due.
- **Light & Dark Mode:** Automatically adapts to your Android system theme and supports resizing (`4×3` default).

## Option A: Get the APK Automatically via GitHub (No Android Studio Needed)

1. Push these changes to your GitHub repository (using the **GitHub** button in AI Studio).
2. Open your repository on GitHub → click the **Actions** tab → open the **Build Dayboard Android APK** run.
3. Download the **Dayboard-Android-APK** artifact, unzip it, and install the APK (`app-release.apk` if signing is enabled, or `app-debug.apk` otherwise) on your Android phone.
4. Open **Dayboard**, sign in, and long-press your home screen → **Widgets** → **Dayboard** to add the widget.

### Optional: Enable Signed Release APKs (Smaller, Faster, Clean Updates)
By default the workflow builds a debug APK so it works immediately with zero setup. To automatically build a signed **Release APK** (`app-release.apk`):

1. Generate a keystore once on your computer (or in GitHub Codespaces):
   ```bash
   keytool -genkeypair -v -keystore dayboard-release.keystore -alias dayboard -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Convert the keystore file to base64:
   - **macOS / Linux:** `base64 -w 0 dayboard-release.keystore` (or `base64 -i dayboard-release.keystore | tr -d '\n'`)
   - **Windows PowerShell:** `[Convert]::ToBase64String([IO.File]::ReadAllBytes("dayboard-release.keystore")) | Set-Clipboard`
3. In your GitHub repo, go to **Settings → Secrets and variables → Actions → New repository secret** and add these 4 secrets:
   - `ANDROID_KEYSTORE_BASE64` — the base64 text from step 2
   - `ANDROID_KEYSTORE_PASSWORD` — the keystore password you chose
   - `ANDROID_KEY_ALIAS` — `dayboard`
   - `ANDROID_KEY_PASSWORD` — the key password you chose
4. Re-run **Build Dayboard Android APK** — GitHub will now produce a signed `app-release.apk` with auto-incrementing version numbers. *(Note: uninstall the old debug APK once before installing your first signed release APK; after that, all future release APKs update seamlessly.)*

## Option B: Build Locally with Android Studio

1. **Pull changes to your laptop & install dependencies**
   ```bash
   git pull
   npm install
   ```

2. **Build the web bundle & sync into the Android project**
   ```bash
   npm run android:sync
   ```

3. **Open in Android Studio & run on your phone**
   ```bash
   npm run android:open
   ```
   *(Or open the `android/` folder directly in Android Studio.)*
   - Connect your Android phone with USB debugging enabled (or build an APK via **Build → Build Bundle(s) / APK(s) → Build APK(s)** and install it on your phone).
   - Open **Dayboard** on your phone and sign in (Email & Password works out of the box inside the Android WebView).

4. **Add the Widget to Your Home Screen**
   - Long-press an empty space on your Android home screen → **Widgets** → scroll to **Dayboard** → drag onto your home screen and resize as desired.

## Updating the Android App After Future Web Changes
Whenever you edit the web app later, just run:
```bash
npm run android:sync
```
and rebuild/run from Android Studio.
