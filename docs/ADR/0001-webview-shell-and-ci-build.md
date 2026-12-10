# ADR 0001: WebView shell, built in CI

**Status:** accepted, 2026-12-10

## Context
The app needs to be a small, offline Android APK. The authoring environment cannot reach the Android SDK or Google Maven.

## Decision
- The calculator is plain HTML and JS in `assets/www`. `calc.js` is pure logic and is tested in Node.
- A minimal Java `Activity` hosts it in a WebView. There are no AndroidX libraries and no INTERNET permission.
- GitHub Actions builds and signs the APK. Tags `v*` publish a GitHub Release with checksums.

## Consequences
- Tiny APK. The same logic can also run as a web page.
- Updates install over the old app only if they are signed with the same key, so keep the keystore secret safe.
