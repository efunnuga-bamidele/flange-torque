# Changelog

## [1.1.0] - 2026-12-11
### Added (gasket makers)
- "Torque from" choice on the Torque tab: the BS EN 1591-1 calculation, the Gore chart (UPG Style 800 / GR sheet, EN raised face steel, Dec 2017), the KLINGER chart (minimum torque, EN/DIN flanges, KLINGER Finland 2020), or any other maker's chart value typed in.
- A maker's torque drives the passes, the tool settings and the joint record. The app works back to the bolt load it gives with your lubricant, warns above 90 % of yield, and shows the calculated value for comparison.
- Notes when the chart's friction or gasket type differs from what is selected, and when a chart has no value for that flange.
### Changed
- Flange torque now uses the BS EN 1591-1 torque-wrench formula with a friction coefficient μ per lubricant, in place of the short-form nut factor K. The equivalent K is still shown. Typical change from 1.0.0: within about ±10 %.
- Advanced override is now friction μ (0.04–0.30) instead of K.
- Joint record states the friction value and the torque method.
### Added
- Tools tab: general bolt torque and spanner size, M3–M48, grades 8.8 / 10.9 / 12.9 and stainless A2/A4-50 / -70 / -80, by VDI 2230 Part 1 at 90 % of yield, with a full table per grade and μ.
- Spanner sizes to EN ISO 4032 and DIN 934 (they differ at M10, M12, M14, M22) in the bolt data table.

## [1.0.0] - 2026-12-10
### Added
- EN 1092-1 bolting data for PN6, PN10, PN16, PN25 and PN40, DN15–DN600.
- Nut-factor torque calculation with gasket, bolt material and lubricant presets, plus overrides.
- Metric/imperial units, tightening passes and star sequence diagram.
- Tools tab: hand wrench range check, hydraulic pump pressure, joint record.
- Checklists tab: MJI10/MJI19 field checklists with saved ticks.
- Learn tab: 12 MJI-based topics, bolt data table, steam saturation calculator (IAPWS-IF97).
- Android back button closes a topic, then returns to the Torque tab.
- CI: tests, signed APK build, GitHub Release on `v*` tags with SHA-256 checksums.
