# Face SDK React Native demo (Android + iOS only)

Published binder only:

```json
"@identixia/facesdk": "github:identixia-IDV/facesdk-react-native#v1.3.0-beta.9"
```

Tabs: Overview / People / Identify / Lab / Settings (simple in-app tab bar — no `react-native-screens`).

## Prerequisites

| Platform | Requirements |
| --- | --- |
| Both | **Node 18–22** (Node 24 breaks RN 0.76 codegen) |
| Android | JDK 17, Android SDK, `minSdk 24`, `gpr.user` / `gpr.key` |
| iOS | **macOS** + Xcode 15+, CocoaPods, **physical arm64**, iOS 15+ |

### GitHub Packages (Android)

```properties
# ~/.gradle/gradle.properties
gpr.user=YOUR_GITHUB_USER
gpr.key=ghp_…   # read:packages
```

### License

Uses the same ids and evaluation keys as the native demos:

- Android application id: `com.identixia.facefullsdk`
- iOS bundle id: `com.identixia.facefullsdk.app`

Keys are in `App.tsx` (override in **Settings** if needed).

## Install

```bash
cd face-recognition-liveness-sdk-react-native
npm install
```

Allow `@identixia/facesdk` prepare (`bob build`) if your npm policy blocks install scripts.

`android/gradle.properties` sets **`newArchEnabled=false`** (binder uses classic `NativeModules`).

## Run — Android

```bash
# Terminal 1
npm start

# Terminal 2 — USB device needs port reverse for Metro
adb reverse tcp:8081 tcp:8081
npm run android
```

Release (embedded JS, no Metro):

```bash
cd android
./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

Application id: `com.identixia.facefullsdk` (uninstall other demos that share this id before installing).

## Run — iOS (Mac only)

```bash
cd ios && pod install && cd ..
ruby node_modules/@identixia/facesdk/ios/Scripts/add_facesdk_ios_spm.rb ios
npm start
npm run ios -- --device
```

## Notes

- Prefer a short clone path on Windows if you re-add native navigation packages (CMake path limits).
