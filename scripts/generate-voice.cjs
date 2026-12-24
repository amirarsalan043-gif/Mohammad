// Generates the boxing coach voice clips in public/audio/coach/*.m4a using macOS `say`.
// Usage:  npm run voice            (default voice: Samantha)
//         VOICE=Karen npm run voice (try another installed voice)
//
// Clarity tips applied:
//  - Slower speaking rate
//  - Short phrases with real pauses between punch names ([[slnc N]])
//  - 96 kbps AAC @ 44.1 kHz so consonants stay crisp

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const VOICE = process.env.VOICE || 'Samantha';
const RATE = process.env.RATE || '168';
const P = (ms) => ` [[slnc ${ms}]] `;

const CLIPS = {
  test: `Gloves up, champ.${P(250)}The bell and the coach are ready.`,
  prep: `Gloves up.${P(250)}Round one starts in five seconds.`,
  c3: 'Three.',
  c2: 'Two.',
  c1: 'One.',
  fight: `Fight!${P(200)}Hands up.`,
  'round-1': `Round one.${P(200)}Fight!`,
  'round-2': `Round two.${P(200)}Fight!`,
  'round-3': `Round three.${P(200)}Fight!`,
  'round-4': `Round four.${P(200)}Fight!`,
  'round-5': `Round five.${P(200)}Fight!`,
  'round-6': `Round six.${P(200)}Fight!`,
  'next-round': `Next round.${P(200)}Fight!`,

  'combo-jab': `Double jab.${P(300)}Jab.${P(250)}Jab.`,
  'combo-12': `One, two.${P(300)}Jab.${P(250)}Cross.`,
  'combo-123': `One, two, three.${P(300)}Jab.${P(250)}Cross.${P(250)}Hook.`,
  'combo-slip': `Slip back.${P(300)}Then right cross.`,
  'combo-uppercut': `One, six, three.${P(300)}Jab.${P(250)}Uppercut.${P(250)}Hook.`,
  'combo-shuffle': `Ali shuffle.${P(300)}Then jab, jab.`,
  'combo-uppercut-solo': `Uppercuts.${P(300)}Left.${P(250)}Right.`,

  halfway: `Halfway.${P(250)}Keep your hands up.`,
  'ten-sec': `Ten seconds.${P(250)}Fast hands!`,
  break: `Time.${P(300)}Take a break.${P(250)}Drop your hands and breathe.`,
  'break-half': `Halfway through your break.${P(250)}Drink some water.`,
  'break-ten': `Ten seconds.${P(250)}Gloves back up.`,
  'fight-over': `Time.${P(300)}Fight over.${P(250)}Great work, champ.`,

  'hiit-sprint': `Sprint.${P(250)}Go, go, go!`,
  'hiit-easy': `Easy spin.${P(250)}Recover.`,
  'hiit-done': `Bike intervals complete.${P(250)}Great work.`
};

const outDir = path.resolve(__dirname, '../public/audio/coach');
fs.mkdirSync(outDir, { recursive: true });

for (const [id, text] of Object.entries(CLIPS)) {
  const aiff = path.join(outDir, `${id}.aiff`);
  const m4a = path.join(outDir, `${id}.m4a`);
  execFileSync('/usr/bin/say', ['-v', VOICE, '-r', RATE, '-o', aiff, text]);
  execFileSync('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac@44100', '-b', '96000', aiff, m4a]);
  fs.unlinkSync(aiff);
}

console.log(`Generated ${Object.keys(CLIPS).length} clips with voice "${VOICE}" @ ${RATE} wpm -> public/audio/coach/`);
