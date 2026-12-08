const scenery = {
  village: ['hut', 'flower', 'fern', 'tent'],
  jungle: ['fern', 'flower', 'jungle-plant', 'mushroom'],
  cave: ['blue-mushroom', 'blue-mushroom', 'mushroom'],
  beach: ['jungle-plant', 'tent', 'fern'],
  reef: ['jungle-plant', 'blue-mushroom', 'fern'],
  snow: ['blue-mushroom', 'fern'],
  volcano: ['mushroom', 'blue-mushroom'],
  castle: ['fern', 'jungle-plant', 'blue-mushroom']
};
const decoSizes = {
  hut: [72, 103], tent: [52, 39], flower: [24, 13], fern: [15, 20],
  'jungle-plant': [17, 22], mushroom: [14, 13], 'blue-mushroom': [15, 14]
};

class ParallaxManager {
  constructor(context, assets, display) {
    this.g = context;
    this.assets = assets;
    this.display = display;
  }

  draw(area, camera, foreground, quality) {
    const layers = this.assets.data.scenes[area].layers;
    for (let i = foreground ? layers.length - 1 : 0;
      i < (foreground ? layers.length : Math.min(quality.layers, layers.length - 1)); i++) {
      const [id, horizontal, vertical] = layers[i];
      const image = this.assets.image(id);
      const density = this.assets.data.images[id].density ?? 1;
      const width = image.naturalWidth / density;
      const height = image.naturalHeight / density;
      const offset = ((this.display.snap(camera.x * horizontal) % width) + width) % width;
      const y = this.display.snap((i === 0 ? Math.max(0, camera.y) : camera.y) * vertical);
      if (foreground) this.g.globalAlpha = .49;
      for (let x = -offset; x < VIEW_WIDTH; x += width) this.g.drawImage(image, x, -y, width, height);
      this.g.globalAlpha = 1;
    }
  }
}

class TileRenderer {
  constructor(sprites, assets) {
    this.sprites = sprites;
    this.assets = assets;
  }

  draw(world, camera, tick, quality) {
    const { tilemap, theme } = world;
    const { image, frames } = this.assets.data.tiles[theme];
    const left = Math.max(0, Math.floor(camera.x / TILE));
    const right = Math.min(tilemap.width, Math.ceil((camera.x + VIEW_WIDTH) / TILE));
    const top = Math.max(0, Math.floor(camera.y / TILE));
    const bottom = Math.min(tilemap.height, Math.ceil((camera.y + VIEW_HEIGHT) / TILE));
    const waterFrame = Math.floor(tick / 9) % 4;
    const sprite = this.sprites;
    const { water, lava } = this.assets.data.materials;
    for (let col = left; col < right; col++) {
      for (let row = top; row < bottom; row++) {
        const kind = tilemap.at(col, row);
        const x = col * TILE - camera.x;
        const y = row * TILE - camera.y;
        if (tilemap.waterAt(col, row)) {
          const surface = !tilemap.waterAt(col, row - 1);
          const frames = surface ? water.surface : water.deep;
          sprite.frame(water.image, frames[waterFrame], x, y, TILE, TILE);
          if (quality.reflections && (col + row) % 3 === 0) {
            const g = sprite.g;
            const shimmer = Math.floor(tick / 5 + col) % 11;
            g.fillStyle = surface ? '#fff1ba81' : '#a5eede3a';
            g.fillRect(sprite.display.snap(x + shimmer), sprite.display.snap(y + (surface ? 2 : 8)),
              4, 1 / sprite.display.scale);
          }
        }
        if (kind === '^') sprite.frame(lava.image, lava.surface[waterFrame], x, y + 4, TILE, 12);
        if (kind === 'H') sprite.prop('climb', x + 8, y + 16, 8, 16);
        if (kind !== '#' && kind !== '=') continue;
        const leftEdge = col === 0 || tilemap.at(col - 1, row) !== kind;
        const rightEdge = col === tilemap.width - 1 || tilemap.at(col + 1, row) !== kind;
        const suffix = leftEdge ? rightEdge ? 'Single' : 'Left' : rightEdge ? 'Right' : '';
        let frame;
        if (kind === '=') frame = frames['platform' + suffix];
        else if (tilemap.at(col, row - 1) === '#') frame = frames['fill' + suffix] ?? frames.fill;
        else frame = frames[suffix ? suffix.toLowerCase() : 'top'];
        sprite.frame(image, frame, x, y, TILE, TILE);
      }
    }
  }

