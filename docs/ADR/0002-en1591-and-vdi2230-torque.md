# ADR 0002: BS EN 1591-1 and VDI 2230 for torque

**Status:** accepted, 2026-12-11

## Context
Version 1.0.0 used the short-form nut-factor method (T = K × F × d). The owner asked for a torque basis that is accepted across the UK and Europe. No BS or EN standard publishes a single universal torque table, so the choice is the calculation method.

## Decision
- Gasketed flanges: the torque-wrench formula in BS EN 1591-1 (informative annex on tightening), T = F (0.159 P + 0.577 μ d2 + 0.5 μ dn), with dn from the EN ISO 4032 nut and the EN 1092-1 bolt hole.
- General bolts: VDI 2230 Part 1 assembly preload at 90 % of Rp0.2 and its torque formula, with Rp0.2 from BS EN ISO 898-1 and BS EN ISO 3506-1. Checked against the VDI 2230 Table A1 values within 3 %.
- Lubricants carry a friction coefficient μ (typical mid-range values) rather than a K value.

## Consequences
- Results are traceable to named European standards and show μ, which matches lubricant data sheets.
- Flange torques shift slightly from 1.0.0; the change is noted in the changelog.
- The gasket target stress presets are still starting values, not an EN 1591-1 joint calculation.
