const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const project = path.resolve(__dirname, '..');
const directory = path.join(project, 'assets');
const source = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
const pngSignature = '89504e470d0a1a0a';
for (const [id, image] of Object.entries(source.images)) {
  const density = image.density ?? 1;
  assert(Number.isInteger(density) && density > 0 && image.size.every(size => size % density === 0),
    id + ' invalid image density');
  const local = path.resolve(project, image.src);
  assert.equal(path.relative(directory, local).startsWith('..'), false, id + ' must be inside assets/');
  const png = fs.readFileSync(local);
  assert.equal(png.subarray(0, 8).toString('hex'), pngSignature, id + ' must be PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], image.size, id + ' dimensions');
}
function validateFrame(image, [x, y, w, h]) {
  const [width, height] = source.images[image].size;
  assert([x, y, w, h].every(Number.isInteger) && x >= 0 && y >= 0 && w > 0 && h > 0 &&
    x + w <= width && y + h <= height, image + ' frame outside image');
}
for (const sprite of Object.values(source.sprites)) {
  assert((sprite.density ?? 1) > 0, sprite.image + ' invalid pixel density');
  for (const clip of Object.values(sprite.clips)) {
    assert(clip.frames.length && clip.fps > 0, sprite.image + ' empty animation');
    for (const rect of clip.frames) validateFrame(sprite.image, rect);
    if (clip.saddleOffsets) assert.equal(clip.saddleOffsets.length, clip.frames.length, sprite.image + ' saddle track');
  }
}
for (const tile of Object.values(source.tiles)) {
  for (const rect of Object.values(tile.frames)) validateFrame(tile.image, rect);
}
for (const material of Object.values(source.materials)) {
  for (const frame of [...material.surface, ...(material.deep ?? [])]) validateFrame(material.image, frame);
}
for (const id of Object.values(source.props)) assert(source.images[id], 'Missing prop ' + id);
for (const scene of Object.values(source.scenes)) {
  for (const [id] of scene.layers) assert(source.images[id], 'Missing parallax layer ' + id);
}
fs.writeFileSync(path.join(directory, 'manifest.js'),
  '// Generated from manifest.json for direct file:// loading.\nconst ASSET_MANIFEST = ' +
  JSON.stringify(source) + ';\n');
console.log('Validated ' + Object.keys(source.images).length + ' PNGs, clips, props and tiles.');