  decorate(world, cam) {
    const { theme, tilemap } = world;
    for (let col = Math.max(2, Math.floor(cam.x / TILE) - 6);
      col < Math.min(tilemap.width - 2, (cam.x + VIEW_WIDTH) / TILE + 6); col++) {
      if (tilemap.at(col, 13) !== '#' || '#^~'.includes(tilemap.at(col, 12))) continue;
      const choices = scenery[theme];
      if (col % 5 !== 2 && col % 9 !== 5 || world.exits.some(exit => Math.abs(exit.x - col * TILE) < 26)) continue;
      const prop = choices[(col * 11 + Math.floor(col / 5)) % choices.length];
      const [w, h] = decoSizes[prop];
      this.sprites.g.globalAlpha = prop === 'hut' || prop === 'tent' ? .75 : .87;
      this.sprites.prop(prop, col * TILE - cam.x, 208 - cam.y + 2, w, h);
      this.sprites.g.globalAlpha = 1;
    }
  }
}

class CreatureArt {
  constructor(g, display) {
    this.g = g;
    this.display = display;
  }

  draw(kind, colors, x, feet, facing, frame, scale, moving, striking, tail = 0) {
    const g = this.g;
    const step = moving ? Math.sin(frame * .5) * 3 : 0;
    const open = striking ? 2 + Math.sin(frame * .48) : 0;
    const { color, shade } = colors;
    const poly = (points, fill) => {
      g.fillStyle = fill;
      g.strokeStyle = '#283040';
      g.lineWidth = 1.4;
      g.beginPath();
      points.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
      g.closePath();
      g.fill();
      g.stroke();
    };
    g.save();
    g.lineJoin = 'round';
    g.translate(this.display.snap(x), this.display.snap(feet));
    g.scale(scale * facing, scale);
    if (kind === 'stego') {
      for (const [dx, h] of [[-17, 6], [-9, 11], [0, 12], [9, 8]]) {
        poly([[dx - 5, -17], [dx, -17 - h], [dx + 4, -17]], '#eab478');
      }
      poly([[-31+Math.abs(tail)*9,-15+tail*12],[-24,-13+tail*5],[-18,-12],[-13,-18],[7,-19],[15,-13],[23,-11],[24,-5],[13,-5],
        [9,-1],[4,-1],[3,-7],[-8,-7],[-11+step,0],[-17+step,0],[-15,-9],[-22,-10]], color);
      g.fillStyle = shade;
      g.fillRect(-10, -10, 18, 3);
      g.fillStyle = '#f9eb9b';
      g.fillRect(17, -9, 2, 2);
    } else if (kind === 'croc') {
      poly([[-28,-6],[-19,-12],[-8,-12],[-4,-16],[7,-15],[16,-11],[26,-10],[26,-6],
        [18,-6],[21,-4+open],[16,-3+open],[7,-4],[3,0],[-2,0],[-2,-5],[-14,-6]], color);
      g.fillStyle = shade;
      g.fillRect(-12, -10, 20, 3);
      g.fillStyle = '#f9eb9b';
      g.fillRect(13, -11, 2, 2);
      g.fillRect(20, -6, 1, 2);
    } else {
      poly([[-23,-9],[-13,-13],[-8,-18],[2,-18],[6,-22],[10,-25],[20,-25],[24,-21],
        [23,-17],[15,-16+open],[10,-17],[5,-10],[3+step,-1],[-2+step,0],[-3,-8],
        [-8,-7],[-9-step,-1],[-14-step,0],[-12,-10]], color);
      poly([[-9,-14],[-3,-17],[4,-16],[2,-12],[-6,-11]], shade);
      if (kind === 'spitter') {
        poly([[6,-20],[4,-31],[11,-28],[15,-33],[19,-25]], '#dc9bc3');
      }
      g.fillStyle = '#fff1ad';
      g.fillRect(16, -22, 2, 2);
      if (open) g.fillRect(20, -18, 1, 2);
    }
    g.restore();
  }
}

