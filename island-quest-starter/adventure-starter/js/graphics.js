const GraphicsSettings = Object.freeze({
  low: { particles: 45, weatherEvery: 26, layers: 3, lights: false, shadows: false, reflections: false },
  high: { particles: 96, weatherEvery: 11, layers: 4, lights: true, shadows: true, reflections: false },
  ultra: { particles: 170, weatherEvery: 6, layers: 5, lights: true, shadows: true, reflections: true }
});
const FX = {
  dust: ['#d4bd93', 22, 0.014, 4], spark: ['#ffe3a2', 16, .04, 2],
  hurt: ['#fa837d', 19, .025, 2], fruit: ['#fbce7a', 30, .01, 2],
  egg: ['#b2e7bd', 31, .05, 3], bubble: ['#a8e0dc', 36, 0, 3],
  leaf: ['#9abb6c', 104, .004, 3], rain: ['#91bbd1', 38, .015, 2],
  snow: ['#def4eb', 113, .001, 2], smoke: ['#f2a785', 87, -.003, 5],
  glow: ['#f9dda0', 81, .001, 2], boss: ['#f5a286', 35, .019, 4],
  ember: ['#ffc376', 46, -.012, 2], ice: ['#b9f3ff', 24, .018, 3],
  feather: ['#ffe5a1', 31, .006, 3], flame: ['#ff8551', 18, -.024, 3],
  ...Object.fromEntries(Object.entries(ELEMENTS).map(([id, element]) => [
    'trail-' + id, [element.light, id === 'shadow' ? 15 : 26, id === 'fire' || id === 'wind' ? -.025 : .035,
      id === 'earth' || id === 'iron' ? 4 : 2]
  ]))
};

class ParticleSystem {
  pool = Array.from({ length: GraphicsSettings.ultra.particles }, () => ({ life: 0 }));
  cursor = 0;
  shake = 0;
  previous = null;
  exposed = new WeakSet();
  fieldSeen = new WeakSet();

