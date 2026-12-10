'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const FT = require('../app/src/main/assets/www/calc.js');

const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);

test('hand calc: DN100 PN16, 8.8, fibre gasket, copper anti-seize', () => {
  const r = FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'copper' });
  assert.equal(r.count, 8);
  assert.equal(r.thread, 'M16');
  // F = 0.40 × 640 × 157 = 40 192 N ; T = 0.15 × 40 192 × 0.016 = 96.46 Nm
  near(r.preload, 40192, 1);
  near(r.torque, 96.46, 0.05);
  near(r.passes[0].torque, 28.94, 0.05);
});

test('hand calc: DN150 PN40, B7, spiral wound, moly', () => {
  const r = FT.calculate({ pn: 40, dn: 150, material: 'B7', gasket: 'spiral', lube: 'moly' });
  assert.equal(r.thread, 'M24');
  // F = 0.50 × 724 × 353 = 127 786 N ; T = 0.12 × 127 786 × 0.024 = 368.0 Nm
  near(r.torque, 368.02, 0.05);
  assert.deepEqual(r.warnings, []);
});

test('overrides for target stress and K are applied', () => {
  const r = FT.calculate({ pn: 16, dn: 50, material: '8.8', gasket: 'cnaf', lube: 'dry', frac: 0.5, k: 0.2 });
  // 0.5 × 640 × 157 × 0.2 × 0.016 = 160.77 Nm
  near(r.torque, 160.77, 0.05);
});

test('warnings: weak bolts on hard gasket, high target, DN65', () => {
  assert.equal(FT.calculate({ pn: 16, dn: 100, material: '5.6', gasket: 'spiral', lube: 'oil' }).warnings.length, 1);
  assert.equal(FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', frac: 0.8 }).warnings.length, 1);
  assert.equal(FT.calculate({ pn: 16, dn: 65, material: '8.8', gasket: 'cnaf', lube: 'oil' }).warnings.length, 1);
});

test('rejects unknown sizes and out-of-range inputs', () => {
  assert.throws(() => FT.calculate({ pn: 16, dn: 90, material: '8.8', gasket: 'cnaf', lube: 'oil' }));
  assert.throws(() => FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', frac: 0.95 }));
  assert.throws(() => FT.calculate({ pn: 16, dn: 100, material: '8.8', gasket: 'cnaf', lube: 'oil', k: 0.5 }));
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
  for (const s of ['J-01', 'DN100', 'PN16', '8 × M16', '96 Nm', 'Dele', '2026-12-10']) assert.ok(txt.includes(s), s);
});

test('saturated steam temperature (IAPWS-IF97 reference points)', () => {
  near(FT.steamSatTemp({ bar: 1.01325, gauge: false }), 99.97, 0.02);
  near(FT.steamSatTemp({ bar: 10, gauge: false }), 179.88, 0.02);   // 1 MPa
  near(FT.steamSatTemp({ bar: 0, gauge: true }), 99.97, 0.02);
  near(FT.steamSatTemp({ bar: 10, gauge: true }), 184.1, 0.2);
  assert.throws(() => FT.steamSatTemp({ bar: 300, gauge: false }));
});

test('every bolt size has a thread pitch', () => {
  for (const t of Object.keys(FT.BOLTS)) assert.ok(FT.PITCH[t] > 0, t);
});

test('unit conversion factors', () => {
  near(100 * FT.CONV.NM_TO_FTLB, 73.76, 0.01);
  near(16 * FT.CONV.BAR_TO_PSI, 232.06, 0.01);
});