class Renderer {
  constructor(canvas, assets) {
    this.display = new PixelDisplay(canvas);
    this.g = this.display.sceneContext;
    this.assets = assets;
    this.sprites = new SpriteRenderer(this.g, assets, this.display);
    this.parallax = new ParallaxManager(this.g, assets, this.display);
    this.tiles = new TileRenderer(this.sprites, assets);
    this.animation = new AnimationManager();
    this.mountAnimation = new AnimationManager();
    this.particles = new ParticleSystem();
    this.skillEffects = new SkillEffects(this.g, this.display);
    this.itemArt = new ItemArt(this.g, this.display);
    this.evolutionArt = new EvolutionArt(this.g, this.display);
    this.creatureArt = new CreatureArt(this.g, this.display);
    this.lighting = new LightingSystem(this.g, this.display);
    this.positions = new WeakMap();
    this.frame = 0;
  }

  capture(game) {
    this.area = game.world.items;
    for (const actor of [game.player, ...game.world.enemies, ...game.shots]) {
      const prior = this.positions.get(actor);
      if (prior) {
        prior.x = actor.x;
        prior.y = actor.y;
      } else {
        this.positions.set(actor, { x: actor.x, y: actor.y });
      }
    }
  }

  position(actor, area, alpha) {
    const prior = this.positions.get(actor);
    if (alpha === 1 || this.area !== area || !prior ||
        Math.abs(prior.x - actor.x) + Math.abs(prior.y - actor.y) > 24) return actor;
    return { x: prior.x + (actor.x - prior.x) * alpha, y: prior.y + (actor.y - prior.y) * alpha };
  }

  actor(player, position, cam, frame, game, action) {
    const x = position.x + player.w / 2 - cam.x;
    const y = position.y + player.h - cam.y;
    const state = this.animation.player(player);
    let feet = y;
    let riderX = x;
    let scale = .72;
    if (player.mount) {
      const dino = DINOSAURS[player.mount];
      const tailStrike = player.mountStrike && player.strikeMove === 'basic' && dino.attack.style === 'tail';
      const motion = action ?? (tailStrike ? { kind: 'sweep', facing: player.facing,
        tick: 12 - player.mountStrike, windup: 2, active: 4, recovery: 6 } : null);
      const pose = this.skillEffects.bodyMotion(motion);
      const level = game.inventory.level(player.mount);
      const art = dino.sprite ?? player.mount;
      const cadence = this.mountAnimation.mount(player);
      const elapsed = this.mountAnimation.elapsed(player, cadence, frame);
      const [offsetX, offsetY] = dino.saddle ?? this.sprites.pose(art, cadence, elapsed);
      const bob = cadence === 'fly' || cadence === 'swim' ? Math.sin(elapsed / 5) * 1.5 :
        cadence === 'idle' ? Math.sin(frame * .1) * .45 : 0;
      const mountScale = .75;
      const mountX = x + pose.x;
      const mountY = y + bob + pose.y;
      if (level >= 2) {
        this.evolutionArt.dinosaur(player.mount, level, mountX, mountY, player.facing, frame, player, game.combat.cast, action);
        if (game.settings.effects && level === 3) {
          this.skillEffects.upgradeTrail(mountX, mountY - 17, frame, level, 29);
        }
      } else if (dino.shape) {
        this.creatureArt.draw(dino.shape, dino, mountX, mountY, player.facing, frame, mountScale,
          Math.abs(player.vx) > .2, player.mountStrike || player.dash || action, mountGesture(motion).tail);
      } else {
        this.sprites.sprite(art, cadence, elapsed, mountX, mountY, player.facing, mountScale);
      }
      if (level === 1) this.skillEffects.mountMark(player, mountX, mountY);
      riderX = mountX + (level === 1 ? offsetX * mountScale : -7) * player.facing;
      feet = mountY + (level === 1 ? offsetY * mountScale : level === 2 ? -19 : -23);
      scale = .53;
    }
    if (player.invulnerable && state !== 'hurt' && player.invulnerable % 9 > 6) this.g.globalAlpha = .48;
    const animation = !player.mount && player.swing && player.swingLevel === 3 ? 'fall' : state;
    this.sprites.sprite('traveler', animation, this.animation.elapsed(player, state, frame),
      riderX, feet, player.facing, scale);
    this.g.globalAlpha = 1;
    if (!player.mount && (player.swing || game.inventory.level(game.inventory.weapon) > 1)) {
      this.evolutionArt.weapon(game.inventory.weapon, game.inventory.level(game.inventory.weapon), player, x, y - 7, frame, action);
    }
  }