  burst(type, count, x, y, settings, vx = 0, vy = 0) {
    if (!settings.effects) return;
    const maximum = GraphicsSettings[settings.quality].particles;
    const [color, life, gravity, size] = FX[type];
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.cursor++ % maximum];
      const jitter = count === 1 ? .21 : 1.65;
      Object.assign(p, {
        type, color, gravity, size, x, y,
        max: life, life: Math.round(life * (.63 + Math.random() * .37)),
        vx: vx + (Math.random() - .5) * jitter,
        vy: vy + (Math.random() - .64) * jitter
      });
    }
  }

  advance(game, camera, frame, settings) {
    const { player: p, world } = game;
    if (game.screen !== 'play') return;
    const quality = GraphicsSettings[settings.quality];
    const x = p.x + p.w / 2;
    const y = p.y + p.h;
    const current = { world: world.items, p, floor: p.grounded, hp: p.hp, swing: p.swing, mountStrike: p.mountStrike,
      count: game.collected.size, effects: settings.effects, quality: settings.quality };
    const old = this.previous;
    this.previous = current;
    const same = old?.world === current.world && old.p === p;
    if (!same || old.effects !== settings.effects || old.quality !== settings.quality) {
      this.pool.forEach(particle => { particle.life = 0; });
      this.shake = 0;
      this.exposed = new WeakSet();
      this.fieldSeen = new WeakSet();
    }
    if (!settings.effects) return;
    if (p.grounded && !p.swimming && Math.abs(p.vx) > .72 && frame % 7 === 0) {
      this.burst('dust', 2, x, y - 2, settings, -p.facing * .64, -.45);
    }
    if (same && !old.floor && p.grounded && !p.swimming) {
      this.burst('dust', 7, x, y - 1, settings, 0, -.58);
    }
    if (same && p.hp < old.hp) {
      this.burst('hurt', 10, x, y - 10, settings, 0, -.53);
      this.shake = 7;
    }
    if (p.swing > (same ? old.swing : 0)) {
      this.burst('spark', 8, x + 11 * p.facing, y - 10, settings, p.facing, -.2);
    }
    const action = game.combat.motion.current;
    if (!action && p.mount && game.inventory.level(p.mount) >= 2 && p.mountStrike > (same ? old.mountStrike : 0)) {
      const element = DINO_COMBAT[p.mount].element;
      this.burst('trail-' + element, settings.quality === 'low' ? 4 : 8,
        x + p.facing * 13, y - 14, settings, p.facing * .85, -.5);
    }
    for (const field of game.combat.fields) {
      if (field.delay || field.age > 6 || this.fieldSeen.has(field) ||
          field.x < camera.x - 45 || field.x > camera.x + VIEW_WIDTH + 45) continue;
      this.fieldSeen.add(field);
      this.burst('trail-' + field.element, settings.quality === 'low' ? 3 : 7,
        field.x, field.y, settings, 0, -.65);
    }
    if (action?.kind === 'breath' && frame % 4 === 0) {
      const flame = game.combat.fields.find(field => field.tether === action);
      if (flame?.reach >= 23) {
        this.burst('flame', 3, flame.x + action.facing * 4, flame.y, settings, action.facing * 1.1, -.23);
      }
    }
    if (same && current.count > old.count) {
      const id = [...game.collected].at(-1);
      const item = world.items.find(item => item.id === id);
      const egg = item && Object.hasOwn(DINOSAURS, item.kind);
      this.burst(egg ? 'egg' : 'fruit', egg ? 18 : 11, x, y - 12, settings, 0, -.72);
    }
    if (p.swimming && frame % 11 === 0) this.burst('bubble', 1, x, y - 14, settings, 0, -.57);
    if ((p.dash || p.flying) && frame % 3 === 0) {
      const type = { blue: 'ice', green: 'leaf', horn: 'ember' }[p.mount] ?? 'feather';
      this.burst(type, settings.quality === 'low' ? 2 : 4,
        x - p.facing * 8, y - 7, settings, -p.facing * 1.1, -.22);
    }
    for (const shot of game.shots) {
      if (!['red', 'aqua', 'fireball'].includes(shot.style) || frame % 3 !== 0) continue;
      if (shot.x < camera.x - 20 || shot.x > camera.x + VIEW_WIDTH + 20) continue;
      this.burst(shot.style === 'aqua' ? 'bubble' : 'flame', 2,
        shot.x + shot.w / 2, shot.y + shot.h / 2, settings, -Math.sign(shot.vx) * .72, -.44);
    }
    if (frame % quality.weatherEvery === 0) {
      const kind = { village: 'leaf', jungle: 'leaf', cave: 'glow', beach: 'rain',
        reef: 'bubble', snow: 'snow', volcano: Math.floor(frame / quality.weatherEvery) % 2 ? 'smoke' : 'ember',
        castle: 'glow' }[world.theme];
      const rising = ['smoke', 'bubble', 'ember'].includes(kind);
      this.burst(kind, 1, camera.x + Math.random() * VIEW_WIDTH,
        camera.y + (rising ? VIEW_HEIGHT - 23 : kind === 'glow' ? Math.random() * VIEW_HEIGHT : -3),
        settings, kind === 'snow' ? .28 : -.22, rising ? -.39 : kind === 'rain' ? 3.2 : .4);
    }
    for (const enemy of world.enemies) {
      if (enemy.isBoss && enemy.hp > 0 && Math.abs(enemy.x - p.x) < 150 && !this.exposed.has(enemy)) {
        this.exposed.add(enemy);
        this.burst('boss', 28, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, settings, 0, -.58);
        this.shake = 10;
      }
      if (enemy.flash === 6) this.burst('spark', 5, enemy.x + enemy.w / 2, enemy.y + 4, settings);
    }
    this.shake = Math.max(0, this.shake - 1);
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life--;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
    }
  }

  draw(g, camera, settings, frame) {
    if (!settings.effects) return;
    const maximum = GraphicsSettings[settings.quality].particles;
    for (let i = 0; i < maximum; i++) {
      const p = this.pool[i];
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);
      if (p.life <= 0 || x < -12 || x > VIEW_WIDTH + 12 || y < -12 || y > VIEW_HEIGHT + 12) continue;
      g.globalAlpha = Math.min(.94, p.life / p.max);
      if (p.type === 'smoke' || p.type === 'glow') {
        const size = p.type === 'smoke' ? 8 + (1 - p.life / p.max) * 10 : 5;
        g.globalAlpha *= .36;
        g.fillStyle = p.color;
        g.beginPath();
        g.arc(x, y, size / 2, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha *= 2.5;
      }
      g.fillStyle = p.color;
      if (p.type === 'bubble') {
        g.strokeStyle = p.color;
        g.strokeRect(x, y, p.size, p.size);
      } else if (p.type === 'rain') {
        g.fillRect(x, y, 1, 7);
      } else {
        const flutter = p.type === 'leaf' && (frame + i) % 13 < 6;
        g.fillRect(x, y, flutter ? 2 : p.size, flutter ? p.size : 2);
      }
    }
    g.globalAlpha = 1;
  }
}

