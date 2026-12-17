# Portfolio Studio

Flutter admin app for Android and Linux. It uses the same `backend/` REST API and MySQL content as the web Admin project. The app can edit profile details, projects, skills, and services; upload project images; and manage contact messages. Saves use the backend's content revision to detect edits made in another session.

## Run

1. Configure and start `backend/` as described in `backend/README.md`. The backend must include the native authentication changes in this repository.
2. Run `flutter pub get` in this directory.
3. Run `flutter run -d linux` for desktop, `flutter run -d chrome` for a browser preview, or `flutter run -d <android-device-id>` for Android. Use `flutter devices` to list devices.
4. Sign in using the same admin username and password as the web app.

The login screen accepts the backend URL. Defaults are `http://localhost:4000` on Linux and `http://10.0.2.2:4000` on the Android emulator. On a physical Android device, enter the computer's LAN address (for example `http://192.168.1.10:4000`) and ensure the phone can reach that address. For a deployed backend, use its HTTPS URL. Only the backend URL is saved on the device; the session token stays in memory and signing in again is required after restarting the app.

To build distributable files, run `flutter build linux` and `flutter build apk`. The backend must be reachable from the target device. Android's manifest permits cleartext HTTP for local development; use HTTPS for a deployed backend.

Linux builds require a working C++ toolchain with the C++ standard library development files. This project uses `g++` when available to handle systems whose `clang++` cannot find `libstdc++`. Android builds require an installed Android SDK and configured `ANDROID_HOME` or Android Studio.

The backend permits Flutter web requests from localhost during development. For a deployed browser build, set `WEB_STUDIO_ORIGIN` on the backend to the exact origin where the Flutter app is served. Browser and native sessions use the same backend account; the token stays in memory and is cleared on restart.

## Checks

Run `flutter analyze` and `flutter test` from this directory. Run `npm run typecheck` in `backend/` after changing the API.