  enemy(enemy, position, cam, frame, grapple = 0) {
    const state = enemy.isBoss ? enemy.flash ? 'hurt' : enemy.telegraph ? 'windup' :
      !enemy.grounded ? 'jump' : 'idle' : enemy.kind === 'hopper' && !enemy.grounded ? 'jump' : 'idle';
    const x = position.x + enemy.w / 2 - cam.x;
    const y = position.y + enemy.h - cam.y;
    const g = this.g;
    const shrink = 1 - grapple * .66;
    if (enemy.flash) g.globalAlpha = .63;
    if (enemy.shape) {
      this.creatureArt.draw(enemy.shape, enemy, x, y, enemy.facing, frame, .62 * shrink, Math.abs(enemy.vx) > .2,
        enemy.lunge || enemy.telegraph);
    } else {
      this.sprites.sprite(enemy.sprite ?? enemy.kind, state, this.animation.elapsed(enemy, state, frame),
        x, y + (enemy.kind === 'beetle' ? Math.sin(frame / 4) * .7 : 0),
        enemy.facing, (enemy.isBoss ? .82 : .64) * shrink);
    }
    if (enemy.sprite && !grapple) {
      g.fillStyle = enemy.color;
      g.fillRect(this.display.snap(x - 3), this.display.snap(y - 9), 6, 1);
      g.fillRect(this.display.snap(x + enemy.facing * 4), this.display.snap(y - 8), 2, 1);
    }
    g.globalAlpha = 1;
    if (grapple) return;
    if (enemy.burn || enemy.slow || enemy.stun) {
      const color = enemy.burn ? '#ffba72' : enemy.stun ? '#fff2ad' : '#a9edff';
      this.skillEffects.pixel(x + ((frame % 5) - 2) * 2, y - enemy.h - 3, 2, 3, color);
    }
    if (enemy.telegraph) {
      g.fillStyle = frame % 8 < 4 ? '#fff0af' : '#f4a76f';
      const p = Math.round(x + enemy.facing * 13);
      const q = Math.round(y - (enemy.isBoss ? 44 : 24));
      g.beginPath();
      g.moveTo(p, q - 6);
      g.lineTo(p + 4, q);
      g.lineTo(p, q + 6);
      g.lineTo(p - 4, q);
      g.closePath();
      g.fill();
    }
  }

  title(quality) {
    const cam = { x: 52, y: 13 };
    this.parallax.draw('jungle', cam, false, quality);
    for (let x = 0; x < VIEW_WIDTH; x += 16) {
      const { image, frames } = this.assets.data.tiles.jungle;
      this.sprites.frame(image, frames.top, x, 157, 16, 16);
      this.sprites.frame(image, frames.fill, x, 173, 16, 16);
    }
    this.sprites.prop('tent', 222, 158, 86, 65);
    this.sprites.prop('flower', 306, 157, 40, 19);
    this.sprites.sprite('green', 'idle', this.frame, 283, 158, -1, 1.18);
    this.sprites.sprite('traveler', 'idle', this.frame, 245, 158, 1, 1.1);
  }

  market(market, cam) {
    const x = this.display.snap(market.x - cam.x - 5);
    const y = this.display.snap(market.y - cam.y);
    const g = this.g;
    const part = (dx, dy, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(x + dx, y + dy, w, h);
    };
    part(4, 9, 31, 23, '#392e40');
    part(6, 10, 27, 12, '#5d4b51');
    part(7, 16, 4, 16, '#865b50');
    part(29, 16, 4, 16, '#865b50');
    part(2, 20, 35, 5, '#3b2b3d');
    part(3, 21, 33, 2, '#e2b276');
    part(8, 25, 24, 5, '#67504b');
    part(5, 1, 29, 2, '#663f52');
    part(0, 3, 39, 8, '#2e293a');
    for (let i = 0; i < 6; i++) {
      part(2 + i * 6, 3, 6, 7, i % 2 ? '#f2cf92' : '#ab5e71');
      part(2 + i * 6, 3, 6, 1, i % 2 ? '#ffe6a9' : '#e28583');
    }
    part(14, 12, 11, 3, '#edb584');
    part(16, 11, 7, 1, '#ffe2ad');
    this.sprites.prop('fruit', x + 25, y + 29, 8, 8);
  }