function mountGesture(move) {
  const ease = (time, duration) => {
    const t = clamp(time / duration, 0, 1);
    return t * t * (3 - 2 * t);
  };
  if (!move) return { lean: 0, jaw: 0, tail: 0 };
  const follow = move.tick - move.windup;
  const settle = 1 - ease(follow, move.active + move.recovery);
  if (move.kind === 'bite') {
    const opening = ease(move.tick, move.windup * .8);
    const snap = ease(follow + 1, 3);
    const lean = -2.5 * opening + 7 * ease(follow + 2, 4);
    return { lean: lean * settle, jaw: opening * (1 - .86 * snap) * 9 * settle, tail: -.18 * settle };
  }
  if (move.kind === 'sweep') {
    const gather = ease(move.tick, move.windup * .8);
    const lash = ease(follow + 2, 6);
    return { lean: (2 * gather - 4 * lash) * settle, jaw: 0, tail: (-.65 * gather + 1.48 * lash) * settle };
  }
  return { lean: 0, jaw: 0, tail: 0 };
}

class SkillEffects {
  constructor(g, display) {
    this.g = g;
    this.display = display;
  }

  pixel(x, y, width, height, color) {
    this.g.fillStyle = color;
    this.g.fillRect(this.display.snap(x), this.display.snap(y), width, height);
  }

  ring(x, y, radiusX, radiusY, angle, span, color) {
    for (let i = 0; i <= 14; i++) {
      const a = angle + span * i / 14;
      this.pixel(x + Math.cos(a) * radiusX, y + Math.sin(a) * radiusY, 2, 2, color);
    }
  }

  upgradeTrail(x, y, frame, level, radius) {
    if (level < 2) return;
    const gold = level === 3;
    const angle = frame * .24;
    this.ring(x, y, radius, radius * .72, angle, 2.45, gold ? '#ffcb74' : '#8ff4df');
    if (gold) this.ring(x, y, radius + 4, radius * .72 + 3, angle + Math.PI, 1.7, '#fff1bf');
  }

  swing(actor, position, cam, frame) {
    if (!actor.swing || actor.swingLevel < 2) return;
    const x = position.x + actor.w / 2 + actor.facing * 13 - cam.x;
    const y = position.y + 8 - cam.y;
    this.upgradeTrail(x, y, frame, actor.swingLevel, 13 + (10 - actor.swing) * .7);
  }

  mountedStrike(actor, position, cam, frame, level, fancy) {
    const dino = DINOSAURS[actor.mount];
    const attack = dino.attack;
    const facing = actor.facing;
    const x = position.x + actor.w / 2 - cam.x;
    const y = position.y + 6 - cam.y;
    if (attack.style === 'tail' && actor.strikeMove === 'basic') {
      this.tailTrail(x, y + 2, facing, (10 - actor.mountStrike) / 9, dino.color, fancy);
      return;
    }
    const swing = ['bite', 'claw', 'sweep', 'air', 'lunge', 'echo'].includes(actor.strikeMove);
    if (attack.speed && !swing) {
      this.pixel(x + facing * 13, y - 4, 3, 2, dino.color);
    } else {
      const angle = facing < 0 ? Math.PI - .65 : -.65;
      const sweep = attack.sweep || actor.strikeMove === 'sweep';
      const center = x + (sweep ? 0 : facing * 8);
      this.ring(center, y + 3, sweep ? 25 : 14, attack.style === 'claw' ? 9 : 11,
        sweep ? (10 - actor.mountStrike) * .23 : angle,
        sweep ? Math.PI * 1.75 : 1.45, dino.color);
      if (attack.style === 'claw') this.ring(center, y + 5, 11, 7, angle, 1.35, '#ffebba');
      if (fancy) this.upgradeTrail(center, y + 3, frame, level, 18);
    }
  }

