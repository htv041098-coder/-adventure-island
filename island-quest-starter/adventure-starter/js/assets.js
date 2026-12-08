class AssetManager {
  constructor(manifest) {
    this.data = manifest;
    this.images = new Map();
  }

  async load() {
    await Promise.all(Object.entries(this.data.images).map(async ([id, asset]) => {
      const img = new Image();
      img.src = asset.src;
      await img.decode();
      if (img.naturalWidth !== asset.size[0] || img.naturalHeight !== asset.size[1]) {
        throw new Error('Invalid asset dimensions: ' + asset.src);
      }
      this.images.set(id, img);
    }));
  }

  image(id) { return this.images.get(id); }
}

class SpriteRenderer {
  constructor(context, assets, display) {
    this.g = context;
    this.assets = assets;
    this.display = display;
  }

  frame(id, rect, x, y, w, h) {
    this.g.drawImage(this.assets.image(id), ...rect, this.display.snap(x), this.display.snap(y), w, h);
  }

  frameIndex(clip, ticks) {
    const frame = Math.floor(Math.max(0, ticks) * clip.fps / 60);
    return clip.loop ? frame % clip.frames.length : Math.min(frame, clip.frames.length - 1);
  }

  sprite(id, state, ticks, x, feet, facing, scale) {
    const sprite = this.assets.data.sprites[id];
    const clip = sprite.clips[state] ?? sprite.clips.idle;
    const rect = clip.frames[this.frameIndex(clip, ticks)];
    const [ax, ay] = sprite.anchor;
    const g = this.g;
    g.save();
    g.translate(this.display.snap(x), this.display.snap(feet));
    if (facing < 0) g.scale(-1, 1);
    const size = scale / (sprite.density ?? 1);
    this.frame(sprite.image, rect, -ax * size, -ay * size, rect[2] * size, rect[3] * size);
    g.restore();
  }

  prop(id, x, feet, w, h) {
    const img = this.assets.image(this.assets.data.props[id]);
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    this.g.drawImage(img, this.display.snap(x - width / 2), this.display.snap(feet - height), width, height);
  }

  pose(id, state, elapsed) {
    const sprite = this.assets.data.sprites[id];
    const clip = sprite.clips[state] ?? sprite.clips.idle;
    return clip.saddleOffsets?.[this.frameIndex(clip, elapsed)] ?? sprite.saddle;
  }
}

class AnimationManager {
  states = new WeakMap();

  elapsed(actor, state, frame) {
    const old = this.states.get(actor);
    if (old?.state === state) return frame - old.since;
    this.states.set(actor, { state, since: frame });
    return 0;
  }

  player(actor) {
    if (actor.hp <= 0) return 'death';
    if (actor.recoil > 0) return 'hurt';
    if (!actor.mount && actor.swing > 0) return 'attack';
    if (actor.mount) return 'ride';
    if (actor.climbing) return 'climb';
    if (actor.swimming) return 'swim';
    if (!actor.grounded) return actor.vy < 0 ? 'jump' : 'fall';
    if (Math.abs(actor.vx) > 1.5) return 'run';
    return Math.abs(actor.vx) > 0.28 ? 'walk' : 'idle';
  }

  mount(actor) {
    if (actor.hp <= 0) return 'death';
    if (actor.dash > 0 || actor.mountStrike > 0 || actor.skillCooldown > 22) return 'attack';
    if (actor.flying) return 'fly';
    if (actor.swimming) return 'swim';
    if (!actor.grounded) return actor.vy < 0 ? 'jump' : 'fall';
    const speed = Math.abs(actor.vx);
    return speed > 1.55 ? 'run' : speed > .35 ? 'walk' : 'idle';
  }
}