  expeditionPoint(point, cam, frame) {
    const x = point.x + 5 - cam.x;
    const feet = point.y + point.h - cam.y;
    if (point.art === 'traveler') {
      for (let person = (point.crew ?? 1) - 1; person > 0; person--) {
        this.g.globalAlpha = .74;
        this.sprites.sprite('traveler', 'idle', frame + person * 4, x + person * 8, feet, -1, .48);
      }
      this.g.globalAlpha = 1;
      this.sprites.sprite('traveler', 'idle', frame, x, feet, -1, .58);
    } else if (!this.itemArt.draw(point.art, x, feet - 2, 1.5)) {
      this.sprites.prop(point.art, x, feet, 22, 33);
    }
    const marker = feet - (point.art.startsWith('gate') ? 40 : 28) + Math.round(Math.sin(frame / 9) * 2);
    const color = point.bonus ? '#9df2d2' : '#ffe49b';
    this.skillEffects.pixel(x, marker - 2, 2, 6, color);
    this.skillEffects.pixel(x - 2, marker, 6, 2, color);
  }

  item(item, cam, frame) {
    const x = item.x + 5 - cam.x;
    const feet = item.y + 12 - cam.y + Math.sin(frame / 14 + item.x) * 1.5;
    if (item.kind === 'basket') {
      this.sprites.prop('fruit', x - 3, feet - 2, 9, 11);
      this.sprites.prop('fruit', x + 3, feet - 2, 9, 11);
      this.skillEffects.pixel(x - 6, feet - 4, 12, 4, '#a5694b');
      this.skillEffects.pixel(x - 5, feet - 4, 10, 1, '#f1bd80');
    } else if (item.kind === 'heart') {
      const pixel = (dx, dy, w, h, color) => this.skillEffects.pixel(x + dx, feet + dy, w, h, color);
      pixel(-5, -10, 4, 3, '#ff8d9d');
      pixel(1, -10, 4, 3, '#ff8d9d');
      pixel(-5, -7, 10, 3, '#e96587');
      pixel(-3, -4, 6, 2, '#e96587');
      pixel(-1, -2, 2, 1, '#e96587');
      pixel(-4, -9, 2, 1, '#ffe0b9');
    } else {
      const dinosaur = DINOSAURS[item.kind];
      const id = dinosaur ? 'egg-' + (dinosaur.egg ?? item.kind) : item.kind;
      if (this.assets.data.props[id]) this.sprites.prop(id, x, feet, 12, 13);
      else if (WEAPONS[id]) this.evolutionArt.weapon(id, 1, { facing: 1 }, x - 7, feet - 1, frame);
    }
  }