  bodyMotion(move) {
    if (!move) return { x: 0, y: 0 };
    const progress = clamp(move.tick / move.windup, 0, 1);
    const recovery = Math.max(0, 1 - (move.tick - move.windup) / (move.active + move.recovery));
    if (move.kind === 'bite' || move.kind === 'sweep') {
      const { lean, tail } = mountGesture(move);
      return { x: move.facing * lean, y: move.kind === 'bite' ? Math.abs(lean) * -.22 : Math.abs(tail) * -1.3 };
    }
    if (move.ground) return { x: 0, y: move.tick <= move.windup ? -Math.round(progress * 5) : Math.round(2 * recovery) };
    if (move.kind === 'roar' || move.kind === 'breath') {
      return { x: -move.facing * (move.tick < move.windup ? 3 * progress : 0),
        y: move.tick < move.windup ? -2 * progress : -.5 * recovery };
    }
    return { x: move.facing * (move.tick < move.windup ? -4 * progress : 6 * recovery),
      y: move.kind === 'wingbeat' ? -3 * recovery : 0 };
  }

  tailTrail(x, y, facing, progress, color, fancy) {
    const g = this.g;
    const fade = Math.sin(clamp(progress, 0, 1) * Math.PI);
    const start = facing > 0 ? 2.7 - progress * 2.5 : .5 + progress * 2.5;
    g.save();
    g.globalAlpha = fade * .67;
    this.ring(x, y, 25, 8, start, 1.45, color);
    if (fancy) {
      g.globalAlpha = fade * .27;
      this.ring(x, y + 1, 21, 6, start + .28, .88, '#fff0c4');
    }
    g.restore();
  }

  action(move, position, cam, frame, fancy) {
    const p = move.player, facing = move.facing;
    const x = position.x + p.w / 2 - cam.x, y = position.y + p.h - cam.y;
    const { color, light } = ELEMENTS[move.element] ?? ELEMENTS.earth;
    const charged = move.tick > move.windup;
    const active = charged && move.tick < move.windup + move.active;
    if (!charged && (move.ground || move.kind === 'roar')) {
      const radius = 8 + move.tick / move.windup * 7;
      this.ring(x, y - (move.kind === 'roar' ? 20 : 1), radius, radius * .33, frame * .15, 4.8, color);
    }
    if (move.kind === 'bite' && charged && move.tick < move.windup + 4) {
      const jawX = x + facing * (p.w / 2 + move.reach - 2);
      const jawY = y - 17;
      this.pixel(jawX + facing * 4, jawY, 2, 1, light);
      this.pixel(jawX + facing * 6, jawY - 3, 1, 2, color);
    }
    if (move.kind === 'sweep' && move.tick >= move.windup - 1) {
      const progress = (move.tick - move.windup + 1) / (move.active + move.recovery + 1);
      this.tailTrail(x, y - 7, facing, progress, color, fancy);
    }
    if (move.kind === 'wingbeat' && active) {
      for (const d of [-1, 1]) {
        this.ring(x + d * 21, y - 13, 14, 12, d < 0 ? 1.8 : -1.34, 2.4, color);
      }
    }
    if (move.kind === 'bash' && active) this.pixel(x + facing * (p.w / 2 + move.reach - 1), y - 12, 4, 3, light);
  }

  cast(position, cam, frame, cast) {
    const { color, light } = ELEMENTS[DINO_COMBAT[cast.id].element];
    const x = position.x + 6 - cam.x, y = position.y + 1 - cam.y;
    const radius = 11 + cast.time * .68;
    this.ring(x, y, radius, radius * .65, frame * .33, Math.PI * 2, color);
    this.ring(x, y, radius + 4, radius * .8, -frame * .22, 3.4, light);
    this.pixel(x - 1, y - 24 - cast.time / 4, 3, 7, light);
  }

