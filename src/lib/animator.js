/* SpineSafe Pro v4 — Dedicated 60fps Biomechanical Form Animation Engine (Canvas 2D) */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }

  function interpPose(p1, p2, t) {
    const out = {};
    for (const k of Object.keys(p1)) {
      if (Array.isArray(p1[k])) {
        out[k] = [lerp(p1[k][0], p2[k][0], t), lerp(p1[k][1], p2[k][1], t)];
      } else {
        out[k] = lerp(p1[k], p2[k], t);
      }
    }
    return out;
  }

  // Stage coordinates: 360 x 210
  // Joints: head, neck, hip, lSh, lEl, lHa, rSh, rEl, rHa, lKn, lFt, rKn, rFt
  const ANIMATIONS = {
    /* ============ WARM-UP & COOLDOWN ============ */
    bike: {
      duration: 1.35,
      mode: 'cycleBike',
      phases: ['Smooth pedaling — slight forward lean', 'Lumbar facets open & zero impact', 'Steady cadence — glutes & legs driving', 'Keep torso relaxed, no back arch'],
      prop: 'bikeProp',
      highlight: ['hip', 'rKn', 'rFt'],
      spineGuide: true,
      poseA: { head: [194, 46], neck: [182, 64], hip: [152, 108], lSh: [182, 70], lEl: [208, 84], lHa: [232, 78], rSh: [186, 70], rEl: [212, 84], rHa: [236, 78], lKn: [190, 118], lFt: [196, 152], rKn: [190, 138], rFt: [212, 162] },
      poseB: { head: [194, 46], neck: [182, 64], hip: [152, 108], lSh: [182, 70], lEl: [208, 84], lHa: [232, 78], rSh: [186, 70], rEl: [212, 84], rHa: [236, 78], lKn: [190, 138], lFt: [212, 162], rKn: [190, 118], rFt: [196, 152] }
    },
    catCamel: {
      duration: 3.8,
      spineCurveMax: -24, // Smooth upward Cat arch ONLY — returns strictly flat (no lumbar sag!)
      phases: ['Neutral flat spine (tabletop)', 'Round upper & lower back gently up', 'Hold gentle Cat stretch', 'Return strictly to FLAT (do NOT sag!)'],
      prop: 'mat',
      highlight: ['neck', 'hip'],
      spineGuide: true,
      poseA: { head: [242, 108], neck: [220, 114], hip: [146, 114], lSh: [216, 118], lEl: [216, 146], lHa: [216, 172], rSh: [220, 118], rEl: [220, 146], rHa: [220, 172], lKn: [146, 170], lFt: [110, 172], rKn: [150, 170], rFt: [114, 172] },
      poseB: { head: [236, 126], neck: [216, 114], hip: [148, 114], lSh: [216, 118], lEl: [216, 146], lHa: [216, 172], rSh: [220, 118], rEl: [220, 146], rHa: [220, 172], lKn: [146, 170], lFt: [110, 172], rKn: [150, 170], rFt: [114, 172] }
    },
    hipFlexor: {
      duration: 4.0,
      phases: ['Half-kneeling — squeeze back glute', 'Shift hips 5cm forward (NO back arch)', 'Feel stretch in front of hip & thigh', 'Keep ribs stacked directly over pelvis'],
      prop: 'mat',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [174, 52], neck: [174, 70], hip: [174, 124], lSh: [172, 76], lEl: [172, 104], lHa: [174, 124], rSh: [176, 76], rEl: [176, 104], rHa: [178, 124], lKn: [218, 128], lFt: [218, 172], rKn: [172, 172], rFt: [130, 172] },
      poseB: { head: [194, 54], neck: [194, 72], hip: [194, 126], lSh: [192, 78], lEl: [192, 106], lHa: [194, 126], rSh: [196, 78], rEl: [196, 106], rHa: [198, 126], lKn: [232, 130], lFt: [222, 172], rKn: [168, 172], rFt: [126, 172] }
    },
    openBook: {
      duration: 4.0,
      phases: ['Side-lying — knees locked together', 'Open top arm across chest like a book', 'Rotate UPPER back only (knees stay down)', 'Return arm smoothly to start'],
      prop: 'mat',
      highlight: ['neck', 'rSh', 'rHa'],
      spineGuide: true,
      poseA: { head: [116, 140], neck: [138, 144], hip: [204, 146], lSh: [142, 148], lEl: [126, 162], lHa: [108, 168], rSh: [142, 140], rEl: [126, 156], rHa: [108, 164], lKn: [238, 120], lFt: [256, 152], rKn: [236, 124], rFt: [254, 154] },
      poseB: { head: [118, 136], neck: [138, 144], hip: [204, 146], lSh: [142, 148], lEl: [126, 162], lHa: [108, 168], rSh: [144, 134], rEl: [176, 104], rHa: [210, 86], lKn: [238, 120], lFt: [256, 152], rKn: [236, 124], rFt: [254, 154] }
    },
    deadBug: {
      duration: 4.0,
      phases: ['Press lower back FLAT into mat', 'Extend opposite arm & leg slowly', 'Stop before lower back lifts off mat', 'Return & switch sides with exhale'],
      prop: 'mat',
      highlight: ['hip', 'lHa', 'rFt'],
      spineGuide: true,
      poseA: { head: [104, 160], neck: [124, 166], hip: [192, 166], lSh: [130, 164], lEl: [130, 134], lHa: [130, 104], rSh: [134, 164], rEl: [134, 134], rHa: [134, 104], lKn: [196, 124], lFt: [232, 124], rKn: [200, 124], rFt: [236, 124] },
      poseB: { head: [104, 160], neck: [124, 166], hip: [192, 166], lSh: [130, 164], lEl: [98, 152], lHa: [68, 146], rSh: [134, 164], rEl: [134, 134], rHa: [134, 104], lKn: [196, 124], lFt: [232, 124], rKn: [236, 152], rFt: [278, 158] }
    },
    gluteBridge: {
      duration: 3.4,
      phases: ['Feet flat — brace abs gently', 'Drive through heels, squeeze glutes', 'Hold straight line (NO lumbar arch!)', 'Lower hips with full control'],
      prop: 'mat',
      highlight: ['hip', 'lKn'],
      spineGuide: true,
      poseA: { head: [98, 160], neck: [118, 164], hip: [192, 166], lSh: [124, 166], lEl: [154, 168], lHa: [186, 170], rSh: [122, 164], rEl: [152, 166], rHa: [184, 168], lKn: [232, 122], lFt: [262, 170], rKn: [236, 124], rFt: [266, 170] },
      poseB: { head: [98, 160], neck: [118, 164], hip: [190, 128], lSh: [124, 166], lEl: [156, 168], lHa: [192, 170], rSh: [122, 164], rEl: [154, 166], rHa: [190, 168], lKn: [236, 110], lFt: [262, 170], rKn: [240, 112], rFt: [266, 170] }
    },
    birdDog: {
      duration: 4.0,
      phases: ['Tabletop — lock abs & flat spine', 'Push heel STRAIGHT BACK (not up!)', 'Hold 3s — torso completely still', 'Return gently and switch sides'],
      prop: 'mat',
      highlight: ['hip', 'rHa', 'lFt'],
      spineGuide: true,
      poseA: { head: [238, 108], neck: [218, 114], hip: [148, 116], lSh: [214, 118], lEl: [214, 146], lHa: [214, 172], rSh: [218, 118], rEl: [218, 146], rHa: [218, 172], lKn: [148, 170], lFt: [112, 172], rKn: [152, 170], rFt: [116, 172] },
      poseB: { head: [238, 108], neck: [218, 114], hip: [148, 116], lSh: [214, 118], lEl: [214, 146], lHa: [214, 172], rSh: [218, 114], rEl: [252, 110], rHa: [286, 108], lKn: [112, 116], lFt: [74, 116], rKn: [152, 170], rFt: [116, 172] }
    },
    cooldown9090: {
      duration: 4.6,
      phases: ['Calves on bench (90° hips & knees)', 'Inhale slowly into belly (4 sec)', 'Long exhale (6 sec) — melt tension', 'Decompresses right lower back facet'],
      prop: 'bench9090',
      highlight: ['hip'],
      spineGuide: true,
      poseA: { head: [96, 162], neck: [116, 166], hip: [188, 166], lSh: [124, 166], lEl: [152, 168], lHa: [176, 156], rSh: [126, 164], rEl: [154, 166], rHa: [178, 154], lKn: [194, 116], lFt: [254, 118], rKn: [198, 118], rFt: [258, 120] },
      poseB: { head: [96, 162], neck: [116, 166], hip: [188, 166], lSh: [124, 166], lEl: [152, 168], lHa: [176, 148], rSh: [126, 164], rEl: [154, 166], rHa: [178, 146], lKn: [194, 116], lFt: [254, 118], rKn: [198, 118], rFt: [258, 120] }
    },

    /* ============ DAY 1 — UPPER A ============ */
    machineChestRow: {
      duration: 3.2,
      phases: ['Chest glued to front pad — 0 back load', 'Pull handles back, elbows close to ribs', 'Squeeze shoulder blades 1s (no torso sway)', 'Return arms forward slowly (2s)'],
      prop: 'chestRowMachine',
      highlight: ['rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [178, 56], neck: [174, 74], hip: [164, 128], lSh: [174, 80], lEl: [204, 86], lHa: [236, 86], rSh: [178, 82], rEl: [208, 88], rHa: [240, 88], lKn: [208, 134], lFt: [206, 178], rKn: [212, 136], rFt: [210, 178] },
      poseB: { head: [178, 56], neck: [174, 74], hip: [164, 128], lSh: [174, 80], lEl: [144, 96], lHa: [176, 98], rSh: [178, 82], rEl: [148, 98], rHa: [180, 100], lKn: [208, 134], lFt: [206, 178], rKn: [212, 136], rFt: [210, 178] }
    },
    inclinePress: {
      duration: 3.2,
      phases: ['30° bench — back flat & feet planted', 'Lower dumbbells at 45° elbow angle', 'Press up smoothly with exhale', 'Never arch lower back off bench!'],
      prop: 'inclineBenchPress',
      highlight: ['rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [130, 74], neck: [142, 90], hip: [188, 134], lSh: [148, 96], lEl: [138, 122], lHa: [154, 102], rSh: [152, 98], rEl: [142, 124], rHa: [158, 104], lKn: [228, 138], lFt: [240, 176], rKn: [232, 140], rFt: [244, 176] },
      poseB: { head: [130, 74], neck: [142, 90], hip: [188, 134], lSh: [148, 96], lEl: [156, 72], lHa: [162, 46], rSh: [152, 98], rEl: [160, 74], rHa: [166, 48], lKn: [228, 138], lFt: [240, 176], rKn: [232, 140], rFt: [244, 176] }
    },
    latPulldown: {
      duration: 3.2,
      phases: ['Neutral grip — torso upright (NO lean back)', 'Drive elbows down to upper chest', 'Squeeze lats 1s — spine stays vertical', 'Control bar smoothly back up'],
      prop: 'latMachine',
      highlight: ['lSh', 'rSh', 'lEl', 'rEl'],
      spineGuide: true,
      poseA: { head: [180, 74], neck: [180, 92], hip: [180, 140], lSh: [162, 98], lEl: [152, 66], lHa: [154, 36], rSh: [198, 98], rEl: [208, 66], rHa: [206, 36], lKn: [160, 144], lFt: [160, 178], rKn: [200, 144], rFt: [200, 178] },
      poseB: { head: [180, 76], neck: [180, 94], hip: [180, 140], lSh: [162, 100], lEl: [146, 124], lHa: [154, 94], rSh: [198, 100], rEl: [214, 124], rHa: [206, 94], lKn: [160, 144], lFt: [160, 178], rKn: [200, 144], rFt: [200, 178] }
    },
    machineChestPress: {
      duration: 3.0,
      phases: ['Back flat on seat pad — handles at chest', 'Press handles smoothly straight forward', 'Squeeze chest without lifting lower back', 'Control back to chest level (2s)'],
      prop: 'chestPressMachine',
      highlight: ['rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [142, 54], neck: [144, 72], hip: [150, 128], lSh: [146, 80], lEl: [130, 100], lHa: [162, 92], rSh: [150, 82], rEl: [134, 102], rHa: [166, 94], lKn: [196, 134], lFt: [198, 178], rKn: [200, 136], rFt: [202, 178] },
      poseB: { head: [142, 54], neck: [144, 72], hip: [150, 128], lSh: [146, 80], lEl: [184, 86], lHa: [224, 86], rSh: [150, 82], rEl: [188, 88], rHa: [228, 88], lKn: [196, 134], lFt: [198, 178], rKn: [200, 136], rFt: [202, 178] }
    },
    facePull: {
      duration: 3.0,
      phases: ['Rope at forehead height — ribs down', 'Pull rope to ears & pull hands apart', 'Squeeze rear delts 2s — no back arch', 'Extend arms forward with control'],
      prop: 'highCable',
      highlight: ['neck', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [214, 46], neck: [214, 64], hip: [214, 114], lSh: [210, 70], lEl: [176, 66], lHa: [144, 60], rSh: [218, 70], rEl: [182, 68], rHa: [150, 62], lKn: [204, 146], lFt: [198, 178], rKn: [222, 146], rFt: [226, 178] },
      poseB: { head: [214, 46], neck: [214, 64], hip: [214, 114], lSh: [210, 70], lEl: [232, 62], lHa: [210, 50], rSh: [218, 70], rEl: [238, 64], rHa: [216, 52], lKn: [204, 146], lFt: [198, 178], rKn: [222, 146], rFt: [226, 178] }
    },
    pallofPress: {
      duration: 3.4,
      phases: ['Stand side-on to cable — handle at chest', 'Press hands STRAIGHT out (resist twist)', 'Hold 2s — core locked, spine vertical', 'Pull handle smoothly back to sternum'],
      prop: 'pallofCable',
      highlight: ['hip', 'rHa'],
      spineGuide: true,
      poseA: { head: [202, 42], neck: [202, 60], hip: [202, 112], lSh: [190, 66], lEl: [184, 92], lHa: [202, 88], rSh: [214, 66], rEl: [218, 92], rHa: [206, 88], lKn: [192, 146], lFt: [186, 178], rKn: [214, 146], rFt: [220, 178] },
      poseB: { head: [202, 42], neck: [202, 60], hip: [202, 112], lSh: [190, 66], lEl: [216, 84], lHa: [248, 88], rSh: [214, 66], rEl: [226, 84], rHa: [252, 88], lKn: [192, 146], lFt: [186, 178], rKn: [214, 146], rFt: [220, 178] }
    },

    /* ============ DAY 2 — LOWER A ============ */
    legPress: {
      duration: 3.4,
      phases: ['Hips & lower back GLUED to pad', 'Lower sled to ~90° knee bend', 'STOP before hips curl off pad!', 'Drive smoothly through mid-foot/heels'],
      prop: 'legPressMachine',
      highlight: ['lKn', 'rKn', 'hip'],
      spineGuide: true,
      poseA: { head: [104, 106], neck: [120, 120], hip: [160, 150], lSh: [126, 124], lEl: [144, 144], lHa: [160, 154], rSh: [128, 126], rEl: [146, 146], rHa: [162, 156], lKn: [184, 112], lFt: [222, 92], rKn: [188, 114], rFt: [226, 94] },
      poseB: { head: [104, 106], neck: [120, 120], hip: [160, 150], lSh: [126, 124], lEl: [144, 144], lHa: [160, 154], rSh: [128, 126], rEl: [146, 146], rHa: [162, 156], lKn: [210, 114], lFt: [256, 74], rKn: [214, 116], rFt: [260, 76] }
    },
    splitSquat: {
      duration: 3.4,
      phases: ['Rear foot on bench — slight 10° lean', 'Drop back knee straight down smoothly', 'Neutral spine — zero lumbar hyperextension', 'Drive up through front heel & glute'],
      prop: 'splitBench',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [204, 42], neck: [202, 60], hip: [196, 112], lSh: [198, 66], lEl: [198, 96], lHa: [198, 126], rSh: [204, 66], rEl: [204, 96], rHa: [204, 126], lKn: [166, 138], lFt: [134, 136], rKn: [208, 146], rFt: [212, 178] },
      poseB: { head: [210, 68], neck: [204, 86], hip: [190, 136], lSh: [200, 92], lEl: [200, 122], lHa: [200, 150], rSh: [206, 92], rEl: [206, 122], rHa: [206, 150], lKn: [164, 162], lFt: [134, 136], rKn: [222, 140], rFt: [212, 178] }
    },
    seatedLegCurl: {
      duration: 3.2,
      phases: ['Seated upright — lap pad locked down', 'Curl heels down under the seat', 'Squeeze hamstrings 1s (0 lumbar arch!)', 'Control back up slowly (3 sec)'],
      prop: 'seatedLegMachine',
      highlight: ['lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [248, 130], rKn: [204, 130], rFt: [252, 132] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [184, 174], rKn: [204, 130], rFt: [188, 176] }
    },
    legExt: {
      duration: 3.0,
      phases: ['Back flat on seat — grip side handles', 'Extend knees smoothly to straight', 'Hold quad squeeze 1–2s at top', 'Lower with full control'],
      prop: 'seatedLegMachine',
      highlight: ['lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [194, 174], rKn: [204, 130], rFt: [198, 176] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [250, 124], rKn: [204, 130], rFt: [254, 126] }
    },
    rkcPlank: {
      duration: 3.6,
      phases: ['Forearms on mat — straight body line', 'Tuck pelvis & squeeze glutes HARD', 'Do NOT let lower back sag down!', 'Short controlled breaths under tension'],
      prop: 'mat',
      highlight: ['hip', 'neck'],
      spineGuide: true,
      poseA: { head: [248, 116], neck: [230, 122], hip: [162, 134], lSh: [226, 128], lEl: [226, 168], lHa: [256, 168], rSh: [230, 128], rEl: [230, 168], rHa: [260, 168], lKn: [118, 152], lFt: [84, 170], rKn: [122, 152], rFt: [88, 170] },
      poseB: { head: [248, 114], neck: [230, 120], hip: [162, 128], lSh: [226, 126], lEl: [226, 168], lHa: [256, 168], rSh: [230, 126], rEl: [230, 168], rHa: [260, 168], lKn: [118, 150], lFt: [84, 170], rKn: [122, 150], rFt: [88, 170] }
    },
    inclineWalk: {
      duration: 1.4,
      phases: ['6–8% treadmill incline — hands free', 'Slight natural lean uphill (opens facets!)', 'Brisk smooth stride — glutes engaged', 'Switch to Bike if back ever tightens'],
      prop: 'treadmillIncline',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [184, 38], neck: [178, 56], hip: [168, 104], lSh: [174, 62], lEl: [158, 86], lHa: [148, 102], rSh: [182, 62], rEl: [198, 84], rHa: [212, 98], lKn: [148, 138], lFt: [130, 170], rKn: [188, 130], rFt: [204, 156] },
      poseB: { head: [184, 36], neck: [178, 54], hip: [168, 102], lSh: [174, 60], lEl: [196, 82], lHa: [210, 96], rSh: [182, 60], rEl: [156, 86], rHa: [146, 102], lKn: [188, 130], lFt: [204, 156], rKn: [148, 138], rFt: [130, 170] }
    },

    /* ============ DAY 3 — SHOULDERS & ARMS ============ */
    shoulderPress: {
      duration: 3.0,
      phases: ['Back glued to seat — ribs tucked down', 'Press handles smoothly overhead', 'Zero arching in lower back!', 'Lower with control to ear level'],
      prop: 'seatDB',
      highlight: ['lSh', 'rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [136, 94], lHa: [138, 66], rSh: [198, 86], rEl: [224, 94], rHa: [222, 66], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [156, 56], lHa: [162, 28], rSh: [198, 86], rEl: [204, 56], rHa: [198, 28], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    lateralRaise: {
      duration: 3.0,
      phases: ['Seated upright — back supported', 'Raise dumbbells out to shoulder height', 'Pause 1s at top — no torso swing', 'Lower slowly (2s)'],
      prop: 'seatDB',
      highlight: ['lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [152, 114], lHa: [148, 138], rSh: [198, 86], rEl: [208, 114], rHa: [212, 138], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [128, 88], lHa: [98, 88], rSh: [198, 86], rEl: [232, 88], rHa: [262, 88], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    inclineDbCurl: {
      duration: 3.0,
      phases: ['60° incline bench — back glued to pad', 'Elbows stay pointed straight down', 'Curl dumbbells cleanly to shoulders', 'Lower fully with zero body swing'],
      prop: 'inclineBenchPress',
      highlight: ['rEl', 'rHa'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [144, 78], hip: [176, 130], lSh: [148, 86], lEl: [146, 120], lHa: [148, 152], rSh: [152, 88], rEl: [150, 122], rHa: [152, 154], lKn: [218, 136], lFt: [226, 178], rKn: [222, 138], rFt: [230, 178] },
      poseB: { head: [134, 62], neck: [144, 78], hip: [176, 130], lSh: [148, 86], lEl: [150, 120], lHa: [178, 96], rSh: [152, 88], rEl: [154, 122], rHa: [182, 98], lKn: [218, 136], lFt: [226, 178], rKn: [222, 138], rFt: [230, 178] }
    },
    tricepPush: {
      duration: 2.6,
      phases: ['Elbows pinned to ribs — ribs down', 'Push rope down & spread ends apart', 'Squeeze triceps 1s at bottom', 'Control elbows still on way up'],
      prop: 'tricepCable',
      highlight: ['lEl', 'rEl'],
      spineGuide: true,
      poseA: { head: [208, 44], neck: [208, 62], hip: [208, 114], lSh: [206, 68], lEl: [202, 96], lHa: [174, 84], rSh: [210, 68], rEl: [206, 96], rHa: [178, 84], lKn: [202, 146], lFt: [198, 178], rKn: [214, 146], rFt: [216, 178] },
      poseB: { head: [208, 44], neck: [208, 62], hip: [208, 114], lSh: [206, 68], lEl: [202, 96], lHa: [198, 130], rSh: [210, 68], rEl: [206, 96], rHa: [202, 130], lKn: [202, 146], lFt: [198, 178], rKn: [214, 146], rFt: [216, 178] }
    },
    seatedHammerCurl: {
      duration: 2.8,
      phases: ['Seated upright — neutral palms facing in', 'Curl dumbbells up keeping elbows still', 'Zero lower back rocking', 'Lower slowly (2s)'],
      prop: 'uprightBenchDB',
      highlight: ['rEl', 'rHa'],
      spineGuide: true,
      poseA: { head: [148, 54], neck: [148, 72], hip: [152, 128], lSh: [148, 80], lEl: [150, 114], lHa: [152, 144], rSh: [152, 82], rEl: [154, 116], rHa: [156, 146], lKn: [196, 134], lFt: [198, 178], rKn: [200, 136], rFt: [202, 178] },
      poseB: { head: [148, 54], neck: [148, 72], hip: [152, 128], lSh: [148, 80], lEl: [152, 114], lHa: [180, 92], rSh: [152, 82], rEl: [156, 116], rHa: [184, 94], lKn: [196, 134], lFt: [198, 178], rKn: [200, 136], rFt: [202, 178] }
    },
    skullcrusher: {
      duration: 3.0,
      phases: ['Feet UP on bench — lower back 100% flat', 'Hinge elbows ONLY toward ears', 'Extend smoothly to straight arms', 'Upper arms & spine stay locked'],
      prop: 'flatBenchFeetUp',
      highlight: ['rEl', 'rHa'],
      spineGuide: true,
      poseA: { head: [106, 126], neck: [126, 132], hip: [194, 134], lSh: [132, 132], lEl: [132, 98], lHa: [132, 64], rSh: [136, 130], rEl: [136, 96], rHa: [136, 62], lKn: [226, 98], lFt: [252, 134], rKn: [230, 100], rFt: [256, 134] },
      poseB: { head: [106, 126], neck: [126, 132], hip: [194, 134], lSh: [132, 132], lEl: [128, 98], lHa: [102, 114], rSh: [136, 130], rEl: [132, 96], rHa: [106, 112], lKn: [226, 98], lFt: [252, 134], rKn: [230, 100], rFt: [256, 134] }
    },

    /* ============ DAY 4 — UPPER B ============ */
    singleArmDbRow: {
      duration: 3.2,
      phases: ['1 hand & 1 knee on flat bench — flat back!', 'Pull dumbbell back toward your HIP', 'Squeeze lat 1s — zero torso twist', 'Lower arm straight down slowly'],
      prop: 'flatBenchOneArmRow',
      highlight: ['rSh', 'rEl', 'hip'],
      spineGuide: true,
      poseA: { head: [240, 82], neck: [220, 90], hip: [152, 94], lSh: [216, 94], lEl: [216, 116], lHa: [216, 136], rSh: [218, 96], rEl: [214, 130], rHa: [212, 162], lKn: [152, 136], lFt: [116, 136], rKn: [140, 140], rFt: [130, 178] },
      poseB: { head: [240, 82], neck: [220, 90], hip: [152, 94], lSh: [216, 94], lEl: [216, 116], lHa: [216, 136], rSh: [218, 96], rEl: [184, 84], rHa: [182, 112], lKn: [152, 136], lFt: [116, 136], rKn: [140, 140], rFt: [130, 178] }
    },
    assistedPullup: {
      duration: 3.2,
      phases: ['Knees on assist pad — grip overhead bar', 'Pull chest UP toward bar (core braced)', 'Pause at top — zero lower back arch', 'Lower smoothly to full stretch'],
      prop: 'assistedPullupMachine',
      highlight: ['lSh', 'rSh', 'lEl', 'rEl'],
      spineGuide: true,
      poseA: { head: [180, 74], neck: [180, 90], hip: [180, 134], lSh: [164, 94], lEl: [152, 62], lHa: [144, 30], rSh: [196, 94], rEl: [208, 62], rHa: [216, 30], lKn: [168, 162], lFt: [164, 166], rKn: [192, 162], rFt: [196, 166] },
      poseB: { head: [180, 36], neck: [180, 52], hip: [180, 96], lSh: [164, 56], lEl: [142, 76], lHa: [144, 30], rSh: [196, 56], rEl: [218, 76], rHa: [216, 30], lKn: [168, 124], lFt: [164, 128], rKn: [192, 124], rFt: [196, 128] }
    },
    pecDeck: {
      duration: 3.0,
      phases: ['Back glued to pad — grip vertical arms', 'Bring pads together in front of chest', 'Squeeze pecs 1s — no back arch', 'Open wide with slow control'],
      prop: 'pecDeckMachine',
      highlight: ['lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [122, 92], lHa: [116, 70], rSh: [198, 86], rEl: [238, 92], rHa: [244, 70], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [160, 96], lHa: [174, 80], rSh: [198, 86], rEl: [200, 96], rHa: [186, 80], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    reversePecDeck: {
      duration: 3.0,
      phases: ['Face chest pad — arms straight in front', 'Sweep arms WIDE BACKWARD with rear delts', 'Pause 1s squeezing upper back', 'Return forward smoothly (chest stays on pad)'],
      prop: 'reversePecDeckMachine',
      highlight: ['lSh', 'rSh', 'neck'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [166, 94], lHa: [172, 84], rSh: [198, 86], rEl: [194, 94], rHa: [188, 84], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [124, 88], lHa: [92, 84], rSh: [198, 86], rEl: [236, 88], rHa: [268, 84], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    sidePlank: {
      duration: 3.6,
      phases: ['Elbow directly under shoulder', 'Lift hips into straight line', 'Squeeze glutes & obliques (protect right QL)', 'Breathe calmly — hips stay high'],
      prop: 'mat',
      highlight: ['hip', 'lSh'],
      spineGuide: true,
      poseA: { head: [110, 108], neck: [126, 118], hip: [192, 138], lSh: [128, 124], lEl: [126, 164], lHa: [156, 166], rSh: [132, 112], rEl: [164, 116], rHa: [192, 132], lKn: [234, 152], lFt: [274, 168], rKn: [236, 150], rFt: [276, 166] },
      poseB: { head: [110, 104], neck: [126, 114], hip: [192, 132], lSh: [128, 120], lEl: [126, 164], lHa: [156, 166], rSh: [132, 108], rEl: [164, 112], rHa: [192, 126], lKn: [234, 148], lFt: [274, 168], rKn: [236, 146], rFt: [276, 166] }
    },

    /* ============ DAY 5 — LOWER B ============ */
    hipThrust: {
      duration: 3.4,
      phases: ['Upper back on bench — chin tucked down', 'Drive through heels & thrust hips up', 'STOP at straight tabletop (NO back arch!)', 'Hinge hips back down with control'],
      prop: 'hipThrustBench',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [120, 98], neck: [134, 112], hip: [182, 158], lSh: [138, 116], lEl: [156, 136], lHa: [182, 152], rSh: [142, 118], rEl: [160, 138], rHa: [186, 154], lKn: [228, 122], lFt: [236, 178], rKn: [232, 124], rFt: [240, 178] },
      poseB: { head: [114, 106], neck: [132, 116], hip: [188, 118], lSh: [136, 118], lEl: [160, 120], lHa: [186, 114], rSh: [140, 120], rEl: [164, 122], rHa: [190, 116], lKn: [236, 118], lFt: [236, 178], rKn: [240, 120], rFt: [240, 178] }
    },
    stepUp: {
      duration: 3.2,
      phases: ['Full foot on box — slight lean forward', 'Drive up using TOP leg only (no bounce)', 'Stand tall with glute squeezed', 'Lower back down slowly (2–3s)'],
      prop: 'boxStep',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [152, 50], neck: [152, 68], hip: [150, 118], lSh: [148, 74], lEl: [148, 102], lHa: [148, 126], rSh: [154, 74], rEl: [154, 102], rHa: [154, 126], lKn: [150, 150], lFt: [148, 180], rKn: [192, 118], rFt: [204, 142] },
      poseB: { head: [206, 26], neck: [206, 44], hip: [204, 92], lSh: [200, 50], lEl: [200, 78], lHa: [200, 104], rSh: [208, 50], rEl: [208, 78], rHa: [208, 104], lKn: [194, 122], lFt: [186, 140], rKn: [206, 118], rFt: [204, 142] }
    },
    calfRaise: {
      duration: 2.6,
      phases: ['Seated — ZERO load on spine!', 'Press high onto toes (1s pause at top)', 'Lower heels down for full calf stretch', 'Keep smooth steady tempo'],
      prop: 'calfMachine',
      highlight: ['lFt', 'rFt'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [164, 108], lHa: [192, 120], rSh: [144, 86], rEl: [168, 108], rHa: [196, 120], lKn: [200, 134], lFt: [200, 176], rKn: [204, 136], rFt: [204, 176] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [164, 102], lHa: [192, 112], rSh: [144, 86], rEl: [168, 102], rHa: [196, 112], lKn: [200, 116], lFt: [204, 166], rKn: [204, 118], rFt: [208, 166] }
    },
    suitcaseCarry: {
      duration: 2.2,
      phases: ['Heavy dumbbell in ONE hand — stay TALL', 'Shoulders level — do NOT lean sideways!', 'Slow steady steps with braced core', 'Switch hands for next set'],
      prop: 'suitcaseDB',
      highlight: ['hip', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 38], neck: [180, 56], hip: [180, 110], lSh: [160, 62], lEl: [154, 92], lHa: [152, 120], rSh: [200, 62], rEl: [206, 94], rHa: [208, 124], lKn: [170, 144], lFt: [164, 178], rKn: [192, 142], rFt: [198, 174] },
      poseB: { head: [180, 36], neck: [180, 54], hip: [180, 108], lSh: [160, 60], lEl: [154, 90], lHa: [152, 118], rSh: [200, 60], rEl: [206, 92], rHa: [208, 122], lKn: [172, 140], lFt: [168, 172], rKn: [190, 144], rFt: [194, 178] }
    },

    /* ============ MUHAMMAD ALI BOXING DRILLS ============ */
    aliJab: {
      duration: 1.5,
      isBoxing: true,
      punchHand: 'rHa',
      phases: ['Ali Guard — light on balls of feet', 'Whip lightning Lead Jab straight out!', 'Full extension — chin tucked behind shoulder', 'Snap glove instantly back to cheek'],
      prop: 'boxingRing',
      highlight: ['rHa', 'rSh'],
      spineGuide: true,
      poseA: { head: [162, 46], neck: [158, 64], hip: [154, 114], lSh: [144, 68], lEl: [154, 92], lHa: [172, 68], rSh: [172, 68], rEl: [188, 90], rHa: [206, 68], lKn: [134, 146], lFt: [120, 178], rKn: [180, 146], rFt: [196, 178] },
      poseB: { head: [170, 46], neck: [166, 64], hip: [160, 114], lSh: [148, 68], lEl: [158, 92], lHa: [174, 64], rSh: [184, 66], rEl: [226, 62], rHa: [268, 56], lKn: [138, 148], lFt: [124, 178], rKn: [192, 146], rFt: [212, 178] }
    },
    aliOneTwo: {
      duration: 2.1,
      isBoxing: true,
      comboMode: true,
      punchHandB: 'rHa',
      punchHandC: 'lHa',
      phases: ['Guard Up — rhythmic Ali bounce', '1: Snap Lead Jab straight down the pipe!', '2: Pivot rear heel & fire Rear Cross!', 'Reset cleanly back to high guard'],
      prop: 'boxingRing',
      highlight: ['rHa', 'lHa'],
      spineGuide: true,
      poseA: { head: [158, 46], neck: [154, 64], hip: [150, 114], lSh: [140, 68], lEl: [150, 92], lHa: [168, 68], rSh: [168, 68], rEl: [184, 90], rHa: [202, 68], lKn: [130, 146], lFt: [116, 178], rKn: [176, 146], rFt: [192, 178] },
      poseB: { head: [166, 46], neck: [162, 64], hip: [158, 114], lSh: [144, 68], lEl: [154, 92], lHa: [170, 64], rSh: [180, 66], rEl: [222, 62], rHa: [262, 56], lKn: [134, 148], lFt: [120, 178], rKn: [188, 146], rFt: [206, 178] },
      poseC: { head: [174, 48], neck: [170, 66], hip: [166, 114], lSh: [184, 66], lEl: [230, 62], lHa: [274, 58], rSh: [156, 70], rEl: [162, 92], rHa: [176, 64], lKn: [148, 148], lFt: [128, 176], rKn: [194, 146], rFt: [210, 178] }
    },
    aliHook: {
      duration: 2.3,
      isBoxing: true,
      comboMode: true,
      punchHandB: 'lHa',
      punchHandC: 'rHa',
      phases: ['Guard tight — set range with Jab (1)', '2: Drive Cross cleanly through target', '3: Pivot lead foot — whip 90° Lead Hook!', 'Retract gloves to chin — stay balanced'],
      prop: 'boxingRing',
      highlight: ['rHa', 'lHa', 'hip'],
      spineGuide: true,
      poseA: { head: [160, 46], neck: [156, 64], hip: [152, 114], lSh: [142, 68], lEl: [152, 92], lHa: [170, 68], rSh: [170, 68], rEl: [186, 90], rHa: [204, 68], lKn: [132, 146], lFt: [118, 178], rKn: [178, 146], rFt: [194, 178] },
      poseB: { head: [172, 48], neck: [168, 66], hip: [164, 114], lSh: [182, 66], lEl: [226, 62], lHa: [268, 58], rSh: [154, 70], rEl: [162, 92], rHa: [176, 64], lKn: [146, 148], lFt: [126, 176], rKn: [192, 146], rFt: [208, 178] },
      poseC: { head: [164, 48], neck: [160, 66], hip: [158, 114], lSh: [146, 70], lEl: [156, 90], lHa: [170, 62], rSh: [178, 66], rEl: [214, 64], rHa: [236, 56], lKn: [138, 148], lFt: [122, 178], rKn: [182, 146], rFt: [198, 176] }
    },
    aliSlipCounter: {
      duration: 2.2,
      isBoxing: true,
      comboMode: true,
      punchHandB: null,
      punchHandC: 'lHa',
      phases: ['Float on toes — eyes locked on opponent', 'Ali Pull-Back! Slip incoming jab by inches', 'SPRING FORWARD — fire sharp Right Cross (2)!', 'Reset guard & circle out cleanly'],
      prop: 'boxingRing',
      highlight: ['head', 'lHa', 'hip'],
      spineGuide: true,
      poseA: { head: [166, 46], neck: [162, 64], hip: [158, 114], lSh: [148, 68], lEl: [158, 92], lHa: [176, 68], rSh: [176, 68], rEl: [192, 90], rHa: [210, 68], lKn: [138, 146], lFt: [124, 178], rKn: [184, 146], rFt: [200, 178] },
      poseB: { head: [134, 52], neck: [138, 70], hip: [150, 118], lSh: [126, 74], lEl: [138, 98], lHa: [156, 74], rSh: [152, 74], rEl: [170, 96], rHa: [188, 76], lKn: [134, 150], lFt: [122, 178], rKn: [182, 148], rFt: [200, 178] },
      poseC: { head: [180, 48], neck: [176, 66], hip: [172, 114], lSh: [190, 66], lEl: [236, 62], lHa: [280, 58], rSh: [162, 70], rEl: [170, 92], rHa: [184, 64], lKn: [154, 148], lFt: [134, 176], rKn: [200, 146], rFt: [216, 178] }
    },
    aliShuffle: {
      duration: 1.4,
      isBoxing: true,
      comboMode: true,
      punchHandB: null,
      punchHandC: 'rHa',
      phases: ['THE ALI SHUFFLE! Rapid light forefoot swap', 'Switch lead & rear feet — knees soft & springy', 'Explode out of the shuffle with lightning Jab!', 'Float like a butterfly — keep spine tall'],
      prop: 'boxingRing',
      highlight: ['lFt', 'rFt', 'rHa'],
      spineGuide: true,
      poseA: { head: [164, 44], neck: [160, 62], hip: [158, 112], lSh: [146, 66], lEl: [156, 90], lHa: [174, 68], rSh: [174, 66], rEl: [190, 88], rHa: [206, 68], lKn: [134, 144], lFt: [116, 176], rKn: [186, 144], rFt: [206, 176] },
      poseB: { head: [166, 40], neck: [162, 58], hip: [160, 108], lSh: [148, 62], lEl: [158, 86], lHa: [176, 64], rSh: [176, 62], rEl: [192, 84], rHa: [208, 64], lKn: [184, 140], lFt: [202, 172], rKn: [136, 140], rFt: [118, 172] },
      poseC: { head: [172, 44], neck: [168, 62], hip: [164, 112], lSh: [150, 66], lEl: [160, 90], lHa: [176, 64], rSh: [184, 64], rEl: [226, 60], rHa: [268, 54], lKn: [138, 146], lFt: [122, 178], rKn: [194, 144], rFt: [212, 178] }
    },
    aliUppercut: {
      duration: 2.3,
      isBoxing: true,
      comboMode: true,
      punchHandB: 'lHa',
      punchHandC: 'rHa',
      phases: ['Dip slightly through knees (keep spine neutral)', '6: Drive Rear Uppercut upward through the middle!', '3: Follow immediately with tight Lead Hook!', 'Back to guard — pivot off centerline'],
      prop: 'boxingRing',
      highlight: ['lHa', 'rHa', 'hip'],
      spineGuide: true,
      poseA: { head: [162, 50], neck: [158, 68], hip: [154, 118], lSh: [144, 72], lEl: [156, 98], lHa: [176, 86], rSh: [172, 72], rEl: [188, 94], rHa: [204, 70], lKn: [134, 150], lFt: [120, 178], rKn: [182, 150], rFt: [198, 178] },
      poseB: { head: [170, 44], neck: [166, 62], hip: [164, 110], lSh: [176, 66], lEl: [208, 92], lHa: [232, 54], rSh: [154, 68], rEl: [164, 88], rHa: [178, 62], lKn: [144, 144], lFt: [126, 176], rKn: [192, 144], rFt: [206, 178] },
      poseC: { head: [164, 46], neck: [160, 64], hip: [158, 112], lSh: [148, 68], lEl: [158, 88], lHa: [172, 62], rSh: [178, 64], rEl: [214, 64], rHa: [242, 56], lKn: [138, 146], lFt: [122, 178], rKn: [184, 146], rFt: [200, 178] }
    }
  };

  function drawDumbbell(ctx, x, y, color, r = 10) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#14151c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - r, y - 5, r * 2, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawProp(ctx, prop, pose, accent, u) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Floor line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 182);
    ctx.lineTo(336, 182);
    ctx.stroke();

    if (prop === 'boxingRing') {
      // Dramatic overhead arena spotlight
      const spot = ctx.createRadialGradient(180, 20, 10, 180, 90, 165);
      spot.addColorStop(0, 'rgba(225, 29, 46, 0.20)');
      spot.addColorStop(0.55, 'rgba(255, 255, 255, 0.05)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, 360, 205);

      // Ring ropes (3 horizontal taut ropes)
      [74, 104, 134].forEach((ry, idx) => {
        ctx.strokeStyle = idx === 0 ? 'rgba(225, 29, 46, 0.42)' : 'rgba(226, 232, 240, 0.20)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, ry);
        ctx.lineTo(344, ry);
        ctx.stroke();
      });

      // Left & right ring corner posts
      ctx.fillStyle = '#1e2028';
      ctx.fillRect(14, 58, 10, 124);
      ctx.fillStyle = '#e11d2e';
      ctx.fillRect(336, 58, 10, 124);

      // Ring canvas floor mat
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(16, 178, 328, 10);
    }

    if (prop === 'mat') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(56, 172, 248, 10, 5);
      ctx.fill();
      ctx.stroke();
    }

    if (prop === 'bikeProp') {
      // Base, seat post, front stem & flywheel
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(126, 178); ctx.lineTo(254, 178);
      ctx.moveTo(150, 116); ctx.lineTo(150, 178);
      ctx.moveTo(150, 148); ctx.lineTo(202, 152); ctx.lineTo(234, 80);
      ctx.moveTo(234, 80); ctx.lineTo(246, 178);
      ctx.stroke();
      // Seat & handlebar grips
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(138, 114); ctx.lineTo(164, 114);
      ctx.moveTo(226, 78); ctx.lineTo(242, 76);
      ctx.stroke();
      // Flywheel + crank
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(202, 152, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(202, 152); ctx.lineTo(pose.rFt[0], pose.rFt[1]);
      ctx.moveTo(202, 152); ctx.lineTo(pose.lFt[0], pose.lFt[1]);
      ctx.stroke();
    }

    if (prop === 'treadmillIncline') {
      // Angled 8% incline treadmill deck + console
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(106, 178); ctx.lineTo(244, 148);
      ctx.stroke();
      // Animated moving belt dashes
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = u * 32;
      ctx.beginPath();
      ctx.moveTo(112, 174); ctx.lineTo(238, 146);
      ctx.stroke();
      ctx.setLineDash([]);
      // Front upright & console
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(240, 148); ctx.lineTo(256, 72);
      ctx.moveTo(244, 70); ctx.lineTo(268, 76);
      ctx.moveTo(234, 150); ctx.lineTo(234, 180);
      ctx.stroke();
    }

    if (prop === 'chestRowMachine') {
      // Machine frame, seat, vertical chest pad & horizontal handle bar
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(146, 136); ctx.lineTo(188, 136);
      ctx.moveTo(166, 136); ctx.lineTo(166, 180);
      ctx.moveTo(192, 180); ctx.lineTo(192, 74);
      ctx.moveTo(254, 180); ctx.lineTo(254, 62);
      ctx.stroke();
      // Vertical chest pad
      ctx.fillStyle = '#38bdf8';
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.roundRect(184, 72, 14, 48, 5);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Moving row lever arm
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(254, 88); ctx.lineTo(pose.rHa[0], pose.rHa[1]);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pose.rHa[0], pose.rHa[1], 6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (prop === 'chestPressMachine') {
      // Backrest + seat + moving horizontal press lever
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(132, 66); ctx.lineTo(138, 136); ctx.lineTo(188, 136);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(148, 136); ctx.lineTo(148, 180);
      ctx.moveTo(180, 136); ctx.lineTo(180, 180);
      ctx.moveTo(116, 46); ctx.lineTo(116, 180);
      ctx.stroke();
      // Press arm & handle
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(116, 54); ctx.lineTo(pose.rHa[0], pose.rHa[1]);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pose.rHa[0], pose.rHa[1], 6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (prop === 'inclineBenchPress') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(126, 98); ctx.lineTo(184, 142); ctx.lineTo(222, 142);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(148, 116); ctx.lineTo(148, 180);
      ctx.moveTo(206, 142); ctx.lineTo(206, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'uprightBenchDB') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(138, 66); ctx.lineTo(140, 136); ctx.lineTo(188, 136);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(150, 136); ctx.lineTo(150, 180);
      ctx.moveTo(182, 136); ctx.lineTo(182, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'flatBenchOneArmRow') {
      // Flat bench
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(114, 138, 128, 10, 4);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(130, 148); ctx.lineTo(130, 180);
      ctx.moveTo(226, 148); ctx.lineTo(226, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 12);
    }

    if (prop === 'assistedPullupMachine') {
      // Frame + overhead bar + moving knee assist pad
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(118, 28); ctx.lineTo(118, 180);
      ctx.moveTo(242, 28); ctx.lineTo(242, 180);
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(116, 28); ctx.lineTo(244, 28);
      ctx.stroke();
      // Moving knee pad under knees
      const padY = pose.rKn[1] + 5;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(150, padY, 60, 10, 5);
      ctx.fill();
    }

    if (prop === 'pecDeckMachine' || prop === 'reversePecDeckMachine') {
      // Seat + upright post + padded vertical arms
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(164, 140); ctx.lineTo(196, 140);
      ctx.moveTo(180, 140); ctx.lineTo(180, 180);
      ctx.moveTo(180, 32); ctx.lineTo(180, 140);
      ctx.stroke();
      // Machine swinging arms from top pivot to hands
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(180, 42); ctx.lineTo(pose.lHa[0], pose.lHa[1]);
      ctx.moveTo(180, 42); ctx.lineTo(pose.rHa[0], pose.rHa[1]);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(pose.lHa[0] - 5, pose.lHa[1] - 12, 10, 24, 4);
      ctx.roundRect(pose.rHa[0] - 5, pose.rHa[1] - 12, 10, 24, 4);
      ctx.fill();
    }

    if (prop === 'hipThrustBench') {
      // Rear bench supporting upper back + hip pad/bar
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(82, 120, 62, 60, 6);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Barbell / pad across hips
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pose.hip[0] + 4, pose.hip[1] - 6, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    if (prop === 'latMachine') {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(180, 14); ctx.lineTo(180, pose.lHa[1]);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pose.lHa[0] - 8, pose.lHa[1]); ctx.lineTo(pose.rHa[0] + 8, pose.rHa[1]);
      ctx.stroke();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(156, 148); ctx.lineTo(204, 148);
      ctx.moveTo(180, 148); ctx.lineTo(180, 180);
      ctx.stroke();
    }

    if (prop === 'seatDB') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(164, 140); ctx.lineTo(196, 140);
      ctx.moveTo(180, 140); ctx.lineTo(180, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.lHa[0], pose.lHa[1], accent);
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'pallofCable' || prop === 'highCable' || prop === 'tricepCable') {
      const anchorY = prop === 'highCable' ? 58 : prop === 'tricepCable' ? 20 : 88;
      const anchorX = prop === 'tricepCable' ? 168 : 72;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(anchorX, 16); ctx.lineTo(anchorX, 180);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(pose.lHa[0], pose.lHa[1]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (prop === 'suitcaseDB') {
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1] + 4, accent, 14);
    }

    if (prop === 'legPressMachine') {
      // Angled backrest + 45° sled rail + footplate
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(98, 114); ctx.lineTo(158, 158); ctx.lineTo(188, 158);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(206, 178); ctx.lineTo(294, 52);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(pose.rFt[0] + 6, pose.rFt[1] - 24);
      ctx.lineTo(pose.rFt[0] + 20, pose.rFt[1] + 22);
      ctx.stroke();
    }

    if (prop === 'splitBench') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(100, 138, 54, 10, 4);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(110, 148); ctx.lineTo(110, 180);
      ctx.moveTo(144, 148); ctx.lineTo(144, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 10);
    }

    if (prop === 'seatedLegMachine' || prop === 'calfMachine') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(130, 82); ctx.lineTo(140, 138); ctx.lineTo(202, 138);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(148, 138); ctx.lineTo(148, 180);
      ctx.moveTo(194, 138); ctx.lineTo(194, 180);
      ctx.stroke();
      if (prop === 'calfMachine') {
        // Knee weight pad + toe block
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(pose.rKn[0] - 12, pose.rKn[1] - 12, 24, 10, 4);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.roundRect(194, 170, 26, 12, 3);
        ctx.fill();
      } else {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(pose.rFt[0], pose.rFt[1], 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (prop === 'flatBenchFeetUp') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(100, 140); ctx.lineTo(264, 140);
      ctx.moveTo(122, 140); ctx.lineTo(122, 180);
      ctx.moveTo(244, 140); ctx.lineTo(244, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 10);
    }

    if (prop === 'boxStep') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(184, 144, 72, 36, 6);
      ctx.fill();
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 10);
    }

    if (prop === 'bench9090') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(56, 172, 248, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(204, 122, 74, 50, 6);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawLimb(ctx, a, b, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  function drawAliBoot(ctx, ankle, knee, isFront) {
    const dx = ankle[0] - knee[0];
    const dy = ankle[1] - knee[1];
    const len = Math.hypot(dx, dy) || 1;
    // High-top shaft slightly up the shin
    const topX = ankle[0] - (dx / len) * 9;
    const topY = ankle[1] - (dy / len) * 9;
    ctx.save();
    ctx.strokeStyle = isFront ? '#f8fafc' : '#cbd5e1';
    ctx.lineWidth = isFront ? 8.5 : 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(ankle[0], ankle[1]);
    ctx.stroke();
    // Black boot trim & sole
    ctx.fillStyle = '#090a0d';
    ctx.beginPath();
    ctx.roundRect(ankle[0] - 5, ankle[1] + 1, 13, 4, 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAliGlove(ctx, hand, elbow, isFront) {
    const angle = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]);
    ctx.save();
    ctx.translate(hand[0], hand[1]);
    ctx.rotate(angle);
    // White Everlast wrist tape
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-10, -4.5, 6, 9, 2);
    ctx.fill();
    // Crimson boxing glove mitt
    ctx.fillStyle = isFront ? '#e11d2e' : '#9f1239';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(2, 0, 9.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Specular glove highlight
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(3, -2.5, 4.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAliShorts(ctx, hip, lKn, rKn) {
    const lMid = [lerp(hip[0], lKn[0], 0.42), lerp(hip[1], lKn[1], 0.42)];
    const rMid = [lerp(hip[0], rKn[0], 0.42), lerp(hip[1], rKn[1], 0.42)];
    ctx.save();
    // Iconic white Everlast boxing trunks
    drawLimb(ctx, hip, lMid, 12.5, '#cbd5e1');
    drawLimb(ctx, hip, rMid, 13.5, '#f8fafc');
    // Black Everlast waistband
    ctx.fillStyle = '#0b0c10';
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(hip[0], hip[1] - 2, 10.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crimson side trim accent
    ctx.fillStyle = '#e11d2e';
    ctx.beginPath();
    ctx.arc(hip[0], hip[1] - 2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFigure(ctx, pose, animDef, accent, blend, activePunchHand) {
    // Sculpted Muhammad Ali ("Clay") Fight Night athletic model
    const backSkin = '#8d5b3e';
    const frontSkin = '#c6885f';
    const torsoSkin = '#b97b52';

    // Back limbs
    drawLimb(ctx, pose.hip, pose.lKn, 9.5, backSkin);
    drawLimb(ctx, pose.lKn, pose.lFt, 7.5, backSkin);
    drawAliBoot(ctx, pose.lFt, pose.lKn, false);
    drawLimb(ctx, pose.lSh, pose.lEl, 7.5, backSkin);
    drawLimb(ctx, pose.lEl, pose.lHa, 6.2, backSkin);
    if (animDef.isBoxing) {
      drawAliGlove(ctx, pose.lHa, pose.lEl, false);
    }

    // Athletic tapered torso (curved Bezier for Cat-Camel, neutral line for all others)
    if (animDef.spineCurveMax) {
      const midX = (pose.neck[0] + pose.hip[0]) / 2;
      const midY = (pose.neck[1] + pose.hip[1]) / 2 + animDef.spineCurveMax * blend;
      ctx.strokeStyle = torsoSkin;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pose.neck[0], pose.neck[1]);
      ctx.quadraticCurveTo(midX, midY, pose.hip[0], pose.hip[1]);
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(pose.neck[0], pose.neck[1]);
      ctx.quadraticCurveTo(midX, midY, pose.hip[0], pose.hip[1]);
      ctx.stroke();
      ctx.restore();
    } else {
      drawLimb(ctx, pose.neck, pose.hip, 14, torsoSkin);
      // Broad athletic shoulders
      drawLimb(ctx, pose.lSh, pose.rSh, 9, frontSkin);
      if (animDef.spineGuide && !animDef.isBoxing) {
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(pose.neck[0], pose.neck[1]);
        ctx.lineTo(pose.hip[0], pose.hip[1]);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Front leg + iconic White Everlast Boxing Shorts
    drawLimb(ctx, pose.hip, pose.rKn, 10, frontSkin);
    drawLimb(ctx, pose.rKn, pose.rFt, 8, frontSkin);
    drawAliShorts(ctx, pose.hip, pose.lKn, pose.rKn);
    drawAliBoot(ctx, pose.rFt, pose.rKn, true);

    // Front arm
    drawLimb(ctx, pose.rSh, pose.rEl, 8, frontSkin);
    drawLimb(ctx, pose.rEl, pose.rHa, 6.8, frontSkin);

    // Gloves (Boxing) or Crimson Wrist Wraps (Gym lifts)
    if (animDef.isBoxing) {
      drawAliGlove(ctx, pose.rHa, pose.rEl, true);
    } else {
      ctx.fillStyle = '#e11d2e';
      ctx.beginPath();
      ctx.arc(pose.rHa[0], pose.rHa[1], 3.8, 0, Math.PI * 2);
      ctx.arc(pose.lHa[0], pose.lHa[1], 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head + Ali's iconic close-cropped haircut silhouette
    ctx.save();
    ctx.fillStyle = frontSkin;
    ctx.beginPath();
    ctx.arc(pose.head[0], pose.head[1], 11, 0, Math.PI * 2);
    ctx.fill();
    // Hair cap
    ctx.fillStyle = '#111216';
    ctx.beginPath();
    ctx.arc(pose.head[0] - 1, pose.head[1] - 2.5, 10.6, Math.PI * 1.05, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Dynamic punch speed streak & impact ring during Ali boxing combos!
    if (animDef.isBoxing && activePunchHand && pose[activePunchHand]) {
      const pt = pose[activePunchHand];
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 46, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pt[0] + 6, pt[1], 14, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pt[0] - 34, pt[1] - 4);
      ctx.lineTo(pt[0] - 12, pt[1] - 2);
      ctx.moveTo(pt[0] - 28, pt[1] + 5);
      ctx.lineTo(pt[0] - 10, pt[1] + 3);
      ctx.stroke();
      ctx.restore();
    }

    // Active muscle / joint glow indicators
    if (animDef.highlight && !animDef.isBoxing) {
      for (const j of animDef.highlight) {
        const pt = pose[j];
        if (!pt) continue;
        ctx.save();
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Analytical 2-bone IK for circular bike pedaling!
  function solveBikePose(base, u) {
    const p = {};
    for (const k of Object.keys(base)) p[k] = Array.isArray(base[k]) ? [...base[k]] : base[k];
    const cx = 202, cy = 152, rad = 18;
    const aR = u * Math.PI * 2;
    const aL = aR + Math.PI;
    const footR = [cx + Math.cos(aR) * rad, cy + Math.sin(aR) * rad];
    const footL = [cx + Math.cos(aL) * rad, cy + Math.sin(aL) * rad];
    const hip = p.hip;

    const kneeFor = (ft) => {
      const mx = (hip[0] + ft[0]) / 2;
      const my = (hip[1] + ft[1]) / 2;
      const dx = ft[0] - hip[0], dy = ft[1] - hip[1];
      const dist = Math.hypot(dx, dy) || 1;
      const lift = Math.max(12, Math.sqrt(Math.max(100, 44 * 44 - (dist / 2) * (dist / 2))));
      // Bend knee forward (+x, -y perpendicular)
      return [mx + (dy / dist) * lift, my - (dx / dist) * lift];
    };

    p.rFt = footR;
    p.lFt = footL;
    p.rKn = kneeFor(footR);
    p.lKn = kneeFor(footL);
    return p;
  }

  class ExercisePlayer {
    constructor(canvas, animKey, accentColor, onPhaseChange) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.animDef = ANIMATIONS[animKey] || ANIMATIONS.machineChestRow;
      this.accent = accentColor || '#22c55e';
      this.onPhaseChange = onPhaseChange;
      this.playing = true;
      this.speed = 1;
      this.elapsed = 0;
      this.lastTs = null;
      this.rafId = null;
      this.lastPhase = -1;
      this.start();
    }

    start() {
      const loop = (ts) => {
        if (this.lastTs === null) this.lastTs = ts;
        const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        if (this.playing) {
          this.elapsed = (this.elapsed + dt * this.speed) % this.animDef.duration;
        }
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    setPlaying(p) { this.playing = p; }
    setSpeed(s) { this.speed = s; }
    getProgress() { return this.elapsed / this.animDef.duration; }

    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#090a0d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148,163,184,0.06)';
      ctx.lineWidth = 1;
      for (let x = 30; x < w; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 30; y < h; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const u = this.getProgress();
      let blend = 0;
      let phaseIdx = 0;
      let pose;
      let activePunchHand = null;

      if (this.animDef.comboMode && this.animDef.poseC) {
        // 3-keyframe Ali boxing combo: Guard (A) -> Punch 1 / Slip (B) -> Punch 2 (C) -> Guard (A)
        if (u < 0.14) {
          pose = this.animDef.poseA;
          phaseIdx = 0;
        } else if (u < 0.42) {
          const t = smoothstep((u - 0.14) / 0.28);
          pose = interpPose(this.animDef.poseA, this.animDef.poseB, t);
          phaseIdx = 1;
          if (t > 0.65) activePunchHand = this.animDef.punchHandB || null;
        } else if (u < 0.72) {
          const t = smoothstep((u - 0.42) / 0.30);
          pose = interpPose(this.animDef.poseB, this.animDef.poseC, t);
          phaseIdx = 2;
          if (t > 0.65) activePunchHand = this.animDef.punchHandC || null;
        } else {
          const t = smoothstep((u - 0.72) / 0.28);
          pose = interpPose(this.animDef.poseC, this.animDef.poseA, t);
          phaseIdx = 3;
        }
      } else {
        if (u < 0.12) { blend = 0; phaseIdx = 0; }
        else if (u < 0.46) { blend = smoothstep((u - 0.12) / 0.34); phaseIdx = 1; }
        else if (u < 0.64) { blend = 1; phaseIdx = 2; }
        else { blend = 1 - smoothstep((u - 0.64) / 0.36); phaseIdx = 3; }

        pose = this.animDef.mode === 'cycleBike'
          ? solveBikePose(this.animDef.poseA, u)
          : interpPose(this.animDef.poseA, this.animDef.poseB, blend);

        if (this.animDef.isBoxing && blend > 0.72) {
          activePunchHand = this.animDef.punchHand || 'rHa';
        }
      }

      drawProp(ctx, this.animDef.prop, pose, this.accent, u);
      drawFigure(ctx, pose, this.animDef, this.accent, blend, activePunchHand);

      // Top-left Ali Model Badge
      ctx.save();
      const isBox = Boolean(this.animDef.isBoxing);
      ctx.fillStyle = isBox ? 'rgba(225, 29, 46, 0.22)' : 'rgba(34, 197, 94, 0.16)';
      ctx.strokeStyle = isBox ? 'rgba(225, 29, 46, 0.55)' : 'rgba(34, 197, 94, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(10, 10, isBox ? 128 : 134, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isBox ? '#ff7a86' : '#4ade80';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isBox ? 'ALI FIGHT MODEL 🥊' : 'ALI MODEL • SPINE ✓', isBox ? 74 : 77, 24);
      ctx.restore();

      // Progress line at bottom
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, h - 4, w, 4);
      ctx.fillStyle = this.accent;
      ctx.fillRect(0, h - 4, w * u, 4);

      if (phaseIdx !== this.lastPhase) {
        this.lastPhase = phaseIdx;
        if (this.onPhaseChange) {
          this.onPhaseChange(this.animDef.phases[phaseIdx] || '', u);
        }
      }
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
export { ExercisePlayer, ANIMATIONS };
