/*
 * Flange Torque — "Learn" topic library.
 * Practical notes written around the subject areas of ECITB Mechanical Joint Integrity
 * training (MJI10 hand torque, MJI18 hydraulic tensioning, MJI19 hydraulic torque):
 * hazards, isolation, dismantling, inspection, alignment, assembly, tightening, records.
 * Own wording. Not ECITB course material and not a substitute for training or site procedures.
 *
 * Block types: { h, items: [..] } bullet list · { h, table: [[label, value], ..] } ·
 *              { h, widget: 'bolts' | 'steam' | 'alignment' } · { note: '..' }
 */
(function (root) {
  'use strict';

  var TOPICS = [
    {
      id: 'safety', title: 'Safety & hazards', tag: 'All MJI units',
      intro: 'Most bolted-joint injuries come from energy that was not released or was released in the wrong direction.',
      blocks: [
        { h: 'Main hazards on steam joints', items: [
          'Residual pressure or steam trapped between valves, behind a blocked drain or in a dead leg.',
          'Hot condensate that flashes to steam as soon as the joint opens.',
          'Hot surfaces. Insulation and cladding hide how hot the pipe really is.',
          'Pipe springing apart, dropping or moving when the last bolts are removed.',
          'Pinch points between flange faces and between a reaction arm and its reaction point.',
          'Hydraulic oil at up to 700 bar. A pinhole jet can inject oil under the skin, and that is a medical emergency.',
          'Manual handling of heavy flanges, valves, spools and tools, and dropped objects when working at height.'
        ]},
        { h: 'Good habits', items: [
          'Work only under a permit to work that covers the joint, and read the risk assessment.',
          'Face shield and gloves when breaking a joint, plus the site PPE.',
          'Stand to the side, never in front of the gap, when cracking a flange open.',
          'Agree hand signals before using a hydraulic tool, with one person on the pump.',
          'If anything is not as the permit says, stop and speak to the permit holder.'
        ]}
      ]
    },
    {
      id: 'isolation', title: 'Isolation & proving zero', tag: 'Before breaking',
      intro: 'In the UK, HSE guidance HSG253 covers safe isolation of plant. Site rules set the level needed for each job.',
      blocks: [
        { h: 'Isolation methods (least to most secure)', table: [
          ['Single valve', 'Lowest security. Valve seats can pass.'],
          ['Double block', 'Two valves closed in series.'],
          ['Double block and bleed', 'Two valves with a vent or drain open between them, so a leak goes to the bleed and not to you.'],
          ['Positive isolation', 'Spade, spectacle blind or a removed spool. A physical break, the most secure.']
        ]},
        { h: 'Proving zero energy', items: [
          'Lock and tag the isolation valves, and fit your own lock if the site uses personal locks.',
          'Open vents and drains, and check that they actually flow. A blocked drain gives a false zero.',
          'Gauge reads zero, and the gauge itself is known to work.',
          'Line cool enough to handle, with no condensate left to flash.',
          'Slacken the bolts on the far side first, so anything trapped escapes away from you.'
        ]}
      ]
    },
    {
      id: 'bolts', title: 'Bolts, studs & nuts', tag: 'Inspection',
      intro: 'Check grade markings every time. A wrong-grade stud looks identical until it stretches.',
      blocks: [
        { h: 'Grade markings', table: [
          ['8.8 bolt / stud', 'Stamped 8.8. Nut stamped 8.'],
          ['ASTM A193 B7', 'Stud end stamped B7. Nut A194 2H, stamped 2H.'],
          ['ASTM A193 B16 (high temp)', 'Stamped B16. Nut as specified, often 2H, 4 or 7.'],
          ['Stainless', 'Stamped A2-70 or A4-80. Prone to galling, so always lubricate.']
        ]},
        { h: 'Sizes used on EN 1092-1 flanges', widget: 'bolts' },
        { h: 'Reject (scrap) the stud or nut if', items: [
          'It is stretched or necked (the thread pitch looks opened up, or a nut tightens part-way along).',
          'The nut will not run the working length by hand after cleaning.',
          'Threads are damaged, galled, flattened or corroded so they won’t clean up with a wire brush.',
          'It is bent, cracked, has no grade marking, or the grade is wrong.'
        ]},
        { h: 'Assembly points', items: [
          'At least one full thread showing past each nut, with roughly equal protrusion both sides.',
          'Lubricate the threads and the nut face that turns on the flange.',
          'Use through-hardened washers where the procedure or hydraulic tool calls for them.',
          'Hydraulic tensioning needs about one stud diameter of extra length for the tool.'
        ]}
      ]
    },
    {
      id: 'gaskets', title: 'Gaskets: choice & handling', tag: 'Inspection',
      intro: 'A gasket is a one-use item. Its type sets how much bolt load the joint needs.',
      blocks: [
        { h: 'Common types on steam work', table: [
          ['Spiral wound (graphite)', 'Higher pressures and temperatures. Needs the outer ring; inner ring per spec.'],
          ['Kammprofile', 'Grooved metal core with graphite facing. Good with heat cycling.'],
          ['Graphite sheet', 'Reinforced (tanged) graphite. Good on steam at moderate pressure.'],
          ['Fibre (CNAF)', 'Lower pressure and temperature. Check the grade’s steam rating.'],
          ['PTFE', 'Chemical duty. Creeps under heat and load, so it is generally not first choice on steam.']
        ]},
        { h: 'Handling and fitting', items: [
          'Store flat, dry and in the packet. Don’t hang them on pegs or bend them.',
          'Check type, size (DN), PN rating and material against the job sheet before fitting.',
          'Gasket bore must not stick into the pipe bore, and must be centred on the face.',
          'No grease, paste or tape on the gasket unless the maker allows it.',
          'Full-face flanges (often cast iron valves and pumps) take a full-face gasket. Use modest torque on cast iron.'
        ]}
      ]
    },
    {
      id: 'faces', title: 'Flange faces & alignment', tag: 'Inspection',
      intro: 'Most leaks come from the faces and alignment, not the torque figure.',
      blocks: [
        { h: 'Alignment limits before bolting', widget: 'alignment' },
        { note: 'Typical limits from ASME PCC-1 Appendix E. Your site procedure may be tighter. If the flanges won’t meet these by hand, don’t pull them together with the bolts. Report it, because the pipe stress stays in the joint.' },
        { h: 'Face finish', table: [
          ['Raised face B1 (EN 1092-1)', 'Ra 3.2–12.5 µm'],
          ['Spiral wound / Kammprofile', 'Ra 3.2–6.3 µm (typical maker advice)']
        ]},
        { h: 'Defects', items: [
          'Radial scores across the sealing face are the worst defect because they form a direct leak path.',
          'Marks running round the face are usually less serious.',
          'Steam cutting (eroded channels) means the face needs machining or replacement.',
          'Measure and record defects, and get an inspector’s decision before re-using a damaged face.'
        ]}
      ]
    },
    {
      id: 'handtools', title: 'Hand torque tools', tag: 'MJI10',
      intro: 'Torque accuracy is only as good as the wrench and how it is used.',
      blocks: [
        { h: 'Using a click-type wrench', items: [
          'Pick a wrench where the target sits between 20 % and 100 % of its scale (check it on the Tools tab).',
          'Pull slowly and steadily on the handle grip, at 90° to the wrench, and stop at the first click.',
          'Don’t use it to undo nuts, and don’t use it as a breaker bar.',
          'Extensions or crow’s-foot adaptors change the torque, so correct for them or don’t use them.',
          'Use a torque multiplier for large studs. Final torque = input × multiplier ratio.'
        ]},
        { h: 'Care and calibration', items: [
          'Wind a click wrench back to its lowest setting after use.',
          'ISO 6789 recommends recalibration every 12 months or 5,000 cycles, whichever comes first, and after any drop or overload.',
          'Check the calibration label is in date before each job.'
        ]}
      ]
    },
    {
      id: 'hydtorque', title: 'Hydraulic torque tools', tag: 'MJI19',
      intro: 'Big torque in a small package. The reaction force is as large as the torque.',
      blocks: [
        { h: 'Before use', items: [
          'Hoses, couplings and pump checked. Hoses rated for the pump’s maximum, usually 700 bar.',
          'Couplings fully engaged and pull-tested. Don’t run a pump with a half-made coupling.',
          'Pressure set with the tool off the nut, using the value from the Tools tab or the tool’s chart.',
          'Calibration certificate in date for the tool and the pump gauge.'
        ]},
        { h: 'During use', items: [
          'Reaction point is a solid nut or the flange, never a pipe, valve body, hose or gauge.',
          'Fingers out of the reaction zone. Keep hands on the tool body only where the maker says.',
          'Cycle until the nut stops turning at set pressure. That is the torque reached.',
          'If the tool tilts, slips or the reaction point moves: stop, release pressure, reposition.'
        ]},
        { h: 'After use', items: [
          'Release pressure before uncoupling, fit dust caps and coil hoses without kinks.',
          'Record the tool serial number and pump pressure on the joint record.'
        ]}
      ]
    },
    {
      id: 'tension', title: 'Hydraulic bolt tensioning', tag: 'MJI18',
      intro: 'A tensioner stretches the stud axially, with no friction or nut factor involved. The nut is then run down while the load is held.',
      blocks: [
        { h: 'Key ideas', items: [
          'Applied load is higher than the final (residual) load, because some load is lost as the nut beds in. This is called load transfer loss.',
          'The procedure gives the tool pressure, which already allows for that loss. Don’t use the residual figure as the pump setting.',
          '100 % tensioning: a tool on every stud, all pressurised together.',
          '50 % tensioning: tools on every other stud, done in two passes, then a check pass.',
          'Studs need extra length (about one diameter) above the nut for the tool to grip.'
        ]},
        { h: 'Safety', items: [
          'Never stand in line with the stud axis while it is under load. A failed stud can be ejected.',
          'Don’t exceed the tool’s maximum stroke. Watch the stroke indicator.',
          'Turn nuts down with the tommy bar only while pressure is held. Never put hands under the tool.'
        ]}
      ]
    },
    {
      id: 'steam', title: 'Steam quick reference', tag: 'Your job',
      intro: 'Saturated steam temperature for a given pressure, and points that matter on boiler hook-ups.',
      blocks: [
        { h: 'Saturation temperature', widget: 'steam' },
        { h: 'On boiler and steam main joints', items: [
          'The PN number is the rating at 20 °C. On steam it drops with temperature, so check EN 1092-1 tables for the material.',
          'Warm lines slowly and drain condensate first. Water hammer can blow a gasket on a sound joint.',
          'Joints can relax after the first heat-up. Re-torque hot only if the gasket maker and procedure allow it, at reduced pressure.',
          'Temporary rental hook-ups get made and broken often, so inspect the faces and studs every time.'
        ]}
      ]
    },
    {
      id: 'leaks', title: 'Leak troubleshooting', tag: 'Your job',
      intro: 'Read the leak before reaching for the spanner. Tightening a leaking joint under pressure is rarely allowed.',
      blocks: [
        { h: 'Symptom → likely cause', table: [
          ['Leaks at one spot', 'Uneven tightening, misalignment, or a face defect at that spot.'],
          ['Leaks all round on first test', 'Load too low, wrong gasket, or a dirty or damaged face.'],
          ['Leaks after heat-up or cool-down', 'Gasket relaxation or creep, or bolts that are too short or weak to hold load.'],
          ['Slow leak growing over weeks', 'Steam cutting, corrosion, or bolts losing preload.'],
          ['Gasket blown out', 'Pressure surge or water hammer, wrong or damaged gasket, very low bolt load.'],
          ['Gasket crushed or extruded', 'Over-torque or a target stress too high for the gasket type.']
        ]},
        { note: 'If you re-make a leaking joint, always fit a new gasket and inspect the faces and studs first.' }
      ]
    },
    {
      id: 'records', title: 'Joint records & tagging', tag: 'Verification',
      intro: 'If it isn’t recorded, the joint can’t be proven. Records also show the pattern when joints keep leaking.',
      blocks: [
        { h: 'Record for each joint', items: [
          'Joint ID or tag number, location and line or equipment.',
          'Flange size and rating, gasket type, and stud grade and size.',
          'Lubricant, target torque or pressure, and tool serial numbers with calibration dates.',
          'Who made it and when, who checked it, and the leak or service test result.'
        ]},
        { h: 'Tags', items: [
          'Tag the joint when it is broken, and update it when it is made and when it is tested.',
          'Tag colours and wording follow the site’s system, so ask before starting.'
        ]},
        { note: 'The Tools tab builds a joint record you can copy into a job sheet or message.' }
      ]
    },
    {
      id: 'glossary', title: 'Glossary', tag: 'Reference',
      intro: 'Common bolting terms.',
      blocks: [
        { table: [
          ['PN', 'Nominal pressure rating in bar at 20 °C (EN 1092-1).'],
          ['DN', 'Nominal size, roughly the bore in mm.'],
          ['PCD', 'Pitch circle diameter, the circle through the bolt-hole centres.'],
          ['AF', 'Across flats, the spanner or socket size.'],
          ['RF / FF', 'Raised face / full face flange.'],
          ['Preload', 'Tension in the bolt after tightening.'],
          ['Friction μ', 'Friction in the thread and under the nut. Set by the lubricant; it decides how much of the torque becomes bolt load.'],
          ['Nut factor (K)', 'Short form that lumps all friction together: T = K × F × d. The app shows the K equivalent to its BS EN 1591-1 result.'],
          ['Tensile stress area', 'Effective area of a threaded bolt used for stress.'],
          ['Yield (Rp0.2)', 'Stress where the bolt starts to stretch permanently.'],
          ['Relaxation / creep', 'Loss of bolt load over time, mostly as the gasket settles.'],
          ['Load transfer loss', 'Load lost when a tensioner is released and the nut beds in.'],
          ['DBB', 'Double block and bleed isolation.'],
          ['Spectacle blind', 'Plate with a solid half and an open half, swung to isolate.']
        ]}
      ]
    }
  ];

  var api = { TOPICS: TOPICS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LEARN = api;
})(this);