  combatField(field, cam, frame, fancy) {
    const { color, light } = ELEMENTS[field.element];
    const x = field.x - cam.x, y = field.y - cam.y;
    const radius = field.width / 2;
    this.g.globalAlpha = field.delay ? .38 : Math.max(.36, 1 - field.age / field.life);
    if (field.delay) {
      this.pixel(x - radius * .55, y + 12, radius * 1.1, 1, color);
    } else if (field.radiusWave) {
      const reach = field.age / field.life * radius;
      if (field.floor !== null) {
        for (const d of [-1, 1]) {
          const groundedReach = field.fronts?.[d < 0 ? 0 : 1] ?? 0;
          if (groundedReach <= 0) continue;
          const front = x + d * groundedReach;
          for (let i = 0; i < (fancy ? 7 : 4); i++) {
            if (i * 3 > groundedReach) break;
            const px = front - d * (i * 3);
            const dy = (i % 3) * 2;
            this.pixel(px, y - 2 - dy, 4, 2, i % 2 ? light : color);
            this.pixel(px, y - 6 - dy - (field.age + i * 4) % 12, 2 + i % 2, 2, color);
          }
          if (field.kind === 'quake') {
            for (let i = 0; i < groundedReach; i += 4) {
              const fissureY = y + 1 + (i % 12 === 0 ? 2 : 0);
              this.pixel(x + i * d, fissureY, 4, 2, '#49344d');
              if (i % 8 === 0) this.pixel(x + i * d, fissureY + 1, 2, 1, light);
            }
          }
        }
      } else {
        this.ring(x, y - 5, reach, Math.max(3, reach * .41), frame * .03, Math.PI * 2, color);
        this.ring(x, y - 5, Math.max(3, reach - 6), Math.max(2, reach * .34), 0, Math.PI * 2, light);
      }
    } else if (field.kind === 'breath') {
      const length = field.reach;
      const origin = x;
      const streams = fancy ? 17 : 10;
      this.g.globalAlpha = .86;
      for (let offset = 0; offset < Math.min(length, 38); offset += 3) {
        const curl = Math.round(Math.sin(frame * .45 - offset * .25) * offset * .13);
        const plume = 3 + Math.floor(offset * .14);
        const px = origin + field.cone * offset;
        this.pixel(px - 1, y + curl - plume, 4, plume * 2, color);
        this.pixel(px - 1, y + curl - 1, 4, Math.max(2, plume - 1), light);
      }
      this.g.globalAlpha = .71;
      for (let i = 0; i < streams && length > 0; i++) {
        const phase = (i / streams + frame * .105) % 1;
        const px = origin + phase * length * field.cone;
        const spread = 4 + phase * 14;
        const py = y + Math.sin(i * 2.3 + frame * .5) * spread;
        this.pixel(px, py, 3 + (i % 4), 3 + i % 3, phase < .33 ? light : phase < .7 ? color : '#c65454');
      }
      this.g.globalAlpha = .92;
      this.pixel(origin - 2, y - 2, 7, 5, light);
    } else if (field.kind === 'head-impact') {
      const distance = 2 + field.age;
      for (const side of [-1, 1]) {
        this.pixel(x + side * distance, y - field.age * .45, 3, 2, color);
        this.pixel(x + side * (distance * .55), y - 2 - field.age * .7, 2, 2, light);
      }
    } else if (field.kind === 'embers') {
      for (let i = 0; i < 5; i++) {
        const px = x - 8 + i * 4;
        const height = 2 + (frame + i * 3) % 6;
        this.pixel(px, y + 4 - height, 3, height, i % 2 ? light : color);
      }
    } else if (field.kind === 'chain') {
      for (let i = 0; i <= 12; i++) {
        const step = i / 12;
        this.pixel(field.from.x - cam.x + (field.x - field.from.x) * step,
          field.from.y - cam.y + (field.y - field.from.y) * step + (i % 3 - 1) * 2, 3, 2, i % 2 ? light : color);
      }
    } else if (['meteor', 'lightning', 'rain'].includes(field.kind)) {
      for (let i = 0; i < (fancy ? 8 : 5); i++) {
        const dy = i * 10;
        const offset = field.kind === 'lightning' ? (i % 3 - 1) * 4 : -i * 3;
        this.pixel(x + offset, y - dy + (field.kind === 'lightning' ? 0 : field.age * .7), 3, 10, i % 2 ? light : color);
      }
    } else if (field.kind === 'cone') {
      for (let i = 0; i < 9; i++) {
        const lx = x + (i / 9 - .5) * field.width * field.cone;
        const height = 3 + (field.height - 6) * i / 9;
        this.pixel(lx, y - height / 2, field.width / 9 + .5, height, color);
        this.pixel(lx, y + (i % 3 - 1), 4, 2, light);
      }
    } else if (field.kind === 'beam') {
      this.pixel(x - radius, y - 3, field.width, 4, color);
      this.pixel(x - radius, y - 1, field.width, 2, light);
      if (fancy) this.pixel(x - radius * .7, y + 7, field.width * .62, 1, color);
    } else if (['spikes', 'quake', 'grove', 'thorns'].includes(field.kind)) {
      const points = fancy ? 9 : 5;
      for (let i = 0; i < points; i++) {
        const sx = x - radius + field.width * i / points;
        const rise = (i % 3 + 1) * 4 + 3;
        this.pixel(sx, y + 15 - rise, 4, rise, color);
        this.pixel(sx + 1, y + 12 - rise, 2, rise, light);
      }
    } else {
      const tall = ['vortex', 'hurricane', 'tide', 'blizzard'].includes(field.kind);
      const height = tall ? field.height * .42 : 12;
      this.ring(x, y, radius, height, frame * .20, 5.3, color);
      if (fancy) this.ring(x, y, radius * .83, height * .75, -frame * .16, 3.9, light);
    }
    this.g.globalAlpha = 1;
  }

