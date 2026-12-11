/*
 * Flange Torque — calculation core.
 * Flange bolting: EN 1092-1 (steel flanges, PN designated), DN15–DN600, PN6–PN40.
 * Flange torque: BS EN 1591-1 torque-wrench formula (informative annex on tightening)
 *   T = F · (0.159·P + 0.577·μ·d2 + 0.5·μ·dn)
 *   F  = target bolt stress (fraction of bolt yield Rp0.2) × tensile stress area As
 *   P  = thread pitch, d2 = pitch diameter, dn = mean nut-face diameter (AF + hole) / 2
 *   μ  = friction coefficient for the lubricant (thread and nut face).
 * General bolts: VDI 2230 Part 1 assembly preload (90 % utilisation of Rp0.2 under
 *   tension + torsion) and tightening torque, with strengths from EN ISO 898-1
 *   (carbon/alloy steel) and EN ISO 3506-1 (stainless).
 * Works in a browser (window.FT) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  // Metric coarse bolts. d (mm), P pitch (ISO 261), As tensile stress area mm² (EN ISO 898-1),
  // s = across flats: EN ISO 4032 / 4014 / 4017 (current) and DIN 934 / 931 / 933 (older, still sold),
  // dh = clearance hole, medium series (EN 20273).
  var BOLT_ROWS = [
    // size  d   P     As     sISO sDIN  dh
    ['M3', 3, 0.5, 5.03, 5.5, 5.5, 3.4],
    ['M4', 4, 0.7, 8.78, 7, 7, 4.5],
    ['M5', 5, 0.8, 14.2, 8, 8, 5.5],
    ['M6', 6, 1.0, 20.1, 10, 10, 6.6],
    ['M8', 8, 1.25, 36.6, 13, 13, 9],
    ['M10', 10, 1.5, 58.0, 16, 17, 11],
    ['M12', 12, 1.75, 84.3, 18, 19, 13.5],
    ['M14', 14, 2.0, 115, 21, 22, 15.5],
    ['M16', 16, 2.0, 157, 24, 24, 17.5],
    ['M18', 18, 2.5, 192, 27, 27, 20],
    ['M20', 20, 2.5, 245, 30, 30, 22],
    ['M22', 22, 2.5, 303, 34, 32, 24],
    ['M24', 24, 3.0, 353, 36, 36, 26],
    ['M27', 27, 3.0, 459, 41, 41, 30],
    ['M30', 30, 3.5, 561, 46, 46, 33],
    ['M33', 33, 3.5, 694, 50, 50, 36],
    ['M36', 36, 4.0, 817, 55, 55, 39],
    ['M39', 39, 4.0, 976, 60, 60, 42],
    ['M42', 42, 4.5, 1121, 65, 65, 45],
    ['M45', 45, 4.5, 1306, 70, 70, 48],
    ['M48', 48, 5.0, 1473, 75, 75, 52]
  ];
  var BOLTS = {}, PITCH = {};
  BOLT_ROWS.forEach(function (r) {
    BOLTS[r[0]] = {
      d: r[1], P: r[2], As: r[3], s: r[4], sDin: r[5], dh: r[6],
      d2: r[1] - 0.649519 * r[2],          // pitch diameter (ISO 724)
      d3: r[1] - 1.226869 * r[2],          // minor diameter of the bolt
      af: r[4] === r[5] ? String(r[4]) : r[4] + ' (DIN ' + r[5] + ')'
    };
    PITCH[r[0]] = r[2];
  });

  // EN 1092-1 bolt-hole diameter for each thread used on flanges (mm)
  var FLANGE_HOLE = { M10: 11, M12: 14, M16: 18, M20: 22, M24: 26, M27: 30, M30: 33, M33: 36, M36: 39, M39: 42, M45: 48 };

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

  // Friction coefficient μ (thread and nut face) by lubricant: typical mid-range values
  // within the VDI 2230 friction classes. Use the lubricant maker's μ when it is given.
  var LUBES = {
    dry: { name: 'Dry / as received', mu: 0.16 },
    oil: { name: 'Light machine oil', mu: 0.14 },
    nickel: { name: 'Nickel anti-seize', mu: 0.13 },
    copper: { name: 'Copper anti-seize', mu: 0.12 },
    moly: { name: 'Moly (MoS₂) paste', mu: 0.08 }
  };

  // Property classes for general bolts: minimum Rp0.2 (MPa).
  // EN ISO 898-1 (8.8: 640 up to M16, 660 above) and EN ISO 3506-1 (stainless).
  var GRADES = {
    '8.8': { name: '8.8 steel', rp: function (d) { return d <= 16 ? 640 : 660; } },
    '10.9': { name: '10.9 steel', rp: function () { return 940; } },
    '12.9': { name: '12.9 steel', rp: function () { return 1100; } },
    'A2-50': { name: 'Stainless A2/A4-50', rp: function () { return 210; }, stainless: true },
    'A2-70': { name: 'Stainless A2/A4-70', rp: function () { return 450; }, stainless: true },
    'A4-80': { name: 'Stainless A2/A4-80', rp: function () { return 600; }, stainless: true }
  };
  var MU_CHOICES = [0.08, 0.10, 0.12, 0.14, 0.16, 0.20];

  /** EN 1591-1 / VDI 2230 thread torque for a bolt force F (N) → Nm. dn = mean nut-face diameter. */
  function torqueFor(F, b, mu, dn) {
    return F * (0.159 * b.P + 0.577 * mu * b.d2 + 0.5 * mu * dn) / 1000;
  }

  // Cross-pattern (star) tightening order, legacy sequence per ASME PCC-1 Table 4
  var SEQUENCES = {
    4: [1, 3, 2, 4],
    8: [1, 5, 3, 7, 2, 6, 4, 8],
    12: [1, 7, 4, 10, 2, 8, 5, 11, 3, 9, 6, 12],
    16: [1, 9, 5, 13, 3, 11, 7, 15, 2, 10, 6, 14, 4, 12, 8, 16],
    20: [1, 11, 6, 16, 3, 13, 8, 18, 5, 15, 10, 20, 2, 12, 7, 17, 4, 14, 9, 19]
  };

  var PASSES = [0.30, 0.60, 1.00];

  // Gasket makers' published torque tables for EN 1092-1 raised-face steel flanges (Nm per bolt).
  // Values copied as printed; a missing entry means the table gives no value for that size.
  function byDn(rows) {        // rows: { dn: { pn: Nm } } with shared values spread across PNs
    return rows;
  }
  var MAKER_TABLES = {
    gore: {
      name: 'Gore UPG Style 800 / GR sheet',
      maker: 'W. L. Gore & Associates',
      source: 'Gore torque table: EN raised face steel flange, ring gasket (UPG Style 800 / GR Sheet), Dec 2017',
      mu: 0.12,
      gaskets: ['ptfe'],
      notes: ['Well-lubricated bolts, grade 24CrMo5 (B7 equivalent) or better', 'Friction μ 0.12 (nut factor K 0.15)',
        'EN 1514-1 IBC gaskets, any thickness', 'Calculated for 40 bar maximum, generally 70 % of bolt yield', 'Installation to ASME PCC-1'],
      table: byDn((function () {
        var cols = [6, 10, 16, 25, 40], raw = {
          15: [25, 50, 50, 50, 50], 20: [25, 50, 50, 50, 50], 25: [25, 50, 50, 50, 50],
          32: [50, 120, 120, 120, 120], 40: [50, 120, 120, 120, 120], 50: [50, 120, 120, 120, 120],
          65: [65, 120, 120, 120, 120], 80: [120, 120, 120, 120, 120], 100: [120, 120, 120, 250, 250],
          125: [120, 120, 120, 430, 430], 150: [120, 250, 250, 430, 430], 200: [120, 250, 250, 430, 600],
          250: [120, 250, 430, 600, 800], 300: [250, 250, 430, 600, 800], 350: [250, 250, 430, 800, 1100],
          400: [250, 430, 600, 1100, 1500], 450: [250, 430, 600, 1100, 1500], 500: [250, 430, 800, 1100, 1800],
          600: [430, 600, 1100, 1500, 2900]
        }, out = {};
        Object.keys(raw).forEach(function (dn) { out[dn] = {}; cols.forEach(function (pn, i) { out[dn][pn] = raw[dn][i]; }); });
        return out;
      })())
    },
    klinger: {
      name: 'KLINGER flange gaskets (minimum)',
      maker: 'KLINGER',
      source: 'KLINGER Finland installation instructions (2020), minimum tightening torque, EN/DIN flanges',
      mu: 0.12,
      minimum: true,
      gaskets: ['cnaf', 'graphite', 'ptfe'],
      notes: ['Minimum torque, lubricated bolts, friction μ 0.12', 'Dry bolts (steel flange, 8.8 bolts only): × 1.5',
        '30 % / 60 % / 100 % cross pattern, then 100 % round until the nuts stop', 'Optional re-tighten within one day',
        'Blank where the table gives no value'],
      table: (function () {
        var t = {}, all = function (v) { return { 10: v, 16: v, 25: v, 40: v }; };
        [15, 20, 25].forEach(function (d) { t[d] = all(52); });
        [32, 40].forEach(function (d) { t[d] = all(101); });
        [50, 65, 80].forEach(function (d) { t[d] = all(120); });
        t[100] = { 10: 120, 16: 120, 25: 235, 40: 235 };
        t[125] = { 10: 141, 16: 141, 25: 404, 40: 404 };
        t[150] = { 10: 235, 16: 235, 25: 404, 40: 404 };
        t[200] = { 10: 235, 16: 235, 25: 404, 40: 587 };
        t[250] = { 16: 404, 25: 587, 40: 801 };
        t[300] = { 16: 404, 25: 801, 40: 1078 };
        t[350] = { 16: 404, 25: 801, 40: 1078 };
        t[400] = { 10: 404, 16: 587, 25: 1078 };
        t[450] = { 10: 404, 16: 587, 25: 1078 };
        t[500] = { 10: 404, 16: 808, 25: 1078 };
        t[600] = { 10: 587, 16: 1078 };
        return t;
      })()
    }
  };

  /** Gasket maker's tabulated torque for a flange, or null if the table has no value. */
  function makerTorque(maker, pn, dn) {
    var m = MAKER_TABLES[maker];
    if (!m) throw new Error('Unknown gasket maker table');
    var row = m.table[dn];
    return row && typeof row[pn] === 'number' ? row[pn] : null;
  }

  var CONV = { NM_TO_FTLB: 0.7375621, N_TO_LBF: 0.2248089, MPA_TO_PSI: 145.0377, BAR_TO_PSI: 14.50377, MM_TO_IN: 1 / 25.4 };

  function sizesFor(pn) {
    var t = FLANGES[pn];
    if (!t) return [];
    return Object.keys(t).map(Number).sort(function (a, b) { return a - b; });
  }

  /**
   * opts: { pn, dn, material, gasket, lube, frac (optional override 0..1), mu (optional override),
   *         torqueNm (optional: a gasket maker's torque to use instead of the calculation),
   *         torqueSource (label for that torque) }
   * Returns all results in SI (N, Nm, MPa, mm) plus warnings.
   */
  function calculate(opts) {
    var row = FLANGES[opts.pn] && FLANGES[opts.pn][opts.dn];
    if (!row) throw new Error('No EN 1092-1 data for DN' + opts.dn + ' PN' + opts.pn);
    var mat = MATERIALS[opts.material];
    var gas = GASKETS[opts.gasket];
    var lube = LUBES[opts.lube];
    if (!mat || !gas || !lube) throw new Error('Unknown material, gasket or lubricant');

    var given = typeof opts.torqueNm === 'number';
    var frac = typeof opts.frac === 'number' ? opts.frac : gas.frac;
    var mu = typeof opts.mu === 'number' ? opts.mu : lube.mu;
    if (!given && !(frac > 0 && frac <= 0.9)) throw new Error('Target bolt stress must be 1–90 % of yield');
    if (!(mu >= 0.04 && mu <= 0.30)) throw new Error('Friction μ must be between 0.04 and 0.30');
    if (given && !(opts.torqueNm > 0 && opts.torqueNm < 20000)) throw new Error('Enter the gasket maker’s torque in Nm');

    var bolt = BOLTS[row[1]];
    var count = row[0];
    var dn = (bolt.s + FLANGE_HOLE[row[1]]) / 2;   // mean nut-face diameter, mm
    var stress, preload, torque;
    if (given) {
      // Maker's torque: work back to the bolt load it gives with the lubricant actually used
      torque = opts.torqueNm;
      preload = torque / torqueFor(1, bolt, mu, dn);
      stress = preload / bolt.As;
      frac = stress / mat.yield;
    } else {
      stress = frac * mat.yield;                   // MPa
      preload = stress * bolt.As;                  // N per bolt
      torque = torqueFor(preload, bolt, mu, dn);   // Nm, EN 1591-1
    }
    var k = torque * 1000 / (preload * bolt.d);    // equivalent nut factor, for reference
    var warnings = [];
    if (given && frac > 0.9) {
      warnings.push('This torque loads ' + mat.name + ' bolts to ' + Math.round(frac * 100) +
        ' % of yield with this lubricant. Use stronger bolts or ask the gasket maker.');
    } else if (given && frac < 0.15) {
      warnings.push('This torque gives a low bolt load (' + Math.round(frac * 100) + ' % of yield). Check it is the right row of the chart.');
    }

    if (gas.hard && (opts.material === '5.6' || opts.material === 'A2-70')) {
      warnings.push('Low-strength bolts may not seat a ' + gas.name.toLowerCase() +
        ' gasket. Check the gasket maker’s minimum bolt load.');
    }
    if (!given && frac > 0.7) {
      warnings.push('Target above 70 % of yield risks bolt yielding and gasket crush.');
    }
    if (opts.dn === 65 && (opts.pn === 10 || opts.pn === 16 || opts.pn === 25 || opts.pn === 40)) {
      warnings.push('Older DIN DN65 flanges may have 4 bolts. Count the holes; torque per bolt stays the same.');
    }

    return {
      pn: opts.pn, dn: opts.dn, nps: NPS[opts.dn],
      count: count, thread: row[1], pcd: row[2], af: bolt.af, As: bolt.As, d: bolt.d,
      yield: mat.yield, frac: frac, mu: mu, k: k,
      source: given ? (opts.torqueSource || 'Gasket maker’s torque') : 'BS EN 1591-1 calculation',
      fromMaker: given,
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
      'Lubricant: ' + LUBES[extra.lube].name + ' (μ ' + r.mu.toFixed(2) + ')',
      'Torque source: ' + r.source,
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

  /**
   * General bolt torque by VDI 2230 Part 1 (the method behind the usual European torque tables).
   * opts: { size, grade, mu (thread = head friction), util (default 0.9 of Rp0.2), nut: 'iso' | 'din' }
   * Preload FM = ν·Rp0.2·As / √(1 + 3·[1.5·(d2/d0)·(P/(π·d2) + 1.155·μ)]²), d0 = (d2 + d3)/2
   * Torque  MA = FM·(0.16·P + 0.58·d2·μ + μ·DKm/2), DKm = (s + dh)/2
   */
  function boltTorque(opts) {
    var b = BOLTS[opts.size], g = GRADES[opts.grade];
    if (!b || !g) throw new Error('Unknown bolt size or grade');
    var mu = opts.mu, util = typeof opts.util === 'number' ? opts.util : 0.9;
    if (!(mu >= 0.04 && mu <= 0.30)) throw new Error('Friction μ must be between 0.04 and 0.30');
    if (!(util > 0 && util <= 0.9)) throw new Error('Utilisation must be up to 90 %');
    var s = opts.nut === 'din' ? b.sDin : b.s;
    var rp = g.rp(b.d);
    var d0 = (b.d2 + b.d3) / 2;
    var red = Math.sqrt(1 + 3 * Math.pow(1.5 * (b.d2 / d0) * (b.P / (Math.PI * b.d2) + 1.155 * mu), 2));
    var preload = util * rp * b.As / red;                                    // N
    var dkm = (s + b.dh) / 2;
    var torque = preload * (0.16 * b.P + 0.58 * b.d2 * mu + mu * dkm / 2) / 1000;   // Nm
    return { size: opts.size, grade: opts.grade, mu: mu, util: util, rp: rp, s: s, sIso: b.s, sDin: b.sDin,
      preload: preload, torque: torque, stainless: !!g.stainless };
  }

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
    PITCH: PITCH, steamSatTemp: steamSatTemp, GRADES: GRADES, MU_CHOICES: MU_CHOICES,
    FLANGE_HOLE: FLANGE_HOLE, boltTorque: boltTorque, MAKER_TABLES: MAKER_TABLES, makerTorque: makerTorque,
    BOLTS: BOLTS, FLANGES: FLANGES, NPS: NPS, MATERIALS: MATERIALS, GASKETS: GASKETS,
    LUBES: LUBES, SEQUENCES: SEQUENCES, CONV: CONV, ALIGNMENT: ALIGNMENT,
    sizesFor: sizesFor, calculate: calculate, handWrench: handWrench, hydraulic: hydraulic, record: record
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FT = api;
})(this);
