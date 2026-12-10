# Flange Torque

Offline Android app for bolt torque on EN 1092-1 steel flanges (PN6–PN40, DN15–DN600), with a metric/imperial switch.

## What it does

- **Torque tab:** bolt count, size, spanner, PCD, preload, total load and final torque per bolt. Shows the 30/60/100 % passes, a check pass and the star pattern with a diagram.
- **Tools tab:** checks the hand torque wrench range (ISO 6789, 20–100 %), works out hydraulic torque wrench pump pressure per pass, and builds a joint record you can copy.
- **Checklists tab:** tick-off field checklists for ECITB MJI10 (hand torque) and MJI19 (hydraulic torque) work.
- **Learn tab:** 12 topics written around the MJI subject areas: safety, isolation and proving zero, bolts/studs/nuts (with a size, pitch and spanner table), gaskets, flange faces and alignment, hand torque tools, hydraulic torque, hydraulic tensioning (MJI18), steam quick reference (IAPWS-IF97 saturation temperature calculator), leak troubleshooting, joint records, and a glossary. The notes are in my own words, not ECITB course material.

## Method

`T = K × F × d`, with `F = target stress × As`. The target stress is a percentage of bolt yield, set from the gasket type. K comes from the lubricant. Both can be overridden under *Advanced*.

> Starting values only. The gasket maker's data and the site bolting procedure take priority.

## Build

| Command | What it does |
|---|---|
| `make test` | Runs the calculation tests (Node 22) |
| `make ui` | Takes headless screenshots of the UI |
| `make release V=1.1.0` | Tags the release. CI builds, signs and publishes the APK |

CI is `.github/workflows/android.yml`. Signing secrets: `KEYSTORE_B64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. No `.env` is needed because the app has no runtime config and no network access.