  mount(actor, position, cam, frame, level) {
    if (!actor.dash && !actor.flying && !actor.shield && actor.skillCooldown < 24) return;
    const x = position.x + actor.w / 2 - cam.x;
    const y = position.y + actor.h - cam.y;
    const direction = actor.facing;
    if (actor.dash || actor.flying || actor.shield || actor.skillCooldown >= 24 && ['red', 'aqua'].includes(actor.mount)) {
      this.upgradeTrail(x, y - 14, frame, level, 26);
    }
    if (actor.shield) {
      const rotation = frame * .09;
      this.ring(x, y - 17, 25, 20, rotation, Math.PI * 2, '#4ca98d');
      this.ring(x, y - 17, 25, 20, rotation, 2.1, '#c4ffe2');
      this.ring(x, y - 17, 25, 20, rotation + Math.PI, 2.1, '#c4ffe2');
      return;
    }
    if (actor.mount === 'horn' && actor.dash) {
      const angle = direction > 0 ? -.9 : Math.PI - .9;
      this.ring(x + direction * 7, y - 15, 24, 13, angle, 1.8, '#ffd290');
      this.ring(x + direction * 9, y - 15, 27, 15, angle + .2, 1.4, '#a86a70');
      return;
    }
    if (actor.mount === 'green' && actor.dash) {
      this.ring(x, y - 11, 24, 13, frame * .37, 4.6, '#79d263');
      this.ring(x, y - 11, 21, 11, frame * .37 + .3, 3.6, '#e4ffa1');
      return;
    }
    if (actor.mount === 'blue' && actor.dash || actor.flying) {
      const ice = actor.mount === 'blue';
      for (let i = 0; i < 6; i++) {
        const drift = (frame * 2 + i * 6) % 31;
        const lx = x - direction * drift;
        const ly = y - 5 - i * (ice ? 2 : 4);
        this.pixel(lx, ly, 9 - i, 1, ice ? '#69bbfb' : '#e3b966');
        this.pixel(lx + direction * 4, ly - 1, 3, 1, ice ? '#deffff' : '#fff7cb');
      }
      return;
    }
    if (actor.mount === 'red' || actor.mount === 'aqua') {
      const t = 32 - actor.skillCooldown;
      this.ring(x + direction * (13 + t), y - 11, 3 + t, 5 + t, -1.7 + (direction < 0 ? Math.PI : 0), 3.4,
        actor.mount === 'red' ? '#ffc26d' : '#a7fff0');
    }
  }

  mountMark(actor, x, feet) {
    const side = actor.facing;
    if (actor.mount === 'horn') {
      for (let i = 0; i < 5; i++) {
        this.pixel(x + side * (12 + i), feet - 28 - i * 1.35, i < 3 ? 3 : 2, 2, '#5f3d4c');
        this.pixel(x + side * (13 + i), feet - 28 - i * 1.35, 2, 1, i < 2 ? '#e0a65e' : '#fff3bd');
      }
    } else if (actor.mount === 'shell') {
      for (let i = 0; i < 4; i++) {
        const px = x - side * (5 + i * 4);
        const py = feet - 22 + i % 2;
        this.pixel(px, py, 5, 8 - i, '#345553');
        this.pixel(px + 1, py + 1, 3, 4, '#71b695');
        this.pixel(px + 1, py + 1, 2, 1, '#dbed9d');
      }
    }
  }

