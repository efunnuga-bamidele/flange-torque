'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const FT = require('../app/src/main/assets/www/calc.js');

const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);

test('hand calc: DN100 PN16, 8.8, fibre gasket, copper anti-seize', () => {
  const r = FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'copper' });
  assert.equal(r.count, 8);
  assert.equal(r.thread, 'M16');
  // F = 0.40 × 640 × 157 = 40 192 N
  // EN 1591-1: T = F(0.159P + 0.577 μ d2 + 0.5 μ dn), M16: P 2, d2 14.701, dn (24+18)/2 = 21, μ 0.12
  //   = 40 192 × (0.318 + 1.0179 + 1.26) / 1000 = 104.33 Nm
  near(r.preload, 40192, 1);
  near(r.torque, 104.33, 0.05);
  near(r.passes[0].torque, 31.30, 0.05);
  near(r.k, 0.162, 0.001);
});

test('hand calc: DN150 PN40, B7, spiral wound, moly', () => {
  const r = FT.calculate({ pn: 40, dn: 150, material: 'B7', gasket: 'spiral', lube: 'moly' });
  assert.equal(r.thread, 'M24');
  // F = 0.50 × 724 × 353 = 127 786 N ; M24: P 3, d2 22.051, dn (36+26)/2 = 31, μ 0.08
  //   T = 127 786 × (0.477 + 1.01788 + 1.24) / 1000 = 349.48 Nm
  near(r.torque, 349.48, 0.05);
  assert.deepEqual(r.warnings, []);
});

test('overrides for target stress and friction are applied', () => {
  const r = FT.calculate({ pn: 16, dn: 50, material: '8.8', gasket: 'cnaf', lube: 'dry', frac: 0.5, mu: 0.2 });
  // F = 50 240 N ; T = 50 240 × (0.318 + 1.69649 + 2.1) / 1000 = 206.71 Nm
  near(r.torque, 206.71, 0.05);
  assert.equal(r.mu, 0.2);
});

