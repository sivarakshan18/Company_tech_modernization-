// Pixel-diff two screenshots, as a percentage of the frame.
//
//   node scripts/verify/_shot_diff.mjs a.png b.png [threshold]
//
// The repo's screenshots are of a live 3D scene, so a diff is never zero: clouds drift,
// service vehicles move, the crowd walks. Around 1% between frames a second apart is
// normal and documented. What matters is whether a change is CONTENT (a few percent,
// localized) or LAYOUT (tens of percent).
//
// `sharp` is already a dependency (Next pulls it in), so no new package for a check that
// runs by hand.
import sharp from 'sharp';

const [a, b, thresholdArg] = process.argv.slice(2);
const threshold = Number(thresholdArg ?? 12); // per-channel, 0..255

const load = async (file) => {
  const image = sharp(file).ensureAlpha().raw();
  const { data, info } = await image.toBuffer({ resolveWithObject: true });
  return { data, info };
};

const [left, right] = await Promise.all([load(a), load(b)]);

if (left.info.width !== right.info.width || left.info.height !== right.info.height) {
  console.log(
    `size differs: ${left.info.width}x${left.info.height} vs ${right.info.width}x${right.info.height}`,
  );
  process.exit(1);
}

let differing = 0;
const total = left.info.width * left.info.height;
for (let i = 0; i < left.data.length; i += 4) {
  if (
    Math.abs(left.data[i] - right.data[i]) > threshold ||
    Math.abs(left.data[i + 1] - right.data[i + 1]) > threshold ||
    Math.abs(left.data[i + 2] - right.data[i + 2]) > threshold
  ) {
    differing += 1;
  }
}

console.log(
  `${((differing / total) * 100).toFixed(2)}% of ${total} pixels differ by more than ${threshold}/255`,
);