  shot(shot, position, cam, frame, fancy) {
    const x = position.x + shot.w / 2 - cam.x;
    const y = position.y + shot.h / 2 - cam.y;
    const direction = Math.sign(shot.vx);
    if (fancy && shot.level > 1) this.upgradeTrail(x, y, frame, shot.level, 8);
    switch (shot.style) {
      case 'element': {
        const element = ELEMENTS[shot.element];
        this.pixel(x - 4, y - 3, 8, 6, element.color);
        this.pixel(x - 2, y - 2, 5, 3, element.light);
        if (fancy) this.pixel(x - direction * 8, y + frame % 5 - 2, 4, 1, element.light);
        break;
      }
      case 'boomerang': {
        const g = this.g;
        g.save();
        g.translate(this.display.snap(x), this.display.snap(y));
        g.rotate(frame * .4 * (shot.returning ? -1 : 1));
        this.pixel(-5, -2, 8, 2, shot.color);
        this.pixel(2, -1, 2, 6, shot.level === 3 ? '#f8ffcb' : shot.color);
        g.restore();
        break;
      }
      case 'iceShard':
        this.pixel(x - 5, y - 1, 9, 3, '#5aa5d6');
        this.pixel(x - 2, y - 2, 5, 4, '#b5ecfd');
        this.pixel(x + direction * 3, y, 2, 1, '#eefdf1');
        break;
      case 'bubbleShot':
        this.ring(x, y, 4, 3, 0, Math.PI * 2, '#6ad7cf');
        this.pixel(x - 1, y - 2, 2, 1, '#efffda');
        break;
      case 'gust':
        this.pixel(x - 6, y - 2, 9, 1, '#d7b36c');
        this.pixel(x - 4, y, 10, 2, '#fff0b1');
        this.pixel(x - 6, y + 3, 7, 1, '#ead386');
        break;
      case 'emberShot':
        this.pixel(x - 3, y - 3, 6, 6, '#b7515e');
        this.pixel(x - 2, y - 2, 4, 4, '#ff9957');
        this.pixel(x, y - 1, 2, 2, '#fff1b5');
        break;
      case 'spore':
        this.pixel(x - 4, y - 2, 8, 4, '#6aa670');
        this.pixel(x - 2, y - 3, 4, 6, '#a9d980');
        this.pixel(x, y - 1, 2, 2, '#e9ffc2');
        break;
      case 'axe': {
        const g = this.g;
        g.save();
        g.translate(this.display.snap(x), this.display.snap(y));
        g.rotate((Math.floor(frame / 3) % 4) * Math.PI / 2 * direction);
        this.pixel(-1, -3, 2, 9, '#a36b49');
        this.pixel(-4, -4, 7, 5, '#475f71');
        this.pixel(-5, -3, 7, 3, shot.color);
        this.pixel(-4, -3, 3, 1, '#f7f3ce');
        g.restore();
        break;
      }
      case 'fireball':
        this.pixel(x - 5, y - 3, 10, 7, '#9b375d');
        this.pixel(x - 4, y - 4, 8, 8, '#ff8f51');
        this.pixel(x - 2, y - 3, 5, 6, '#ffd579');
        this.pixel(x - 1, y - 1, 3, 3, '#fff3bf');
        if (fancy) this.ring(x, y, 9, 6, frame * .3, Math.PI, '#ffa269');
        break;
      case 'red':
        this.pixel(x - 4, y - 3, 9, 7, '#e64b3e');
        this.pixel(x - 3, y - 2, 8, 5, '#ffaa58');
        this.pixel(x - 1, y - 1, 5, 3, '#ffe9aa');
        if (fancy) {
          for (let i = 1; i <= 5; i++) {
            this.pixel(x - direction * (i * 3 + 2), y + ((frame + i * 3) % 7) - 3,
              4, 2, i < 3 ? '#ff9c55' : '#ce4d50');
          }
        }
        break;
      case 'aqua':
        this.ring(x, y, 7, 6, 0, 6.29, '#64dcd5');
        this.ring(x, y, 4, 3, frame * .28, 4.4, '#d5fff1');
        if (fancy) this.ring(x - direction * 7, y, 8, 8, frame * -.18, 4.3, '#489daf');
        break;
      case 'arrow':
        this.pixel(x - 7, y, 14, 1, '#b9eaa0');
        this.pixel(x + direction * 5, y - 1, 2, 3, '#fff1ba');
        this.pixel(x - direction * 7, y - 1, 2, 3, '#6cb892');
        break;
      case 'ring':
        this.ring(x, y, 5, 4, frame * .34, 6.29, '#9c66c1');
        this.ring(x, y, 5, 4, frame * .34, 2.6, '#ffe8ff');
        break;
      default:
        this.pixel(x - shot.w / 2, y - shot.h / 2, shot.w, shot.h, shot.color);
        this.pixel(x - shot.w / 2 + 1, y - shot.h / 2 + 1, Math.max(1, shot.w - 2), 1, '#fff0c6');
    }
  }
}

