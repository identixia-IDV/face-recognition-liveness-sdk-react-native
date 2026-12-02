# Face SDK React Native demo (Android + iOS only)

Tabs: **Overview / People / Identify / Lab / Settings**.

This app targets **mobile only** (`android/` + `ios/`). There is no web or desktop host.

## Binder

```json
"@identixia/facesdk": "github:identixia-IDV/facesdk-react-native#v1.3.0-beta.4"
```

Natives resolve online:

- Android: Maven `com.identixia:facesdk-bom:1.3.0` + `facesdk-engine`
- iOS: SPM `facesdk-ios` **1.3.0** → `IdentixiaFaceEngine`

## Prerequisites

| Platform | Requirements |
| --- | --- |
| Both | Node 18+, physical device preferred |
| Android | JDK 17, Android SDK, `minSdk 24`. GitHub Packages creds |
| iOS | macOS + Xcode 15+, CocoaPods, **physical arm64**, iOS 15+ |

### GitHub Packages (Android)

In `~/.gradle/gradle.properties`:

```properties
gpr.user=YOUR_GITHUB_USER
gpr.key=ghp_…   # PAT with read:packages
```

### License

Paste a key for this app’s bundle / application id into `App.tsx` (`DEMO_LICENSE`), or use **Settings**. Email the machine code to [contact@identixia.com](mailto:contact@identixia.com).

## Install

```bash
cd face-recognition-liveness-sdk-react-native
npm install
```

## Run — Android

```bash
npm start                 # Metro (separate terminal)
npm run android           # or: npx react-native run-android
```

Requires an emulator (API 24+) or a USB device with debugging enabled.

## Run — iOS

On a Mac:

```bash
cd ios
pod install
cd ..
# Link Face SDK SPM (IdentixiaFaceEngine) onto the app target:
ruby node_modules/@identixia/facesdk/ios/Scripts/add_facesdk_ios_spm.rb ios
npm start
npm run ios -- --device   # physical arm64 device
# or open Xcode:
open ios/FaceSdkRnDemo.xcworkspace
```

Simulator is not supported for the Face SDK engine.
