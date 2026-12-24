/* SpineSafe Pro — 4-Day Bodybuilding Split (with Equivalent Suggestions) + Muhammad Ali Fight Camp Boxing */
export const TRAINING_DATA = {
  profile: {
    heightCm: 191,
    weightKg: 98,
    age: 26,
    goalWeightKg: 87
  },

  warmup: {
    id: 'warmup',
    dayNum: 0,
    short: 'WARM',
    label: 'Warm-Up',
    title: '8-Min Spine-Safe Warm-Up & 90-90',
    titleFa: 'گرم کردن ۸ دقیقه‌ای + سرد کردن ۹۰-۹۰',
    focus: 'Open hips, brace deep core & decompress spine before lifting',
    focusFa: 'باز کردن قفل لگن و روشن کردن شکم/باسن بدون قوس کمر',
    duration: '8 min',
    exercises: [
      {
        id: 'w-bike',
        nameEn: 'Stationary Bike Warm-Up',
        nameFa: 'دوچرخه ثابت آرام (شروع بدون ضربه)',
        sets: 1,
        reps: '3 min easy pace',
        minReps: 180,
        maxReps: 180,
        workSeconds: 180,
        restSeconds: 20,
        timed: true,
        anim: 'bike',
        steps: [
          'Set light resistance and pedal smoothly for 3 minutes.',
          'Keep a relaxed, slightly forward torso with zero lower-back arch.'
        ],
        spineTip: 'Zero-impact blood flow that gently opens lumbar facet joints before heavy sets.',
        alternatives: [
          {
            id: 'w-incline-walk',
            nameEn: 'Gentle Incline Treadmill Walk (6%)',
            nameFa: 'پیاده‌روی آرام روی شیب ۶٪ تردمیل',
            reason: 'Great swap if bikes are busy — keeps spine neutral with zero running impact.',
            sets: 1,
            reps: '4 min easy walk',
            minReps: 240,
            maxReps: 240,
            workSeconds: 240,
            restSeconds: 20,
            timed: true,
            anim: 'inclineWalk',
            steps: ['Walk briskly at 6% incline without holding the rails.', 'Keep ribs stacked over hips and stride smoothly.'],
            spineTip: 'Slight incline avoids lower-back hyperextension common during flat jogging.'
          }
        ]
      },
      {
        id: 'w-catcamel',
        nameEn: 'Modified Cat-Camel (No Lumbar Sag)',
        nameFa: 'گربه-شتر محدود (بدون گود کردن کمر)',
        sets: 1,
        reps: '8 slow reps',
        minReps: 8,
        maxReps: 10,
        restSeconds: 20,
        timed: false,
        anim: 'catCamel',
        steps: [
          'Start on all fours and gently round your back toward the ceiling.',
          'Return strictly to a flat neutral spine — never sag downward.'
        ],
        spineTip: 'McGill mobility staple: lubricates spinal discs without triggering lumbar extension.',
        alternatives: [
          {
            id: 'w-openbook-alt',
            nameEn: 'Open Book Thoracic Rotation',
            nameFa: 'باز کردن کتاب به پهلو (تحرک بالای کمر)',
            reason: 'Loosens stiff upper back so your lower back never has to twist.',
            sets: 2,
            reps: '6 / side',
            minReps: 6,
            maxReps: 8,
            restSeconds: 20,
            timed: false,
            anim: 'openBook',
            steps: ['Lie on your side with knees stacked at 90°.', 'Open top arm across chest while keeping knees glued to the floor.'],
            spineTip: 'Pure thoracic mobility while your lumbar spine stays locked.'
          }
        ]
      },
      {
        id: 'w-hipflexor',
        nameEn: 'Half-Kneeling Hip Flexor Stretch',
        nameFa: 'کشش جلوی لگن زانو روی زمین',
        sets: 2,
        reps: '30s / side',
        workSeconds: 30,
        restSeconds: 15,
        timed: true,
        anim: 'hipFlexor',
        steps: [
          'Squeeze the trailing glute hard and tuck your pelvis under.',
          'Shift 5 cm forward until you feel a front-hip stretch — keep ribs stacked.'
        ],
        spineTip: 'Tight hip flexors pull the lower back into arch; opening them cuts lumbar strain.',
        alternatives: [
          {
            id: 'w-bridge-alt',
            nameEn: 'Neutral Glute Bridge Activation',
            nameFa: 'پل باسن خنثی (بیدار کردن باسن)',
            reason: 'Wakes up glutes and opens hip flexors actively without kneeling.',
            sets: 2,
            reps: '10 slow reps',
            minReps: 10,
            maxReps: 12,
            restSeconds: 20,
            timed: false,
            anim: 'gluteBridge',
            steps: ['Drive through heels and squeeze glutes at a straight line.', 'Pause 2 seconds — do not arch higher than flat.'],
            spineTip: 'Active glutes take load straight off your lower back.'
          }
        ]
      },
      {
        id: 'w-deadbug',
        nameEn: 'Slow Controlled Dead Bug',
        nameFa: 'ددباگ آهسته (روشن کردن شکم عمقی)',
        sets: 1,
        reps: '6 / side',
        minReps: 6,
        maxReps: 8,
        restSeconds: 25,
        timed: false,
        anim: 'deadBug',
        steps: [
          'Press lower back flat into the floor with zero gap.',
          'Extend opposite arm and leg on a slow exhale, stopping before your back lifts.'
        ],
        spineTip: 'Wakes up deep core bracing (TVA) so your spine stays locked under gym loads.',
        alternatives: [
          {
            id: 'w-plank-alt',
            nameEn: 'Short RKC Brace Plank',
            nameFa: 'پلانک کوتاه پرتنش',
            reason: 'Quick standing/floor core wake-up if you prefer planks over dead bugs.',
            sets: 1,
            reps: '25s hold',
            workSeconds: 25,
            restSeconds: 20,
            timed: true,
            anim: 'rkcPlank',
            steps: ['Squeeze glutes and abs firmly for 25s with pelvis slightly tucked.'],
            spineTip: 'Teaches instant trunk stiffness before heavy pressing.'
          }
        ]
      },
      {
        id: 'w-birddog',
        nameEn: 'McGill Bird-Dog',
        nameFa: 'سگ-پرنده مک‌گیل (ثبات مهره‌ها)',
        sets: 1,
        reps: '5 / side (3s hold)',
        minReps: 5,
        maxReps: 6,
        restSeconds: 25,
        timed: false,
        anim: 'birdDog',
        steps: [
          'Push heel straight back (never up toward the ceiling) and reach opposite fist forward.',
          'Hold 3 seconds with a completely still tabletop back.'
        ],
        spineTip: 'Builds anti-rotation spinal stability without compressing lumbar joints.',
        alternatives: [
          {
            id: 'w-sideplank-alt',
            nameEn: 'McGill Short Side Plank',
            nameFa: 'پلانک پهلو مک‌گیل',
            reason: 'Targets right/left lateral spine stabilizers if wrists dislike all-fours.',
            sets: 1,
            reps: '20s / side',
            workSeconds: 20,
            restSeconds: 20,
            timed: true,
            anim: 'sidePlank',
            steps: ['Stack elbow under shoulder, lift hips into a crisp straight line.'],
            spineTip: 'Part of McGill Big 3 — stabilizes the lateral lumbar facets.'
          }
        ]
      },
      {
        id: 'w-9090cool',
        nameEn: 'Post-Workout 90-90 Decompression',
        nameFa: 'سرد کردن ۹۰-۹۰ (۲ دقیقه پایان تمرین)',
        sets: 1,
        reps: '2 min belly breathing',
        workSeconds: 120,
        restSeconds: 10,
        timed: true,
        anim: 'cooldown9090',
        steps: [
          'Lie on your back with calves resting on a bench at 90°.',
          'Inhale 4s into your belly and exhale 6s to melt lower-back tension.'
        ],
        spineTip: 'Two minutes after training prevents next-day lower-back stiffness.'
      }
    ]
  },

  days: [
    {
      id: 'day1',
      dayNum: 1,
      short: 'D1',
      label: 'Chest & Tri',
      weekday: 'Day 1',
      title: 'Chest & Triceps',
      titleFa: 'سینه و پشت‌بازو (قدرت و حجم)',
      focus: 'Upper/mid chest hypertrophy & horseshoe triceps — zero bench arch',
      focusFa: 'ساخت سینه و پشت‌بازو با پشتی کامل میز و بدون قوس کمر',
      duration: '50 min',
      exercises: [
        {
          id: 'd1-incline-db',
          nameEn: 'Incline Dumbbell Press (30°)',
          nameFa: 'پرس بالاسینه دمبل (شیب ۳۰ درجه)',
          sets: 4,
          reps: '8–10 reps',
          minReps: 8,
          maxReps: 10,
          stepKg: 2,
          restSeconds: 75,
          defaultWeight: 20,
          anim: 'inclinePress',
          steps: [
            'Set bench to 30°, feet planted flat, and keep lower back pressed against the pad.',
            'Lower dumbbells with elbows at ~45° and drive smoothly on exhale.'
          ],
          spineTip: 'Never lift your lower back off the bench on the final reps.',
          alternatives: [
            {
              id: 'd1-incline-mach',
              nameEn: 'Incline Machine Chest Press',
              nameFa: 'پرس بالاسینه دستگاه',
              reason: 'Same upper-chest angle with fixed stability — ideal when dumbbells feel heavy on shoulders.',
              sets: 4,
              reps: '8–10 reps',
              minReps: 8,
              maxReps: 10,
              stepKg: 2.5,
              restSeconds: 75,
              defaultWeight: 45,
              anim: 'machineChestPress',
              steps: ['Set seat so handles sit slightly above mid-chest.', 'Drive smoothly with back glued to pad and 2s controlled negative.'],
              spineTip: 'Zero setup strain — safest way to push heavy upper chest.'
            },
            {
              id: 'd1-smith-incline',
              nameEn: 'Low-Incline Smith Press (30°)',
              nameFa: 'پرس بالاسینه اسمیت (شیب ۳۰ درجه)',
              reason: 'Guided bar path lets you load progressive weight safely without a spotter.',
              sets: 4,
              reps: '8–10 reps',
              minReps: 8,
              maxReps: 10,
              stepKg: 2.5,
              restSeconds: 75,
              defaultWeight: 40,
              anim: 'inclinePress',
              steps: ['Align bar over upper chest, elbows tucked 45°.', 'Lower with control and press without arching lower back.'],
              spineTip: 'Keep feet flat and ribs down against the incline pad.'
            }
          ]
        },
        {
          id: 'd1-chest-mach',
          nameEn: 'Seated Machine Chest Press',
          nameFa: 'پرس سینه دستگاه نشسته',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 50,
          anim: 'machineChestPress',
          steps: [
            'Adjust seat so handles align with mid-chest; keep shoulder blades pinned to pad.',
            'Press smoothly without locking elbows hard, then control a 2-second negative.'
          ],
          spineTip: 'Full back support lets you push close to failure with zero spinal load.',
          alternatives: [
            {
              id: 'd1-flat-db',
              nameEn: 'Flat Dumbbell Bench Press (Neutral Back)',
              nameFa: 'پرس سینه دمبل تخت (کمر خنثی)',
              reason: 'Free-weight equivalent for deeper chest stretch & stabilizer work.',
              sets: 4,
              reps: '8–10 reps',
              minReps: 8,
              maxReps: 10,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 22,
              anim: 'inclinePress',
              steps: ['Plant feet firmly, keep lower back flat/neutral on bench.', 'Lower dumbbells to chest line and press in a slight arc.'],
              spineTip: 'Avoid powerlifting arch — keep ribs knitted down.'
            },
            {
              id: 'd1-cable-press',
              nameEn: 'Seated Cable Chest Press',
              nameFa: 'پرس سینه سیم‌کش نشسته',
              reason: 'Constant cable tension with smooth joint-friendly path.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 25,
              anim: 'machineChestPress',
              steps: ['Sit upright against bench set between cable towers.', 'Press handles forward and squeeze pecs together.'],
              spineTip: 'Back pad keeps your torso 100% supported.'
            }
          ]
        },
        {
          id: 'd1-pecdeck',
          nameEn: 'Pec-Deck Machine Fly',
          nameFa: 'پک‌دک / پروانه دستگاه',
          sets: 3,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 35,
          anim: 'pecDeck',
          steps: [
            'Keep a slight soft bend in elbows and sweep handles together across your chest.',
            'Squeeze pecs for 1 full second at center and control the stretch back.'
          ],
          spineTip: 'Pure chest isolation while your spine stays completely supported.',
          alternatives: [
            {
              id: 'd1-cable-fly',
              nameEn: 'Seated High-to-Low Cable Fly',
              nameFa: 'فلای سیم‌کش نشسته',
              reason: 'Same deep chest squeeze with customizable cable angle.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 15,
              anim: 'pecDeck',
              steps: ['Sit tall with back supported, sweep handles down and together.', 'Hold 1s peak contraction across lower/mid chest.'],
              spineTip: 'Seated posture stops you from leaning or arching backward.'
            },
            {
              id: 'd1-incline-fly',
              nameEn: 'Incline Dumbbell Fly (Controlled)',
              nameFa: 'فلای بالاسینه دمبل کنترل‌شده',
              reason: 'Great upper-pec stretch if the pec-deck machine is taken.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2,
              restSeconds: 60,
              defaultWeight: 10,
              anim: 'inclinePress',
              steps: ['Open arms wide with soft elbows until a clean chest stretch.', 'Hug dumbbells back up over upper chest.'],
              spineTip: 'Stop at chest level — never over-drop shoulders.'
            }
          ]
        },
        {
          id: 'd1-lowhigh-fly',
          nameEn: 'Low-to-High Cable Upper Chest Fly',
          nameFa: 'فلای سیم‌کش از پایین به بالا (بالاسینه)',
          sets: 3,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 10,
          anim: 'pecDeck',
          steps: [
            'Set pulleys low, brace abs, and scoop handles upward in front of upper chest.',
            'Pause 1 second at top squeezing upper pec fibers together.'
          ],
          spineTip: 'Stagger your stance and brace abs so your lower back stays neutral.',
          alternatives: [
            {
              id: 'd1-svend-press',
              nameEn: 'Incline Squeeze Plate/DB Press',
              nameFa: 'پرس چسبان دمبل بالاسینه',
              reason: 'Zero cable needed — intense inner & upper chest pump.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2,
              restSeconds: 60,
              defaultWeight: 14,
              anim: 'inclinePress',
              steps: ['Press two hex dumbbells tightly together throughout the entire press.', 'Keep constant inward tension on your chest.'],
              spineTip: 'Supported on an incline bench with zero lumbar load.'
            }
          ]
        },
        {
          id: 'd1-tricep-push',
          superset: 'SS A1',
          nameEn: 'Cable Tricep Rope Pushdown',
          nameFa: 'پشت‌بازو سیم‌کش طنابی',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 25,
          anim: 'tricepPush',
          steps: [
            'Pin elbows tight to your ribs and brace abs gently.',
            'Extend down and spread the rope ends apart at the bottom for peak contraction.'
          ],
          spineTip: 'Keep torso upright and braced — avoid leaning over or swinging your back.',
          alternatives: [
            {
              id: 'd1-vbar-push',
              nameEn: 'V-Bar Cable Tricep Pushdown',
              nameFa: 'پشت‌بازو سیم‌کش میله V',
              reason: 'Lets you push heavier weight cleanly with wrist-friendly neutral grip.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 30,
              anim: 'tricepPush',
              steps: ['Lock elbows at sides and press V-bar straight down.', 'Control the return up to 90° without flaring elbows.'],
              spineTip: 'Keep ribs stacked over hips throughout every rep.'
            },
            {
              id: 'd1-reverse-push',
              nameEn: 'Reverse-Grip Straight Bar Pushdown',
              nameFa: 'پشت‌بازو سیم‌کش دست برعکس',
              reason: 'Hits the medial tricep head and eases elbow tenderness.',
              sets: 4,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 20,
              anim: 'tricepPush',
              steps: ['Grip bar palms-up, elbows glued to torso.', 'Extend smoothly down and hold 1s squeeze.'],
              spineTip: 'Lighter weight, strict form, zero torso momentum.'
            }
          ]
        },
        {
          id: 'd1-skullcrusher',
          superset: 'SS A2',
          nameEn: 'Flat Dumbbell Skullcrusher',
          nameFa: 'پشت‌بازو دمبل خوابیده (فرم ایمن)',
          sets: 3,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 10,
          anim: 'skullcrusher',
          steps: [
            'Lie flat with knees bent or feet flat so your lower back stays neutral.',
            'Lower dumbbells beside temples with upper arms steady, then extend smoothly.'
          ],
          spineTip: 'Keeping feet anchored prevents lower-back arch during tricep lockout.',
          alternatives: [
            {
              id: 'd1-oh-cable',
              nameEn: 'Seated Overhead Cable Rope Extension',
              nameFa: 'پشت‌بازو طنابی بالای سر نشسته',
              reason: 'Huge long-head tricep stretch with smooth cable resistance.',
              sets: 3,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 20,
              anim: 'tricepPush',
              steps: ['Sit tall with back against pad, extend rope overhead.', 'Keep elbows pointing forward and ribs locked down.'],
              spineTip: 'Backrest stops your lower back from arching overhead.'
            },
            {
              id: 'd1-ez-skull',
              nameEn: 'EZ-Bar Lying Tricep Extension',
              nameFa: 'پشت‌بازو هالتر EZ خوابیده',
              reason: 'Classic mass builder if you prefer a bar over dumbbells.',
              sets: 3,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 22.5,
              anim: 'skullcrusher',
              steps: ['Lower EZ-bar behind forehead slightly for max tricep stretch.', 'Extend cleanly keeping upper arms locked.'],
              spineTip: 'Keep feet planted flat and lower back neutral.'
            }
          ]
        },
        {
          id: 'd1-mach-dip',
          nameEn: 'Seated Machine Tricep Dip',
          nameFa: 'دیپ دستگاه نشسته (پشت‌بازو)',
          sets: 3,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 5,
          restSeconds: 60,
          defaultWeight: 50,
          anim: 'tricepPush',
          steps: [
            'Keep torso upright against backrest and press handles straight down.',
            'Avoid shrugging shoulders up — drive strictly through triceps.'
          ],
          spineTip: 'Full torso support gives heavy compound tricep overload safely.',
          alternatives: [
            {
              id: 'd1-single-push',
              nameEn: 'Single-Arm Cable Tricep Pushdown',
              nameFa: 'پشت‌بازو تک‌دست سیم‌کش',
              reason: 'Fixes left/right arm strength imbalance with a crisp pump.',
              sets: 3,
              reps: '12–15 / arm',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 12.5,
              anim: 'tricepPush',
              steps: ['Use a single D-handle, elbow pinned to ribs.', 'Extend fully and squeeze for 1 second.'],
              spineTip: 'Zero joint strain and easy unilateral control.'
            }
          ]
        }
      ]
    },

    {
      id: 'day2',
      dayNum: 2,
      short: 'D2',
      label: 'Shld & Abs',
      weekday: 'Day 2',
      title: 'Shoulders & Abs',
      titleFa: 'سرشانه و شکم (فرم‌دهی و هسته بدن)',
      focus: '3D delts + bulletproof anti-extension core & boxer abs',
      focusFa: 'سرشانه سه‌بعدی با تکیه‌گاه + شکم ضدکمردرد و ثبات ستون فقرات',
      duration: '50 min',
      exercises: [
        {
          id: 'd2-sh-press',
          nameEn: 'Seated Machine Shoulder Press',
          nameFa: 'پرس سرشانه دستگاه نشسته',
          sets: 4,
          reps: '8–10 reps',
          minReps: 8,
          maxReps: 10,
          stepKg: 2.5,
          restSeconds: 75,
          defaultWeight: 35,
          anim: 'shoulderPress',
          steps: [
            'Keep back and ribs glued against the backrest throughout every rep.',
            'Press overhead smoothly without hyperextending your lower back.'
          ],
          spineTip: 'Far safer than standing barbell overhead press — zero lumbar hyperextension.',
          alternatives: [
            {
              id: 'd2-db-sh-press',
              nameEn: 'High-Incline Dumbbell Shoulder Press (75°)',
              nameFa: 'پرس سرشانه دمبل روی میز ۷۵ درجه',
              reason: 'Free-weight equivalent — slight 75° angle protects both shoulders and lower back.',
              sets: 4,
              reps: '8–10 reps',
              minReps: 8,
              maxReps: 10,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 16,
              anim: 'shoulderPress',
              steps: ['Set bench one notch below vertical, elbows slightly forward (~30°).', 'Press smoothly without flaring ribs off the pad.'],
              spineTip: '75° bench angle stops lumbar arching under overhead weight.'
            },
            {
              id: 'd2-arnold-press',
              nameEn: 'Seated Neutral-Grip DB Press',
              nameFa: 'پرس سرشانه دمبل مچ موازی',
              reason: 'Palms facing each other eases front-shoulder pinching.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2,
              restSeconds: 60,
              defaultWeight: 14,
              anim: 'shoulderPress',
              steps: ['Keep palms facing inward and elbows tracking forward.', 'Press smoothly to top and lower under control.'],
              spineTip: 'Shoulder-joint friendly with full backrest support.'
            }
          ]
        },
        {
          id: 'd2-lat-raise',
          nameEn: 'Seated Dumbbell Lateral Raise',
          nameFa: 'نشر جانب دمبل نشسته',
          sets: 4,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 1,
          restSeconds: 45,
          defaultWeight: 8,
          anim: 'lateralRaise',
          steps: [
            'Sit tall on an upright bench, slight bend in elbows.',
            'Raise dumbbells to shoulder height leading with elbows; lower slowly in 2 seconds.'
          ],
          spineTip: 'Seated posture eliminates body-swinging and isolates the side delts.',
          alternatives: [
            {
              id: 'd2-cable-lat',
              nameEn: 'Single-Arm Cable Lateral Raise',
              nameFa: 'نشر جانب تک‌دست سیم‌کش',
              reason: 'Constant tension right from the bottom stretch — elite side-delt builder.',
              sets: 4,
              reps: '12–15 / arm',
              minReps: 12,
              maxReps: 15,
              stepKg: 1.25,
              restSeconds: 45,
              defaultWeight: 5,
              anim: 'lateralRaise',
              steps: ['Set cable at wrist height, brace core tall.', 'Sweep arm out to shoulder height and control down.'],
              spineTip: 'Light load with massive stimulus — zero back sway.'
            },
            {
              id: 'd2-mach-lat',
              nameEn: 'Lateral Raise Machine',
              nameFa: 'دستگاه نشر جانب',
              reason: 'Locked seated position lets you push side delts safely to burn.',
              sets: 4,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 25,
              anim: 'lateralRaise',
              steps: ['Keep chest against pad and drive elbows outward smoothly.', 'Pause 1s at shoulder height.'],
              spineTip: 'Zero lower-back involvement.'
            }
          ]
        },
        {
          id: 'd2-rev-pec',
          superset: 'SS A1',
          nameEn: 'Reverse Pec-Deck (Rear Delts)',
          nameFa: 'پشت سرشانه دستگاه (فلای معکوس)',
          sets: 3,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 25,
          anim: 'reversePecDeck',
          steps: [
            'Press chest into the pad and sweep arms wide to target rear delts.',
            'Pause 1 second at peak squeeze without shrugging traps.'
          ],
          spineTip: 'Strengthens boxing guard endurance and upper-back posture.',
          alternatives: [
            {
              id: 'd2-chest-rev-fly',
              nameEn: 'Chest-Supported Incline Rear Delt Fly',
              nameFa: 'پشت سرشانه دمبل روی میز شیبدار',
              reason: 'Dumbbell equivalent when the pec-deck is occupied.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 1,
              restSeconds: 60,
              defaultWeight: 6,
              anim: 'reversePecDeck',
              steps: ['Lie chest-down on a 30° bench and sweep light dumbbells wide.', 'Lead with pinky side slightly out to fire rear delts.'],
              spineTip: 'Chest pad removes 100% of bent-over spine strain.'
            }
          ]
        },
        {
          id: 'd2-facepull',
          superset: 'SS A2',
          nameEn: 'Cable Rope Face Pull',
          nameFa: 'فیس‌پول سیم‌کش طنابی',
          sets: 3,
          reps: '15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 20,
          anim: 'facePull',
          steps: [
            'Pull rope straight toward your forehead while rotating thumbs backward.',
            'Keep ribs down and glutes lightly engaged.'
          ],
          spineTip: 'Protects shoulder health for heavy pressing and boxing punches.',
          alternatives: [
            {
              id: 'd2-band-pullapart',
              nameEn: 'High-Cable Rear Delt Cross Pull',
              nameFa: 'کشش ضربدری سیم‌کش پشت شانه',
              reason: 'Pure rear-delt & rotator cuff tension without needing a rope attachment.',
              sets: 3,
              reps: '15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 7.5,
              anim: 'facePull',
              steps: ['Grab opposite high cables (no handles needed) and pull wide across face.', 'Squeeze rear delts smoothly with ribs tucked.'],
              spineTip: 'Zero lower-back lean required.'
            }
          ]
        },
        {
          id: 'd2-cable-lat-extra',
          nameEn: 'Cable Y-Raise (Upper Delt & Trap Balance)',
          nameFa: 'نشر Y با سیم‌کش (تعادل شانه)',
          sets: 3,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 1.25,
          restSeconds: 45,
          defaultWeight: 5,
          anim: 'lateralRaise',
          steps: [
            'Cross low cables in front of thighs and sweep arms up into a clean Y shape.',
            'Keep core braced and lower slowly with zero momentum.'
          ],
          spineTip: 'Light corrective builder that makes shoulders look wider and healthier.',
          alternatives: [
            {
              id: 'd2-front-raise-alt',
              nameEn: 'Seated Alternating DB Front Raise',
              nameFa: 'نشر جلو دمبل نشسته تناوبی',
              reason: 'Targets front delts cleanly for stronger boxing jab endurance.',
              sets: 3,
              reps: '12 / arm',
              minReps: 10,
              maxReps: 14,
              stepKg: 1,
              restSeconds: 45,
              defaultWeight: 8,
              anim: 'lateralRaise',
              steps: ['Sit tall with back supported, raise one dumbbell to eye level at a time.'],
              spineTip: 'Backrest stops lower-back hyperextension.'
            }
          ]
        },
        {
          id: 'd2-deadbug',
          nameEn: 'Weighted / Slow Dead Bug',
          nameFa: 'ددباگ آهسته و کنترل‌شده',
          sets: 3,
          reps: '10 / side',
          minReps: 8,
          maxReps: 12,
          restSeconds: 45,
          timed: false,
          anim: 'deadBug',
          steps: [
            'Press lower back firmly into the mat — keep ribs knitted down.',
            'Extend opposite arm and leg on a 3-second exhale, then switch smoothly.'
          ],
          spineTip: 'Builds rock-solid abs while actively protecting the lumbar spine.',
          alternatives: [
            {
              id: 'd2-birddog-core',
              nameEn: 'Weighted / Slow McGill Bird-Dog',
              nameFa: 'سگ-پرنده آهسته مک‌گیل',
              reason: 'Same deep core control if you prefer not lying on your back.',
              sets: 3,
              reps: '8 / side',
              minReps: 6,
              maxReps: 10,
              restSeconds: 45,
              timed: false,
              anim: 'birdDog',
              steps: ['Drive heel straight back and fist forward, hold 3s completely still.'],
              spineTip: 'Zero disc compression, pure core armor.'
            }
          ]
        },
        {
          id: 'd2-pallof',
          nameEn: 'Cable Pallof Press (Anti-Rotation)',
          nameFa: 'پالوف پرس سیم‌کش (شکم ضدچرخش)',
          sets: 3,
          reps: '12 / side',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 12.5,
          anim: 'pallofPress',
          steps: [
            'Stand sideways to cable at chest height; brace abs hard.',
            'Press handle straight out in front of chest and hold 2s resisting the twist.'
          ],
          spineTip: 'Trains rotational punch power and core armor with zero spinal twisting.',
          alternatives: [
            {
              id: 'd2-sideplank-alt',
              nameEn: 'McGill Side Plank Hold',
              nameFa: 'پلانک پهلو مک‌گیل',
              reason: 'Zero equipment needed — hits obliques and lateral spine stabilizers.',
              sets: 3,
              reps: '30s / side',
              workSeconds: 30,
              restSeconds: 45,
              timed: true,
              anim: 'sidePlank',
              steps: ['Stack elbow directly under shoulder, lift hips into a crisp line.'],
              spineTip: 'Eliminates one-sided lower-back weakness.'
            }
          ]
        },
        {
          id: 'd2-plank',
          nameEn: 'RKC High-Tension Plank',
          nameFa: 'پلانک پرتنش RKC',
          sets: 3,
          reps: '30s max brace',
          minReps: 25,
          maxReps: 40,
          workSeconds: 30,
          restSeconds: 45,
          timed: true,
          anim: 'rkcPlank',
          steps: [
            'Squeeze glutes, quads, and abs at 100% while pulling elbows toward toes.',
            'Keep pelvis slightly tucked — never let hips sag!'
          ],
          spineTip: '30 seconds of full-tension RKC plank beats 3 minutes of sloppy planks.',
          alternatives: [
            {
              id: 'd2-suitcase-abs',
              nameEn: 'Single-Arm Suitcase Carry (Core)',
              nameFa: 'راه‌رفتن چمدانی تک‌دست',
              reason: 'Standing ab & oblique destroyer if forearms get tired from planks.',
              sets: 3,
              reps: '30s / hand',
              workSeconds: 30,
              stepKg: 2,
              restSeconds: 45,
              timed: true,
              defaultWeight: 18,
              anim: 'suitcaseCarry',
              steps: ['Carry heavy dumbbell in one hand while staying 100% upright.'],
              spineTip: 'McGill gold-standard core exercise for one-sided back pain.'
            }
          ]
        }
      ]
    },

    {
      id: 'day3',
      dayNum: 3,
      short: 'D3',
      label: 'Back & Bi',
      weekday: 'Day 3',
      title: 'Back & Biceps',
      titleFa: 'زیربغل و جلوبازو (پهنا و ضخامت)',
      focus: 'Wide lats, thick mid-back & peak biceps — 100% chest/back supported',
      focusFa: 'پهنای زیربغل و حجم جلوبازو با تکیه‌گاه سینه و صفر فشار کمر',
      duration: '50 min',
      exercises: [
        {
          id: 'd3-cs-row',
          nameEn: 'Chest-Supported Machine Row',
          nameFa: 'زیربغل دستگاه با تکیه‌گاه سینه',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 75,
          defaultWeight: 47.5,
          anim: 'machineChestRow',
          steps: [
            'Keep chest planted against the front pad and feet solid on the floor.',
            'Drive elbows back, squeeze shoulder blades for 1s, and lower in 2 seconds.'
          ],
          spineTip: 'Safest heavy back builder: chest pad removes 100% of lumbar shear.',
          alternatives: [
            {
              id: 'd3-incline-db-row',
              nameEn: 'Chest-Supported Incline DB Row',
              nameFa: 'زیربغل دمبل جفت روی میز شیبدار',
              reason: 'Free-weight equivalent when the machine row is busy.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 18,
              anim: 'machineChestRow',
              steps: ['Lie chest-down on a 30° bench and row both dumbbells toward hips.', 'Pause 1s at top without lifting chest off pad.'],
              spineTip: '100% chest-supported — zero lower-back load.'
            },
            {
              id: 'd3-cable-row-alt',
              nameEn: 'Seated Neutral Cable Row (Strict Upright)',
              nameFa: 'قایقی سیم‌کش دست جمع (کاملاً صاف)',
              reason: 'Smooth constant cable tension for mid-back thickness.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 75,
              defaultWeight: 45,
              anim: 'machineChestRow',
              steps: ['Keep torso tall and locked — do NOT rock backward!', 'Pull V-handle to lower ribs and control forward.'],
              spineTip: 'Zero torso swinging protects lumbar discs.'
            }
          ]
        },
        {
          id: 'd3-lat-pull',
          nameEn: 'Neutral-Grip Lat Pulldown',
          nameFa: 'لت سیم‌کش دست جمع مچ موازی',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          anim: 'latPulldown',
          steps: [
            'Lock thighs under pad and keep torso nearly upright (max 10° lean).',
            'Pull handle cleanly to upper chest and stretch lats fully at the top.'
          ],
          spineTip: 'Do not lean far back or swing — keeps lumbar facets completely calm.',
          alternatives: [
            {
              id: 'd3-wide-pull',
              nameEn: 'Wide-Grip Lat Pulldown (Upright)',
              nameFa: 'لت سیم‌کش دست باز',
              reason: 'Classic V-taper width builder with identical spine safety.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 42.5,
              anim: 'latPulldown',
              steps: ['Grip slightly wider than shoulders, drive elbows down toward ribs.', 'Stay upright without leaning back.'],
              spineTip: 'Vertical pull decompresses the spine lightly.'
            },
            {
              id: 'd3-sa-pulldown',
              nameEn: 'Single-Arm Cable Lat Pulldown',
              nameFa: 'لت تک‌دست سیم‌کش',
              reason: 'Deepest lat stretch and fixes left/right back symmetry.',
              sets: 4,
              reps: '10–12 / arm',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 22.5,
              anim: 'latPulldown',
              steps: ['Pull single handle smoothly down to hip pocket while staying tall.'],
              spineTip: 'Keep core braced and spine vertical.'
            }
          ]
        },
        {
          id: 'd3-sa-row',
          nameEn: 'Bench-Supported Single-Arm DB Row',
          nameFa: 'زیربغل دمبل تک‌دست با تکیه روی میز',
          sets: 3,
          reps: '10–12 / arm',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 22,
          anim: 'singleArmDbRow',
          steps: [
            'Brace free hand firmly on an incline bench with a flat tabletop spine.',
            'Row dumbbell toward your hip pocket without rotating your torso.'
          ],
          spineTip: 'Hand support unloads your spine while building thick unilateral lats.',
          alternatives: [
            {
              id: 'd3-mach-sa-row',
              nameEn: 'Single-Arm Hammer Strength Iso Row',
              nameFa: 'زیربغل دستگاه همر تک‌دست',
              reason: 'Machine equivalent with chest pad — zero setup required.',
              sets: 3,
              reps: '10–12 / arm',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 30,
              anim: 'machineChestRow',
              steps: ['Plant chest on pad, pull one handle cleanly back to lower ribs.'],
              spineTip: 'Chest support removes all lower-back fatigue.'
            }
          ]
        },
        {
          id: 'd3-pullup',
          nameEn: 'Assisted Neutral-Grip Pull-Up',
          nameFa: 'بارفیکس کمکی مچ موازی',
          sets: 3,
          reps: '8–10 reps',
          minReps: 8,
          maxReps: 10,
          stepKg: 2.5,
          restSeconds: 75,
          defaultWeight: 30,
          anim: 'assistedPullup',
          steps: [
            'Use neutral parallel handles, brace abs gently, and pull chest toward bars.',
            'Control all the way down to decompress your spine cleanly.'
          ],
          spineTip: 'Gentle hanging traction actually decompresses spinal discs between sets.',
          alternatives: [
            {
              id: 'd3-straight-arm',
              nameEn: 'Straight-Arm Cable Lat Pulldown',
              nameFa: 'پول‌آور ایستاده سیم‌کش (دست صاف)',
              reason: 'Pure lat isolation if pull-up assist machine is unavailable.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 22.5,
              anim: 'latPulldown',
              steps: ['Keep arms nearly straight, sweep bar down to thighs using lats.', 'Brace abs firmly so lower back never arches.'],
              spineTip: 'Pure lat tension without bicep fatigue.'
            }
          ]
        },
        {
          id: 'd3-incline-curl',
          superset: 'SS A1',
          nameEn: 'Incline Dumbbell Curl',
          nameFa: 'جلوبازو دمبل روی میز شیبدار',
          sets: 3,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 10,
          anim: 'inclineDbCurl',
          steps: [
            'Sit back against a 45° incline pad so arms hang slightly behind torso.',
            'Curl smoothly with zero body momentum and squeeze biceps at top.'
          ],
          spineTip: 'Bench support prevents lower-back cheating and maximizes bicep stretch.',
          alternatives: [
            {
              id: 'd3-preacher-curl',
              nameEn: 'Machine / Pad Preacher Curl',
              nameFa: 'جلوبازو لاری دستگاه',
              reason: 'Locks elbows completely — zero momentum, pure bicep peak.',
              sets: 3,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 25,
              anim: 'inclineDbCurl',
              steps: ['Rest upper arms flat on preacher pad, curl smoothly and lower in 2s.'],
              spineTip: 'Seated arm-supported position keeps your back 100% relaxed.'
            },
            {
              id: 'd3-cable-curl',
              nameEn: 'Seated / Strict Cable Bicep Curl',
              nameFa: 'جلوبازو سیم‌کش کنترل‌شده',
              reason: 'Constant cable tension through the full bicep range.',
              sets: 3,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2.5,
              restSeconds: 60,
              defaultWeight: 22.5,
              anim: 'inclineDbCurl',
              steps: ['Pin elbows to sides, curl handle up without swinging hips.'],
              spineTip: 'Brace abs so your lower back never leans back.'
            }
          ]
        },
        {
          id: 'd3-hammer',
          superset: 'SS A2',
          nameEn: 'Seated Dumbbell Hammer Curl',
          nameFa: 'جلوبازو چکشی نشسته',
          sets: 3,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 45,
          defaultWeight: 12,
          anim: 'seatedHammerCurl',
          steps: [
            'Keep palms facing each other (thumbs up) and elbows anchored at sides.',
            'Builds brachialis and forearm density for stronger punches & grip.'
          ],
          spineTip: 'Zero lower-back swing when performed seated against a vertical pad.',
          alternatives: [
            {
              id: 'd3-rope-hammer',
              nameEn: 'Cable Rope Hammer Curl',
              nameFa: 'جلوبازو چکشی سیم‌کش طنابی',
              reason: 'Smooth constant cable resistance with thick forearm pump.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 20,
              anim: 'seatedHammerCurl',
              steps: ['Grip rope ends neutrally, curl up cleanly with elbows locked at ribs.'],
              spineTip: 'Keep torso upright and core braced.'
            }
          ]
        },
        {
          id: 'd3-conc-curl',
          nameEn: 'Seated Concentration / Spider Curl',
          nameFa: 'جلوبازو تمرکزی نشسته (فینیشر)',
          sets: 3,
          reps: '12–15 / arm',
          minReps: 12,
          maxReps: 15,
          stepKg: 2,
          restSeconds: 45,
          defaultWeight: 10,
          anim: 'inclineDbCurl',
          steps: [
            'Brace elbow against inner thigh (or chest-down on 45° incline pad).',
            'Squeeze the bicep peak hard for 1s on every single rep.'
          ],
          spineTip: 'Strict supported finisher with zero spinal stress.',
          alternatives: [
            {
              id: 'd3-rev-curl',
              nameEn: 'EZ-Bar Reverse Grip Curl (Forearms)',
              nameFa: 'جلوبازو هالتر دست برعکس (ساعد)',
              reason: 'Builds thick forearms & wrist stability for heavy boxing punches.',
              sets: 3,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 17.5,
              anim: 'seatedHammerCurl',
              steps: ['Grip EZ-bar palms-down, curl smoothly with strict wrists.'],
              spineTip: 'Light weight, strict posture.'
            }
          ]
        }
      ]
    },

    {
      id: 'day4',
      dayNum: 4,
      short: 'D4',
      label: 'Leg Day',
      weekday: 'Day 4',
      title: 'Leg Day',
      titleFa: 'روز پا (چهارسر، پشت‌پا، باسن و ساق)',
      focus: 'Explosive quads, glutes, hamstrings & calves — zero spinal compression',
      focusFa: 'ساخت پاهای قدرتمند و باسن محافظ کمر بدون فشار عمودی روی مهره‌ها',
      duration: '55 min',
      exercises: [
        {
          id: 'd4-legpress',
          nameEn: '45° Leg Press (Lower Back Glued)',
          nameFa: 'پرس پا دستگاه (بدون بلند شدن باسن)',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 10,
          restSeconds: 90,
          defaultWeight: 100,
          anim: 'legPress',
          steps: [
            'Feet shoulder-width in mid-plate; keep tailbone and lower back glued to pad.',
            'Stop lowering right before your hips curl up, then drive powerfully through mid-foot.'
          ],
          spineTip: 'Builds squat-level quad strength without loading a barbell across your spine.',
          alternatives: [
            {
              id: 'd4-horiz-press',
              nameEn: 'Seated Horizontal Leg Press',
              nameFa: 'پرس پا نشسته افقی',
              reason: 'Even gentler on lower back & knees — quick pin-loaded adjustment.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 5,
              restSeconds: 75,
              defaultWeight: 80,
              anim: 'legPress',
              steps: ['Keep lower back firmly pressed into seat pad and drive smoothly.'],
              spineTip: 'Pin-loaded control with zero butt-wink.'
            },
            {
              id: 'd4-goblet-box',
              nameEn: 'Light Dumbbell Box Squat',
              nameFa: 'اسکات دمبل کنترل‌شده روی جعبه',
              reason: 'Great free-weight swap if all leg presses are taken.',
              sets: 4,
              reps: '10–12 reps',
              minReps: 10,
              maxReps: 12,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 18,
              anim: 'splitSquat',
              steps: ['Hold one dumbbell at chest, tap bench lightly with neutral spine, stand tall.'],
              spineTip: 'Front-loaded weight keeps torso upright and spine calm.'
            }
          ]
        },
        {
          id: 'd4-split-squat',
          nameEn: 'Supported Split Squat',
          nameFa: 'اسپلیت اسکات تک‌پا با تکیه',
          sets: 3,
          reps: '10 / leg',
          minReps: 8,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 75,
          defaultWeight: 12,
          anim: 'splitSquat',
          steps: [
            'Hold a dumbbell in one hand and lightly balance with the other if needed.',
            'Drop back knee vertically with torso slightly pitched forward and spine neutral.'
          ],
          spineTip: 'Single-leg strength cuts axial spine load in half while torching quads & glutes.',
          alternatives: [
            {
              id: 'd4-stepup-alt',
              nameEn: 'Controlled Dumbbell Step-Ups',
              nameFa: 'استپ‌آپ کنترل‌شده روی جعبه',
              reason: 'Zero rear-knee pressure — fires glutes & quads hard.',
              sets: 3,
              reps: '10 / leg',
              minReps: 8,
              maxReps: 12,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 10,
              anim: 'stepUp',
              steps: ['Plant full foot on box and stand up using the top leg only (do not push off back foot).'],
              spineTip: 'Fixes left/right leg strength imbalance safely.'
            },
            {
              id: 'd4-rev-lunge',
              nameEn: 'Supported Reverse Lunge',
              nameFa: 'لانگز معکوس کنترل‌شده',
              reason: 'Knee-friendly alternative with strong glute focus.',
              sets: 3,
              reps: '10 / leg',
              minReps: 8,
              maxReps: 12,
              stepKg: 2,
              restSeconds: 75,
              defaultWeight: 10,
              anim: 'splitSquat',
              steps: ['Step smoothly backward, keep front shin vertical, drive through front heel.'],
              spineTip: 'Reverse step reduces knee shear and keeps pelvis neutral.'
            }
          ]
        },
        {
          id: 'd4-hipthrust',
          nameEn: 'Machine Hip Thrust (Neutral Top)',
          nameFa: 'هیپ تراست دستگاه (بدون قوس کمر)',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 5,
          restSeconds: 75,
          defaultWeight: 60,
          anim: 'hipThrust',
          steps: [
            'Keep chin slightly tucked, ribs locked down, and drive through heels.',
            'Pause 1 second at a straight torso-thigh line — never hyperextend past flat!'
          ],
          spineTip: 'Strong glutes act as shock absorbers for your lower back.',
          alternatives: [
            {
              id: 'd4-glute-bridge-alt',
              nameEn: 'Weighted Floor Glute Bridge',
              nameFa: 'پل باسن با وزنه روی زمین',
              reason: 'Shorter range makes it almost impossible to arch your lower back.',
              sets: 4,
              reps: '12–15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 5,
              restSeconds: 60,
              defaultWeight: 25,
              anim: 'gluteBridge',
              steps: ['Rest dumbbell across hips, drive through heels, squeeze glutes 2s at flat line.'],
              spineTip: 'Pure glute activation with zero lumbar extension.'
            }
          ]
        },
        {
          id: 'd4-seated-curl',
          superset: 'SS A1',
          nameEn: 'Seated Leg Curl (3s Negative)',
          nameFa: 'پشت‌پا نشسته (برگشت ۳ ثانیه‌ای)',
          sets: 4,
          reps: '10–12 reps',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 42.5,
          anim: 'seatedLegCurl',
          steps: [
            'Lock lap pad snug over thighs and curl heels powerfully under seat.',
            'Take 3 controlled seconds on the way back up.'
          ],
          spineTip: 'Seated version beats lying leg curl by preventing lower-back arching.',
          alternatives: [
            {
              id: 'd4-ball-curl',
              nameEn: 'Stability Ball Hamstring Curl',
              nameFa: 'پشت‌پا با توپ جیم‌بال',
              reason: 'Awesome swap if seated curl machine is taken — hits hamstrings + core.',
              sets: 4,
              reps: '12–15 reps',
              minReps: 10,
              maxReps: 15,
              restSeconds: 60,
              timed: false,
              anim: 'gluteBridge',
              steps: ['Heels on stability ball, hips lifted flat, curl ball smoothly toward glutes.'],
              spineTip: 'Keep ribs tucked — never let hips sag or arch.'
            }
          ]
        },
        {
          id: 'd4-leg-ext',
          superset: 'SS A2',
          nameEn: 'Seated Leg Extension',
          nameFa: 'جلوپا دستگاه نشسته',
          sets: 3,
          reps: '12–15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          anim: 'legExt',
          steps: [
            'Align knee joint with machine pivot and sit back against pad.',
            'Squeeze quads 1 full second at top and lower smoothly.'
          ],
          spineTip: 'Pure quad definition with zero lower-back fatigue.',
          alternatives: [
            {
              id: 'd4-sa-leg-ext',
              nameEn: 'Single-Leg Seated Extension',
              nameFa: 'جلوپا دستگاه تک‌پا',
              reason: 'Unilateral isolation to fix right/left quad imbalance.',
              sets: 3,
              reps: '12 / leg',
              minReps: 10,
              maxReps: 15,
              stepKg: 2.5,
              restSeconds: 45,
              defaultWeight: 22.5,
              anim: 'legExt',
              steps: ['Extend one leg smoothly, hold 1s peak contraction, lower in 2s.'],
              spineTip: 'Zero lower-back load.'
            }
          ]
        },
        {
          id: 'd4-stepup',
          nameEn: 'Controlled Dumbbell Step-Ups',
          nameFa: 'استپ‌آپ کنترل‌شده روی جعبه',
          sets: 3,
          reps: '10 / leg',
          minReps: 8,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 10,
          anim: 'stepUp',
          steps: [
            'Place full foot on knee-height box; drive straight up through top heel.',
            'Lower slowly in 2 seconds without slamming your back foot down.'
          ],
          spineTip: 'Builds athletic leg power and heart-rate conditioning safely.',
          alternatives: [
            {
              id: 'd4-walk-finisher',
              nameEn: 'Incline Treadmill Power Walk (8%)',
              nameFa: 'پیاده‌روی قدرتی روی شیب ۸٪',
              reason: 'Low-impact glute & calf finisher if legs are already fried.',
              sets: 1,
              reps: '10 min steady',
              workSeconds: 600,
              restSeconds: 30,
              timed: true,
              anim: 'inclineWalk',
              steps: ['Walk steadily at 8% incline without holding handles.'],
              spineTip: 'Zero vertical shock — protects lower back.'
            }
          ]
        },
        {
          id: 'd4-calf',
          nameEn: 'Seated Calf Raise',
          nameFa: 'ساق پا دستگاه نشسته',
          sets: 4,
          reps: '15 reps',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 30,
          anim: 'calfRaise',
          steps: [
            'Drop heels into a full stretch, then drive high onto balls of feet for 1s.',
            'Builds springy Ali footwork calves with zero weight on your shoulders.'
          ],
          spineTip: 'Unlike standing calf raise, seated places zero vertical load on the spine.',
          alternatives: [
            {
              id: 'd4-legpress-calf',
              nameEn: 'Leg Press Calf Press',
              nameFa: 'ساق پا روی دستگاه پرس پا',
              reason: 'Great swap if your gym has no seated calf machine — still zero spine load.',
              sets: 4,
              reps: '15 reps',
              minReps: 12,
              maxReps: 15,
              stepKg: 10,
              restSeconds: 45,
              defaultWeight: 70,
              anim: 'legPress',
              steps: ['Place balls of feet at bottom edge of sled, keep slight soft knee bend, press through toes.'],
              spineTip: 'Back stays glued to pad with zero shoulder compression.'
            }
          ]
        },
        {
          id: 'd4-suitcase',
          nameEn: 'Single-Arm Suitcase Carry Finisher',
          nameFa: 'راه‌رفتن چمدانی تک‌دست (ضدکمردرد)',
          sets: 3,
          reps: '30s / hand',
          workSeconds: 30,
          stepKg: 2,
          restSeconds: 45,
          timed: true,
          defaultWeight: 18,
          anim: 'suitcaseCarry',
          steps: [
            'Hold one heavy dumbbell at your side; keep shoulders 100% level.',
            'Walk steadily for 30s without leaning sideways, then switch hands.'
          ],
          spineTip: 'Dr. McGill’s #1 finisher for eliminating one-sided lower-back stiffness.',
          alternatives: [
            {
              id: 'd4-bike-finisher',
              nameEn: '10-Min Stationary Bike Cooldown',
              nameFa: '۱۰ دقیقه دوچرخه آرام پایان تمرین',
              reason: 'Flushes lactic acid out of heavy legs with zero impact.',
              sets: 1,
              reps: '10 min easy',
              workSeconds: 600,
              restSeconds: 15,
              timed: true,
              anim: 'bike',
              steps: ['Spin smoothly at light resistance to flush legs cleanly.'],
              spineTip: 'Opens lumbar joints after leg day.'
            }
          ]
        }
      ]
    }
  ],

  boxing: {
    punchKey: [
      { num: '1', name: 'Lead Jab' },
      { num: '2', name: 'Rear Cross' },
      { num: '3', name: 'Lead Hook' },
      { num: '4', name: 'Rear Hook' },
      { num: '5', name: 'Lead Uppercut' },
      { num: '6', name: 'Rear Uppercut' }
    ],
    liveCombos: [
      {
        id: 'combo-jab',
        code: '1 - 1',
        label: 'Double Jab',
        anim: 'aliJab',
        cue: 'Snap two fast jabs, chin tucked behind shoulder.',
        voice: 'Double jab. Jab. Jab.'
      },
      {
        id: 'combo-12',
        code: '1 - 2',
        label: 'Jab → Cross',
        anim: 'aliOneTwo',
        cue: 'Straight jab then pivot back foot into a sharp cross.',
        voice: 'One, two. Jab. Cross.'
      },
      {
        id: 'combo-123',
        code: '1 - 2 - 3',
        label: 'Jab → Cross → Lead Hook',
        anim: 'aliHook',
        cue: 'Straight 1-2, turn hips cleanly into a tight 90-degree lead hook.',
        voice: 'One, two, three. Jab. Cross. Hook.'
      },
      {
        id: 'combo-slip',
        code: 'SLIP → 2',
        label: 'Ali Pull Counter',
        anim: 'aliSlipCounter',
        cue: 'Pull back out of range, spring forward with the sharp right cross.',
        voice: 'Slip back. Then right cross.'
      },
      {
        id: 'combo-uppercut',
        code: '1 - 6 - 3',
        label: 'Jab → Rear Uppercut → Hook',
        anim: 'aliUppercut',
        cue: 'Pop the jab, drive rear uppercut up the middle, finish with lead hook.',
        voice: 'One, six, three. Jab. Uppercut. Hook.'
      },
      {
        id: 'combo-shuffle',
        code: 'SHUFFLE → 1 - 1',
        label: 'Ali Shuffle + Double Jab',
        anim: 'aliShuffle',
        cue: 'Light rapid foot swap, explode out with a crisp double jab.',
        voice: 'Ali shuffle. Then jab, jab.'
      },
      {
        id: 'combo-uppercut-solo',
        code: '5 - 6',
        label: 'Double Uppercut Rip',
        anim: 'aliUppercut',
        cue: 'Bend slightly at knees, drive left then right uppercut cleanly.',
        voice: 'Uppercuts. Left. Right.'
      }
    ],
    drills: [
      {
        id: 'box-jab',
        combo: '1 - 1',
        nameEn: 'Ali Lightning Double Jab',
        nameFa: 'جب دوتایی سریع محمد علی',
        rounds: '2 Rounds × 2:00',
        level: 'Speed & Range',
        anim: 'aliJab',
        cues: [
          'Stay light on the balls of your feet — bounce rhythmically.',
          'Whip the lead hand straight out and snap it right back to your cheek.',
          'Keep your chin tucked and shoulders relaxed until impact.'
        ],
        spineTip: 'Rotate through hips and feet smoothly — never hyperextend lower back.'
      },
      {
        id: 'box-onetwo',
        combo: '1 - 2',
        nameEn: 'Classic 1-2 Jab-Cross',
        nameFa: 'کمبو ۱-۲ (جب و کراس مستقیم)',
        rounds: '2 Rounds × 2:30',
        level: 'Power & Timing',
        anim: 'aliOneTwo',
        cues: [
          'Set up range with a sharp jab (1), then pivot back foot into the cross (2).',
          'Exhale crisply ("shh!") on every punch to brace your core.',
          'Return both gloves immediately to guard.'
        ],
        spineTip: 'Power comes from pivoting the back heel + braced abs, not leaning your spine.'
      },
      {
        id: 'box-hook',
        combo: '1 - 2 - 3',
        nameEn: '1-2-3 Jab, Cross, Lead Hook',
        nameFa: 'کمبو ۱-۲-۳ (جب، کراس، هوک چپ)',
        rounds: '2 Rounds × 2:30',
        level: 'Combination Flow',
        anim: 'aliHook',
        cues: [
          'Throw straight 1-2 to bring opponent guard center.',
          'Pivot lead foot and whip the 3-hook horizontally with elbow at 90°.',
          'Keep rear hand glued to your jaw while hooking.'
        ],
        spineTip: 'Pivot your front foot with the hook so torque stays out of your lower back.'
      },
      {
        id: 'box-slip',
        combo: 'PULL → 2',
        nameEn: 'Ali Lean-Back Pull Counter',
        nameFa: 'ضدحمله معروف محمد علی (جاخالی و کراس)',
        rounds: '2 Rounds × 2:00',
        level: 'Defense & Reflex',
        anim: 'aliSlipCounter',
        cues: [
          'Shift weight smoothly to your back hip to make the punch miss by inches.',
          'Fire the instant right cross (2) as you spring back forward.',
          'Eyes locked forward — float like a butterfly, sting like a bee.'
        ],
        spineTip: 'Hinge cleanly from hips & knees instead of bending backward at the waist.'
      },
      {
        id: 'box-shuffle',
        combo: 'SHUFFLE + 1-2',
        nameEn: 'The Ali Shuffle & Footwork',
        nameFa: 'حرکت پاهای معروف علی شافل + جب',
        rounds: '2 Rounds × 2:00',
        level: 'Cardio & Footwork',
        anim: 'aliShuffle',
        cues: [
          'Rapidly swap lead and rear feet on the balls of your toes.',
          'Stay springy with knees softly bent to absorb impact.',
          'Explode out of the shuffle with a crisp 1-2 combo.'
        ],
        spineTip: 'Stay light on the forefoot — smooth calf bounce keeps impact off your spine.'
      },
      {
        id: 'box-uppercut',
        combo: '1 - 6 - 3',
        nameEn: '1-6-3 Inside Power Rip',
        nameFa: 'کمبو ۱-۶-۳ (جب، آپرکات، هوک)',
        rounds: '2 Rounds × 3:00',
        level: 'Heavy Bag Power',
        anim: 'aliUppercut',
        cues: [
          'Pop the jab (1) to close distance safely.',
          'Drop slightly through the knees and drive rear uppercut (6) upward.',
          'Follow immediately with a tight lead hook (3) and angle out.'
        ],
        spineTip: 'Use leg drive for the uppercut while keeping ribs braced over pelvis.'
      }
    ]
  },

  quickFoods: [
    { id: 'egg2', label: '🥚 2 Boiled Eggs', protein: 12, kcal: 150 },
    { id: 'tuna', label: '🐟 1 Can Tuna (Water)', protein: 17, kcal: 105 },
    { id: 'cottage', label: '🥣 Cottage Cheese (250g)', protein: 30, kcal: 210 },
    { id: 'yogurt', label: '🥛 Greek Yogurt (250g)', protein: 22, kcal: 160 },
    { id: 'whey', label: '🥤 1 Scoop Whey Protein', protein: 25, kcal: 120 },
    { id: 'home', label: '🍛 Chicken / Meat Meal', protein: 35, kcal: 550 }
  ],

  forbidden: [
    { name: 'Lying Leg Curl (پشت پا دستگاه خوابیده)', why: 'باعث قوس شدید کمر زیر فشار همسترینگ می‌شود — حتماً جایش Seated Leg Curl (نشسته) بزنید!' },
    { name: 'Standing Overhead Press (سرشانه ایستاده)', why: 'فشار عمودی + قوس به عقب کمر — جایگزین: Seated Machine Shoulder Press با تکیه‌گاه' },
    { name: 'Barbell Back Squat & Deadlift (اسکات هالتر و ددلیفت)', why: 'فشار عمودی و برشی سنگین روی مهره‌ها — جایگزین: Leg Press کنترل‌شده و Split Squat' },
    { name: 'Bent-Over Barbell Row (زیربغل هالتر خم)', why: 'نگه‌داشتن طولانی کمر در حالت خم زیر وزنه — جایگزین: Chest-Supported Machine Row' },
    { name: 'Back Extension / Cobra / Superman (فیله کمر و قوس عقب)', why: 'مستقیماً مفصل فاست سمت راست کمر را روی هم فشرده و ملتهب می‌کند!' },
    { name: 'Sit-Ups & Weighted Russian Twists (درازونشست و چرخش روسی)', why: 'خم و چرخاندن تکراری دیسک و مفاصل — جایگزین: Dead Bug، RKC Plank و Pallof Press' },
    { name: 'Running / Jumping / Aggressive Bench Arch (دویدن و قوس زیاد پرس سینه)', why: 'ضربه عمودی مداوم به مهره‌ها — جایگزین: دوچرخه ثابت، HIIT دوچرخه و بوکس کنترل‌شده' }
  ]
};