const ambient = {
  village: ['#f4cb724a', '#3b3b5c19'], jungle: ['#d0de874d', '#21474120'],
  beach: ['#ffe9a95c', '#20758e14'], cave: ['#ad88e34d', '#271b3b32'],
  reef: ['#80dfdc61', '#25478032'], snow: ['#e2f7fb50', '#425f9820'],
  volcano: ['#ff785d68', '#652c4824'], castle: ['#f3adcd4b', '#2b224b30']
};

class LightingSystem {
  constructor(g, display) {
    this.g = g;
    this.display = display;
    this.masks = new Map();
  }

  mask(color, size) {
    const id = color + size;
    if (this.masks.has(id)) return this.masks.get(id);
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = size * 2;
    const g = sprite.getContext('2d');
    const gradient = g.createRadialGradient(size, size, 1, size, size, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, '#00000000');
    g.fillStyle = gradient;
    g.fillRect(0, 0, size * 2, size * 2);
    this.masks.set(id, sprite);
    return sprite;
  }

  shadow(world, actor, position, camera, quality) {
    if (!quality.shadows) return;
    const x = position.x + actor.w / 2;
    const feet = position.y + actor.h;
    const col = Math.floor(x / TILE);
    const first = Math.floor((feet + .05) / TILE);
    for (let row = first; row <= first + 3; row++) {
      const kind = world.tilemap.at(col, row);
      if (kind !== '#' && kind !== '=' || world.tilemap.waterAt(col, row - 1)) continue;
      const distance = Math.max(0, row * TILE - feet);
      if (distance > 50) return;
      const sx = this.display.snap(x - camera.x), sy = this.display.snap(row * TILE - camera.y + .3);
      const half = Math.round((actor.isBoss ? 17 : actor.mount ? 14 : 8) + distance / 13);
      const g = this.g;
      g.globalAlpha = Math.max(.11, .42 - distance * .006);
      g.fillStyle = '#172037';
      g.fillRect(sx - half + 2, sy, half * 2 - 4, 1);
      g.fillRect(sx - half, sy + 1, half * 2, 1);
      g.fillRect(sx - half + 3, sy + 2, half * 2 - 6, 1);
      g.globalAlpha = 1;
      return;
    }
  }

  draw(world, camera, frame, quality) {
    const g = this.g;
    const [light, tint] = ambient[world.theme];
    g.fillStyle = tint;
    g.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    const horizontal = this.display.snap(92 - (camera.x * .22) % 148);
    g.drawImage(this.mask(light, 104), horizontal, world.theme === 'volcano' ? 74 : -104);
    if (quality.reflections) {
      g.globalAlpha = .5;
      g.drawImage(this.mask(light, 74), -34, world.theme === 'volcano' ? 83 : -65);
      g.globalAlpha = 1;
    }
    for (const enemy of world.enemies) {
      if (!enemy.isBoss || !enemy.telegraph || enemy.hp <= 0) continue;
      const x = this.display.snap(enemy.x + enemy.w / 2 - camera.x);
      if (x < -60 || x > VIEW_WIDTH + 60) continue;
      const y = this.display.snap(enemy.y + enemy.h / 2 - camera.y);
      g.globalAlpha = .4 + (Math.sin(frame / 2.7) + 1) * .24;
      g.drawImage(this.mask('#ffb778cf', 32), x - 32, y - 32);
      g.globalAlpha = 1;
    }
  }
}