  draw(game, alpha, timestamp) {
    this.display.prepare();
    const { world, player, settings } = game;
    this.quality = this.display.quality(settings.quality);
    const quality = GraphicsSettings[this.quality];
    const effects = { quality: this.quality, effects: settings.effects };
    const elapsed = timestamp === undefined ? 1 : clamp((timestamp - (this.lastTime ?? timestamp)) * .06, 0, 4);
    this.lastTime = timestamp;
    const previousFrame = Math.floor(this.frame);
    this.frame += elapsed;
    const frame = Math.floor(this.frame);
    if (game.screen === 'title' || game.screen === 'settings' && game.settingsReturn === 'title') {
      this.title(quality);
      this.display.present();
      return;
    }
    const blend = game.screen === 'play' && this.area === world.items ? alpha : 1;
    const view = game.camera.sample(blend);
    for (let tick = previousFrame + 1; tick <= frame; tick++) {
      this.particles.advance(game, view, tick, effects);
    }
    const shake = settings.effects ? Math.max(this.particles.shake, game.combat.shake) : 0;
    const current = game.combat.motion.current;
    const action = current && { ...current, tick: Math.max(0, current.tick - 1 + blend) };
    const cam = { x: this.display.snap(view.x + Math.sin(this.frame * 2.4) * shake * .38),
      y: this.display.snap(view.y + Math.cos(this.frame * 2.6) * shake * .27) };
    const inside = (x, y, pad = 54) => x >= cam.x - pad && x <= cam.x + VIEW_WIDTH + pad &&
      y >= cam.y - pad && y <= cam.y + VIEW_HEIGHT + pad;
    this.parallax.draw(world.theme, cam, false, quality);
    this.tiles.decorate(world, cam);
    this.tiles.draw(world, cam, frame, quality);
    for (const actor of world.area.sceneActors ?? []) {
      const x = actor.col * TILE;
      if (!inside(x, 208) || (actor.only && !game.expedition.has(actor.only)) ||
          (actor.until && game.expedition.has(actor.until))) continue;
      this.g.globalAlpha = .58;
      this.sprites.sprite(actor.sprite, actor.clip ?? 'idle', frame, x - cam.x, 208 - cam.y, -1, actor.scale);
      this.g.globalAlpha = 1;
    }
    for (const [prop, col, row, width, height] of world.area.props ?? []) {
      if (inside(col * TILE, row * TILE)) this.sprites.prop(prop, col * TILE - cam.x, row * TILE - cam.y, width, height);
    }
    for (const rock of world.rocks) {
      if (rock.broken || !inside(rock.x, rock.y)) continue;
      this.evolutionArt.poly([[rock.x-cam.x,rock.y-cam.y+15],[rock.x-cam.x+2,rock.y-cam.y+4],
        [rock.x-cam.x+8,rock.y-cam.y+1],[rock.x-cam.x+15,rock.y-cam.y+6],[rock.x-cam.x+16,rock.y-cam.y+15]], '#9a806b');
    }
    for (const field of game.combat.fields) {
      if (inside(field.x, field.y, field.width)) this.skillEffects.combatField(field, cam, frame, settings.effects);
    }
    if (world.market && inside(world.market.x, world.market.y)) this.market(world.market, cam);
    const playerPosition = this.position(player, world.items, blend);
    this.lighting.shadow(world, player, playerPosition, cam, quality);
    for (const exit of world.exits) {
      if (!inside(exit.x, exit.y)) continue;
      const open = game.gate(exit.requirement);
      const x = exit.x + exit.w / 2 - cam.x, feet = exit.y + exit.h - cam.y;
      this.sprites.prop(open ? 'gate-open' : 'gate-closed', x, feet, 25, 37);
      if (!open) this.itemArt.draw('lock', x, feet - 9);
    }
    for (const item of world.items) {
      if (game.collected.has(item.id) || !inside(item.x, item.y)) continue;
      if (item.kind === 'expedition') {
        if (game.expedition.visible(item)) this.expeditionPoint(item, cam, frame);
      } else {
        this.item(item, cam, frame);
      }
    }
    for (const enemy of world.enemies) {
      if (enemy.hp <= 0 || !inside(enemy.x, enemy.y)) continue;
      const held = enemy === action?.target;
      const grapple = held ? Math.max(.01, (action.tick - action.windup) / action.active) : 0;
      const position = held ? {
        x: playerPosition.x + player.w / 2 + action.facing * (29 - 8 * grapple) - enemy.w / 2,
        y: playerPosition.y - 7 - 4 * grapple
      } : this.position(enemy, world.items, blend);
      if (!held) this.lighting.shadow(world, enemy, position, cam, quality);
      this.enemy(enemy, position, cam, frame, grapple);
    }
    for (const shot of game.shots) {
      if (!inside(shot.x, shot.y)) continue;
      this.skillEffects.shot(shot, this.position(shot, world.items, blend), cam, frame, settings.effects);
    }
    if (settings.effects) this.skillEffects.mount(player, playerPosition, cam, frame, game.inventory.level(player.mount));
    this.actor(player, playerPosition, cam, frame, game, action);
    if (game.combat.cast) {
      this.skillEffects.cast(playerPosition, cam, frame, game.combat.cast);
    }
    if (action) {
      this.skillEffects.action(action, playerPosition, cam, frame, settings.effects);
    } else if (player.mount && player.mountStrike) {
      this.skillEffects.mountedStrike(player, playerPosition, cam, frame,
        game.inventory.level(player.mount), settings.effects);
    }
    if (settings.effects && action?.kind !== 'hammer') this.skillEffects.swing(player, playerPosition, cam, frame);
    if (quality.layers === 5) this.parallax.draw(world.theme, cam, true, quality);
    if (quality.lights) this.lighting.draw(world, cam, frame, quality);
    if (world.area.haze) {
      this.g.fillStyle = world.area.haze;
      this.g.fillRect(0, VIEW_HEIGHT * .4, VIEW_WIDTH, VIEW_HEIGHT * .6);
    }
    this.particles.draw(this.g, cam, effects, frame);
    this.display.present();
  }
}
