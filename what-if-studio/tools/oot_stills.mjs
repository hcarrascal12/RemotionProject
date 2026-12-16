// Storyboard stills for the Ocarina of Time essay: one bundle, one still per scene (and per chapter transition, at
// its title), then a contact sheet.
//   node tools/oot_stills.mjs                  key moment of every scene + every chapter title
//   node tools/oot_stills.mjs 41.4 125.5       stills at these times (seconds)
// Writes out/oot/board/*.jpg and out/oot/storyboard.jpg. STILL_SCALE=1 for full size.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const browserExecutable = process.env.BROWSER_EXECUTABLE || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';

// Read the plan straight from the TypeScript source, so the board always follows it.
const built = await build({ entryPoints: [path.join(root, 'src/oot/plan.ts')], bundle: true, format: 'esm', write: false, platform: 'node' });
const plan = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);

const args = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
const times = args.length
  ? args.map((t) => ({ label: `t${t.toFixed(1).padStart(5, '0')}`, t }))
  : [
      ...plan.SCENES.map((s) => ({
        label: `${s.id}-${s.layout}`,
        // Quotes: near the end, when the page is complete. Others: a few seconds in, after the entrance.
        t: s.layout === 'quote' ? s.e - 1.2 : s.s + Math.min(6, (s.e - s.s) * 0.5),
      })),
      ...plan.ACTS.slice(1).map((a) => ({ label: `CH-${a.id}`, t: a.s - plan.CHAPTER.lead + 1.9 })),
    ].sort((a, b) => a.t - b.t);

const outDir = path.join(root, 'out/oot/board');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const composition = await selectComposition({ serveUrl, id: 'OotEssay', browserExecutable });
let n = 0;
for (const { label, t } of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps));
  const output = path.join(outDir, `${String(n++).padStart(2, '0')}-${label}.jpg`);
  await renderStill({
    composition, serveUrl, output, frame, browserExecutable, imageFormat: 'jpeg', jpegQuality: 85,
    scale: Number(process.env.STILL_SCALE || 0.5), timeoutInMilliseconds: 240000,
  });
  console.log(`${label}  t=${t.toFixed(2)}s  frame ${frame}`);
}

// Contact sheet, 4 columns of 480x270.
const files = readdirSync(outDir).filter((f) => f.endsWith('.jpg')).sort();
const cols = 4;
execFileSync('ffmpeg', [
  '-v', 'error', '-y',
  ...files.flatMap((f) => ['-i', path.join(outDir, f)]),
  '-filter_complex',
  `${files.map((f, i) => `[${i}:v]scale=480:270,drawtext=text='${f.replace('.jpg', '')}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(';')};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`).join('|')}:fill=black`,
  '-frames:v', '1', '-q:v', '3',
  path.join(root, 'out/oot/storyboard.jpg'),
]);
console.log('out/oot/storyboard.jpg');
