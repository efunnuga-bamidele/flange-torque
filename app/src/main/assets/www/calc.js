/*
 * Flange Torque — calculation core.
 * Flange bolting: EN 1092-1 (steel flanges, PN designated), DN15–DN600, PN6–PN40.
 * Torque method: T = K · F · d   (short-form nut-factor method, as used with
 * EN 1591-4 / ASME PCC-1 assembly practice).
 *   F = target bolt stress (fraction of bolt yield Rp0.2) × tensile stress area As
 *   K = nut factor for the lubricant used, d = nominal bolt diameter.
 * Works in a browser (window.FT) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  // ISO 898-1 / ISO 724 tensile stress area As (mm²), ISO 4032 nut across-flats (mm)
  var BOLTS = {
    M10: { d: 10, As: 58.0, af: '16' },
    M12: { d: 12, As: 84.3, af: '18 (DIN 19)' },
    M16: { d: 16, As: 157, af: '24' },
    M20: { d: 20, As: 245, af: '30' },
    M24: { d: 24, As: 353, af: '36' },
    M27: { d: 27, As: 459, af: '41' },
    M30: { d: 30, As: 561, af: '46' },
    M33: { d: 33, As: 694, af: '50' },
    M36: { d: 36, As: 817, af: '55' },
    M39: { d: 39, As: 976, af: '60' },
    M45: { d: 45, As: 1306, af: '70' }
  };

  // EN 1092-1 bolting: [number of bolts, thread, bolt circle (PCD) mm]
  var FLANGES = {
    6: {
      15: [4, 'M10', 55], 20: [4, 'M10', 65], 25: [4, 'M10', 75], 32: [4, 'M12', 90],
      40: [4, 'M12', 100], 50: [4, 'M12', 110], 65: [4, 'M12', 130], 80: [4, 'M16', 150],
      100: [4, 'M16', 170], 125: [8, 'M16', 200], 150: [8, 'M16', 225], 200: [8, 'M16', 280],
      250: [12, 'M16', 335], 300: [12, 'M20', 395], 350: [12, 'M20', 445], 400: [16, 'M20', 495],
      450: [16, 'M20', 550], 500: [20, 'M20', 600], 600: [20, 'M24', 705]
    },
    10: {
      15: [4, 'M12', 65], 20: [4, 'M12', 75], 25: [4, 'M12', 85], 32: [4, 'M16', 100],
      40: [4, 'M16', 110], 50: [4, 'M16', 125], 65: [8, 'M16', 145], 80: [8, 'M16', 160],
      100: [8, 'M16', 180], 125: [8, 'M16', 210], 150: [8, 'M20', 240], 200: [8, 'M20', 295],
      250: [12, 'M20', 350], 300: [12, 'M20', 400], 350: [16, 'M20', 460], 400: [16, 'M24', 515],
      450: [20, 'M24', 565], 500: [20, 'M24', 620], 600: [20, 'M27', 725]
    },
    16: {
      15: [4, 'M12', 65], 20: [4, 'M12', 75], 25: [4, 'M12', 85], 32: [4, 'M16', 100],
      40: [4, 'M16', 110], 50: [4, 'M16', 125], 65: [8, 'M16', 145], 80: [8, 'M16', 160],
      100: [8, 'M16', 180], 125: [8, 'M16', 210], 150: [8, 'M20', 240], 200: [12, 'M20', 295],
      250: [12, 'M24', 355], 300: [12, 'M24', 410], 350: [16, 'M24', 470], 400: [16, 'M27', 525],
      450: [20, 'M27', 585], 500: [20, 'M30', 650], 600: [20, 'M33', 770]
    },
    25: {
      15: [4, 'M12', 65], 20: [4, 'M12', 75], 25: [4, 'M12', 85], 32: [4, 'M16', 100],
      40: [4, 'M16', 110], 50: [4, 'M16', 125], 65: [8, 'M16', 145], 80: [8, 'M16', 160],
      100: [8, 'M20', 190], 125: [8, 'M24', 220], 150: [8, 'M24', 250], 200: [12, 'M24', 310],
      250: [12, 'M27', 370], 300: [16, 'M27', 430], 350: [16, 'M30', 490], 400: [16, 'M33', 550],
      450: [20, 'M33', 600], 500: [20, 'M33', 660], 600: [20, 'M36', 770]
    },
    40: {
      15: [4, 'M12', 65], 20: [4, 'M12', 75], 25: [4, 'M12', 85], 32: [4, 'M16', 100],
      40: [4, 'M16', 110], 50: [4, 'M16', 125], 65: [8, 'M16', 145], 80: [8, 'M16', 160],
      100: [8, 'M20', 190], 125: [8, 'M24', 220], 150: [8, 'M24', 250], 200: [12, 'M27', 320],
      250: [12, 'M30', 385], 300: [16, 'M30', 450], 350: [16, 'M33', 510], 400: [16, 'M36', 585],
      450: [20, 'M36', 610], 500: [20, 'M39', 670], 600: [20, 'M45', 795]
    }
  };

  var NPS = {
    15: '½"', 20: '¾"', 25: '1"', 32: '1¼"', 40: '1½"', 50: '2"', 65: '2½"', 80: '3"',
    100: '4"', 125: '5"', 150: '6"', 200: '8"', 250: '10"', 300: '12"', 350: '14"',
    400: '16"', 450: '18"', 500: '20"', 600: '24"'
  };

  // Bolt materials: minimum yield Rp0.2 (MPa) for the sizes covered here
  var MATERIALS = {
    '5.6': { name: 'Carbon steel 5.6', yield: 300 },
    '8.8': { name: 'Carbon steel 8.8', yield: 640 },
    'B7': { name: 'ASTM A193 B7 / 42CrMo4', yield: 724 },
    'B16': { name: 'ASTM A193 B16 (high temp)', yield: 724 },
    'A2-70': { name: 'Stainless A2-70', yield: 450 },
    'A4-80': { name: 'Stainless A4-80', yield: 600 }
  };

  // Gasket types: typical starting target bolt stress (fraction of bolt yield)
  var GASKETS = {
    cnaf: { name: 'Fibre sheet (CNAF, e.g. Klingersil)', frac: 0.40, hard: false },
    graphite: { name: 'Graphite sheet (reinforced)', frac: 0.40, hard: false },
    ptfe: { name: 'PTFE (filled / expanded)', frac: 0.30, hard: false },
    kamm: { name: 'Kammprofile (graphite faced)', frac: 0.45, hard: true },
    spiral: { name: 'Spiral wound (graphite, with rings)', frac: 0.50, hard: true }
  };

  // Nut factor K by lubricant
  var LUBES = {
    dry: { name: 'Dry / as received', k: 0.20 },
    oil: { name: 'Light machine oil', k: 0.18 },
    nickel: { name: 'Nickel anti-seize', k: 0.16 },
    copper: { name: 'Copper anti-seize', k: 0.15 },
    moly: { name: 'Moly (MoS₂) paste', k: 0.12 }
  };

  // Cross-pattern (star) tightening order, legacy sequence per ASME PCC-1 Table 4
  var SEQUENCES = {
    4: [1, 3, 2, 4],
    8: [1, 5, 3, 7, 2, 6, 4, 8],
    12: [1, 7, 4, 10, 2, 8, 5, 11, 3, 9, 6, 12],
    16: [1, 9, 5, 13, 3, 11, 7, 15, 2, 10, 6, 14, 4, 12, 8, 16],
    20: [1, 11, 6, 16, 3, 13, 8, 18, 5, 15, 10, 20, 2, 12, 7, 17, 4, 14, 9, 19]
  };

  var PASSES = [0.30, 0.60, 1.00];

  var CONV = { NM_TO_FTLB: 0.7375621, N_TO_LBF: 0.2248089, MPA_TO_PSI: 145.0377, BAR_TO_PSI: 14.50377, MM_TO_IN: 1 / 25.4 };

  function sizesFor(pn) {
    var t = FLANGES[pn];
    if (!t) return [];
    return Object.keys(t).map(Number).sort(function (a, b) { return a - b; });
  }

  /**
   * opts: { pn, dn, material, gasket, lube, frac (optional override 0..1), k (optional override) }
   * Returns all results in SI (N, Nm, MPa, mm) plus warnings.
   */
  function calculate(opts) {
    var row = FLANGES[opts.pn] && FLANGES[opts.pn][opts.dn];
    if (!row) throw new Error('No EN 1092-1 data for DN' + opts.dn + ' PN' + opts.pn);
    var mat = MATERIALS[opts.material];
    var gas = GASKETS[opts.gasket];
    var lube = LUBES[opts.lube];
    if (!mat || !gas || !lube) throw new Error('Unknown material, gasket or lubricant');

    var frac = typeof opts.frac === 'number' ? opts.frac : gas.frac;
    var k = typeof opts.k === 'number' ? opts.k : lube.k;
    if (!(frac > 0 && frac <= 0.9)) throw new Error('Target bolt stress must be 1–90 % of yield');
    if (!(k >= 0.05 && k <= 0.35)) throw new Error('Nut factor K must be between 0.05 and 0.35');

    var bolt = BOLTS[row[1]];
    var count = row[0];
    var stress = frac * mat.yield;                 // MPa
    var preload = stress * bolt.As;                // N per bolt
    var torque = k * preload * bolt.d / 1000;      // Nm
    var warnings = [];

    if (gas.hard && (opts.material === '5.6' || opts.material === 'A2-70')) {
      warnings.push('Low-strength bolts may not seat a ' + gas.name.toLowerCase() +
        ' gasket. Check the gasket maker’s minimum bolt load.');
    }
    if (frac > 0.7) {
      warnings.push('Target above 70 % of yield risks bolt yielding and gasket crush.');
    }
    if (opts.dn === 65 && (opts.pn === 10 || opts.pn === 16 || opts.pn === 25 || opts.pn === 40)) {
      warnings.push('Older DIN DN65 flanges may have 4 bolts. Count the holes; torque per bolt stays the same.');
    }

    return {
      pn: opts.pn, dn: opts.dn, nps: NPS[opts.dn],
      count: count, thread: row[1], pcd: row[2], af: bolt.af, As: bolt.As, d: bolt.d,
      yield: mat.yield, frac: frac, k: k,
      stress: stress, preload: preload, totalLoad: preload * count, torque: torque,
      passes: PASSES.map(function (p) { return { pct: p * 100, torque: torque * p }; }),
      sequence: SEQUENCES[count] || null,
      maxPressureBar: opts.pn,
      warnings: warnings
    };
  }

  /**
   * Hand torque wrench check (ISO 6789: stated accuracy applies from 20 % to 100 % of range).
   * opts: { torqueNm, wrenchMaxNm }
   */
  function handWrench(opts) {
    if (!(opts.wrenchMaxNm > 0)) throw new Error('Enter the wrench maximum torque');
    var pct = (opts.torqueNm / opts.wrenchMaxNm) * 100;
    var warnings = [];
    if (pct > 100) warnings.push('Target is above this wrench’s range. Use a larger wrench or a multiplier.');
    else if (pct < 20) warnings.push('Target is below 20 % of the wrench range, where accuracy is not guaranteed. Use a smaller wrench.');
    return { pct: pct, ok: warnings.length === 0, warnings: warnings };
  }

  /**
   * Hydraulic torque wrench pump pressure, assuming the usual linear tool chart:
   *   pressure = torque × (max pressure / max torque).
   * opts: { torqueNm, toolMaxTorqueNm, toolMaxPressureBar }
   */
  function hydraulic(opts) {
    if (!(opts.toolMaxTorqueNm > 0) || !(opts.toolMaxPressureBar > 0)) {
      throw new Error('Enter the tool’s maximum torque and maximum pressure');
    }
    var perBar = opts.toolMaxTorqueNm / opts.toolMaxPressureBar;   // Nm per bar
    var pressure = opts.torqueNm / perBar;
    var pct = (opts.torqueNm / opts.toolMaxTorqueNm) * 100;
    var warnings = [];
    if (pct > 100) warnings.push('Target is above this tool’s maximum. Use a larger tool.');
    else if (pct < 20) warnings.push('Target is under 20 % of the tool’s range, where output is least accurate. A smaller tool is better.');
    return {
      perBar: perBar, pressureBar: pressure, pct: pct, warnings: warnings,
      passes: PASSES.map(function (p) { return { pct: p * 100, torque: opts.torqueNm * p, pressureBar: pressure * p }; })
    };
  }

  /** Plain-text joint record for a job sheet or message. */
  function record(r, extra) {
    extra = extra || {};
    var lines = [
      'FLANGE JOINT RECORD',
      'Joint ID: ' + (extra.jointId || '—'),
      'Date: ' + (extra.date || new Date().toISOString().slice(0, 10)),
      'Flange: DN' + r.dn + ' (' + r.nps + ') PN' + r.pn + ' EN 1092-1',
      'Bolting: ' + r.count + ' × ' + r.thread + ', ' + MATERIALS[extra.material].name,
      'Gasket: ' + GASKETS[extra.gasket].name,
      'Lubricant: ' + LUBES[extra.lube].name + ' (K ' + r.k.toFixed(2) + ')',
      'Target bolt stress: ' + Math.round(r.stress) + ' MPa (' + Math.round(r.frac * 100) + '% of yield)',
      'Final torque: ' + Math.round(r.torque) + ' Nm (' + Math.round(r.torque * CONV.NM_TO_FTLB) + ' ft·lbf)',
      'Passes: 30% / 60% / 100% star, then 100% check round'
    ];
    if (extra.hydraulic) {
      lines.push('Hydraulic tool: ' + (extra.toolId || '—') + ', pump ' + Math.round(extra.hydraulic.pressureBar) + ' bar');
    }
    if (extra.wrenchId) lines.push('Torque wrench: ' + extra.wrenchId);
    lines.push('Technician: ' + (extra.tech || '—'));
    return lines.join('\n');
  }

  // Typical flange alignment limits before bolting (ASME PCC-1 Appendix E guidance)
  var ALIGNMENT = [
    ['Centre-line (high/low) offset', 'within 1.5 mm'],
    ['Faces parallel (gap difference around the joint)', 'within 0.8 mm'],
    ['Bolt-hole rotation', 'within 3 mm'],
    ['Gap between faces before tightening', 'not more than 2 × gasket thickness'],
    ['Pull-up', 'faces should close by hand-tight bolting, not by forcing with high torque']
  ];

  // ISO 261 coarse thread pitch (mm)
  var PITCH = { M10: 1.5, M12: 1.75, M16: 2.0, M20: 2.5, M24: 3.0, M27: 3.0, M30: 3.5, M33: 3.5, M36: 4.0, M39: 4.0, M45: 4.5 };

  /**
   * Saturated steam temperature from pressure (IAPWS-IF97 region 4 backward equation).
   * opts: { bar, gauge (true = barg) } → °C. Valid 0.00611–220.64 bar absolute.
   */
  function steamSatTemp(opts) {
    var pAbsBar = opts.gauge ? opts.bar + 1.01325 : opts.bar;
    if (!(pAbsBar >= 0.00611 && pAbsBar <= 220.64)) throw new Error('Pressure is outside the steam table range');
    var n = [1167.0521452767, -724213.16703206, -17.073846940092, 12020.82470247, -3232555.0322333,
      14.91510861353, -4823.2657361591, 405113.40542057, -0.23855557567849, 650.17534844798];
    var beta = Math.pow(pAbsBar / 10, 0.25);              // p in MPa
    var E = beta * beta + n[2] * beta + n[5];
    var F = n[0] * beta * beta + n[3] * beta + n[6];
    var G = n[1] * beta * beta + n[4] * beta + n[7];
    var D = 2 * G / (-F - Math.sqrt(F * F - 4 * E * G));
    var T = (n[9] + D - Math.sqrt((n[9] + D) * (n[9] + D) - 4 * (n[8] + n[9] * D))) / 2;
    return T - 273.15;
  }

  var api = {
    PITCH: PITCH, steamSatTemp: steamSatTemp,
    BOLTS: BOLTS, FLANGES: FLANGES, NPS: NPS, MATERIALS: MATERIALS, GASKETS: GASKETS,
    LUBES: LUBES, SEQUENCES: SEQUENCES, CONV: CONV, ALIGNMENT: ALIGNMENT,
    sizesFor: sizesFor, calculate: calculate, handWrench: handWrench, hydraulic: hydraulic, record: record
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FT = api;
})(this);
