// Joins the clips of record.cjs: cross-fades of a second, also from the last shot to the first, so that
// the film can run in a loop without a cut. node tools/film/join.cjs <folder with the clips> [out.mp4]
const { execFileSync } = require('child_process'), path = require('path'), SHOTS = require('./shots.cjs');
const [, , DIR = 'clips', OUT = path.join(__dirname, '../../game/city.mp4')] = process.argv, FADE = 1, DUR = 6.5, K = Object.keys(SHOTS), n = K.length, step = DUR - FADE;
// (the first shot comes once more at the end; the film starts and ends in the middle of it)
const L = [...K, K[0]], F = L.map((k, i) => `[${i}:v]setpts=PTS-STARTPTS,settb=AVTB,fps=24,format=yuv420p[c${i}]`); let last = 'c0';
for (let i = 1; i <= n; i++) { F.push(`[${last}][c${i}]xfade=transition=fade:duration=${FADE}:offset=${(i * step).toFixed(3)}[x${i}]`); last = 'x' + i; }
F.push(`[${last}]trim=start=3:end=${3 + n * step},setpts=PTS-STARTPTS[v]`);
execFileSync('ffmpeg', ['-v', 'error', '-y', ...L.flatMap((k) => ['-i', path.join(DIR, k + '.mp4')]), '-filter_complex', F.join(';'), '-map', '[v]', '-an', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', process.env.CRF || '23', '-maxrate', '6M', '-bufsize', '12M', '-g', '48', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
console.log(OUT, n * step + ' s');