test('warnings: weak bolts on hard gasket, high target, DN65', () => {
  assert.equal(FT.calculate({ pn: 16, dn: 100, material: '5.6', gasket: 'spiral', lube: 'oil' }).warnings.length, 1);
  assert.equal(FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', frac: 0.8 }).warnings.length, 1);
  assert.equal(FT.calculate({ pn: 16, dn: 65, material: '8.8', gasket: 'cnaf', lube: 'oil' }).warnings.length, 1);
});

test('rejects unknown sizes and out-of-range inputs', () => {
  assert.throws(() => FT.calculate({ pn: 16, dn: 90, material: '8.8', gasket: 'cnaf', lube: 'oil' }));
  assert.throws(() => FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', frac: 0.95 }));
  assert.throws(() => FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', mu: 0.5 }));
});

test('EN 1092-1 data integrity', () => {
  for (const pn of Object.keys(FT.FLANGES)) {
    let lastPcd = 0;
    for (const dn of FT.sizesFor(Number(pn))) {
      const [n, thread, pcd] = FT.FLANGES[pn][dn];
      assert.ok(FT.BOLTS[thread], `PN${pn} DN${dn} unknown thread ${thread}`);
      assert.ok(FT.SEQUENCES[n], `PN${pn} DN${dn} no sequence for ${n} bolts`);
      assert.ok(FT.NPS[dn], `DN${dn} missing NPS`);
      assert.ok(pcd > lastPcd, `PN${pn} DN${dn} PCD not increasing`);
      lastPcd = pcd;
    }
  }
  // EN 1092-1: PN10 = PN16 up to DN150, PN25 = PN40 up to DN150
  for (const dn of [15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150]) {
    assert.deepEqual(FT.FLANGES[10][dn], FT.FLANGES[16][dn], `DN${dn} PN10≠PN16`);
    assert.deepEqual(FT.FLANGES[25][dn], FT.FLANGES[40][dn], `DN${dn} PN25≠PN40`);
  }
});

test('star sequences visit every bolt exactly once', () => {
  for (const [n, seq] of Object.entries(FT.SEQUENCES)) {
    assert.equal(seq.length, Number(n));
    assert.deepEqual([...seq].sort((a, b) => a - b), Array.from({ length: Number(n) }, (_, i) => i + 1));
  }
});

test('hand wrench range check (ISO 6789 20–100 %)', () => {
  assert.equal(FT.handWrench({ torqueNm: 96, wrenchMaxNm: 200 }).ok, true);
  assert.equal(FT.handWrench({ torqueNm: 30, wrenchMaxNm: 200 }).ok, false);   // 15 %
  assert.equal(FT.handWrench({ torqueNm: 250, wrenchMaxNm: 200 }).ok, false);  // 125 %
  assert.throws(() => FT.handWrench({ torqueNm: 96, wrenchMaxNm: 0 }));
});

test('hydraulic pump pressure is linear on the tool chart', () => {
  // 2 000 Nm tool at 700 bar → 2.857 Nm/bar ; 460 Nm → 161 bar
  const h = FT.hydraulic({ torqueNm: 460, toolMaxTorqueNm: 2000, toolMaxPressureBar: 700 });
  near(h.pressureBar, 161, 0.1);
  near(h.passes[0].pressureBar, 48.3, 0.1);
  near(h.pct, 23, 0.01);
  assert.deepEqual(h.warnings, []);
  assert.equal(FT.hydraulic({ torqueNm: 300, toolMaxTorqueNm: 2000, toolMaxPressureBar: 700 }).warnings.length, 1);
  assert.equal(FT.hydraulic({ torqueNm: 2100, toolMaxTorqueNm: 2000, toolMaxPressureBar: 700 }).warnings.length, 1);
});

test('joint record contains the key fields', () => {
  const opts = { pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'copper' };
  const r = FT.calculate(opts);
  const txt = FT.record(r, Object.assign({ jointId: 'J-01', tech: 'Dele', date: '2026-12-10' }, opts));
  for (const s of ['J-01', 'DN100', 'PN16', '8 × M16', '104 Nm', 'μ 0.12', 'BS EN 1591-1 calculation', 'Dele', '2026-12-10']) assert.ok(txt.includes(s), s);
});

test('saturated steam temperature (IAPWS-IF97 reference points)', () => {
  near(FT.steamSatTemp({ bar: 1.01325, gauge: false }), 99.97, 0.02);
  near(FT.steamSatTemp({ bar: 10, gauge: false }), 179.88, 0.02);   // 1 MPa
  near(FT.steamSatTemp({ bar: 0, gauge: true }), 99.97, 0.02);
  near(FT.steamSatTemp({ bar: 10, gauge: true }), 184.1, 0.2);
  assert.throws(() => FT.steamSatTemp({ bar: 300, gauge: false }));
});

test('every bolt size has a thread pitch; every flange thread has a hole size', () => {
  for (const t of Object.keys(FT.BOLTS)) assert.ok(FT.PITCH[t] > 0, t);
  for (const pn of Object.keys(FT.FLANGES)) for (const dn of FT.sizesFor(Number(pn))) {
    const t = FT.FLANGES[pn][dn][1];
    assert.ok(FT.FLANGE_HOLE[t] > FT.BOLTS[t].d, `no EN 1092-1 hole for ${t}`);
  }
});

test('spanner sizes: EN ISO 4032 and DIN 934 differ only at M10, M12, M14, M22', () => {
  const diff = Object.keys(FT.BOLTS).filter((t) => FT.BOLTS[t].s !== FT.BOLTS[t].sDin);
  assert.deepEqual(diff, ['M10', 'M12', 'M14', 'M22']);
  assert.equal(FT.BOLTS.M10.af, '16 (DIN 17)');
  assert.equal(FT.BOLTS.M16.af, '24');
});

test('VDI 2230 general bolt torque matches the published table values', () => {
  // VDI 2230 Part 1 Table A1 (μ 0.12, 90 % utilisation): M10 8.8 ≈ 51 Nm, M12 8.8 ≈ 87 Nm,
  // M16 8.8 ≈ 210 Nm, M16 10.9 ≈ 310 Nm. Allow 3 % for bearing-face geometry.
  const pct = (a, b) => Math.abs(a - b) / b;
  assert.ok(pct(FT.boltTorque({ size: 'M10', grade: '8.8', mu: 0.12 }).torque, 51) < 0.03);
  assert.ok(pct(FT.boltTorque({ size: 'M12', grade: '8.8', mu: 0.12 }).torque, 87) < 0.03);
  assert.ok(pct(FT.boltTorque({ size: 'M16', grade: '8.8', mu: 0.12 }).torque, 210) < 0.03);
  assert.ok(pct(FT.boltTorque({ size: 'M16', grade: '10.9', mu: 0.12 }).torque, 310) < 0.03);
  // 8.8 uses Rp0.2 640 up to M16 and 660 above (EN ISO 898-1)
  assert.equal(FT.boltTorque({ size: 'M16', grade: '8.8', mu: 0.12 }).rp, 640);
  assert.equal(FT.boltTorque({ size: 'M20', grade: '8.8', mu: 0.12 }).rp, 660);
  // stainless A2-70 is below 8.8; a DIN nut (bigger AF) needs slightly more torque
  const a2 = FT.boltTorque({ size: 'M10', grade: 'A2-70', mu: 0.12 });
  assert.ok(a2.stainless && a2.torque < 40 && a2.torque > 30);
  assert.ok(FT.boltTorque({ size: 'M10', grade: '8.8', mu: 0.12, nut: 'din' }).torque >
    FT.boltTorque({ size: 'M10', grade: '8.8', mu: 0.12 }).torque);
  assert.throws(() => FT.boltTorque({ size: 'M11', grade: '8.8', mu: 0.12 }));
  assert.throws(() => FT.boltTorque({ size: 'M10', grade: '8.8', mu: 0.5 }));
});

test('unit conversion factors', () => {
  near(100 * FT.CONV.NM_TO_FTLB, 73.76, 0.01);
  near(16 * FT.CONV.BAR_TO_PSI, 232.06, 0.01);
});

test('gasket maker tables: Gore and KLINGER values as printed', () => {
  assert.equal(FT.makerTorque('gore', 40, 150), 430);     // M24, the value on the Gore chart
  assert.equal(FT.makerTorque('gore', 16, 100), 120);
  assert.equal(FT.makerTorque('gore', 40, 600), 2900);
  assert.equal(FT.makerTorque('klinger', 40, 150), 404);
  assert.equal(FT.makerTorque('klinger', 16, 100), 120);
  assert.equal(FT.makerTorque('klinger', 10, 250), null);  // blank in the KLINGER table
  assert.equal(FT.makerTorque('klinger', 6, 50), null);    // PN6 not covered
  assert.throws(() => FT.makerTorque('acme', 16, 100));
  // every table row uses DN and PN values the app knows
  for (const m of Object.values(FT.MAKER_TABLES)) {
    for (const [dn, row] of Object.entries(m.table)) for (const pn of Object.keys(row)) {
      assert.ok(FT.FLANGES[pn] && FT.FLANGES[pn][dn], `${m.name} DN${dn} PN${pn}`);
    }
  }
});

test('maker torque drives passes and works back to bolt load', () => {
  const r = FT.calculate({ pn: 40, dn: 150, material: 'B7', gasket: 'ptfe', lube: 'copper', torqueNm: 430, torqueSource: 'Gore' });
  assert.equal(r.torque, 430);
  assert.equal(r.fromMaker, true);
  near(r.passes[0].torque, 129, 0.01);
  // M24: 430 / (0.477 + 1.52677 + 1.86) mm × 1000 = 111 286 N → 315 MPa → 43.5 % of 724
  near(r.preload, 111286, 5);
  near(r.frac, 0.435, 0.001);
  assert.deepEqual(r.warnings, []);
  assert.ok(FT.record(r, { material: 'B7', gasket: 'ptfe', lube: 'copper' }).includes('Torque source: Gore'));
  // the same torque on weak stainless bolts is flagged
  const w = FT.calculate({ pn: 40, dn: 150, material: 'A2-70', gasket: 'ptfe', lube: 'moly', torqueNm: 600 });
  assert.ok(w.warnings.some((x) => x.includes('of yield')));
  assert.throws(() => FT.calculate({ pn: 40, dn: 150, material: 'B7', gasket: 'ptfe', lube: 'copper', torqueNm: 0 }));
});
