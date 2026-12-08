class CombatSystem {
  fields = [];
  cast = null;
  shake = 0;

  constructor(game) {
    this.game = game;
    this.motion = new CombatMotion(this);
  }

  reset() { this.fields = []; this.cast = null; this.shake = 0; this.motion.cancel(); }

  pathClear(x, y, toX, toY) {
    const { collision } = this.game.world;
    const steps = Math.ceil(Math.hypot(toX - x, toY - y) / 6);
    for (let i = 1; i < steps; i++) {
      const ratio = i / steps;
      if (collision.has({ x: x + (toX - x) * ratio, y: y + (toY - y) * ratio, w: 1, h: 1 }, '#')) return false;
    }
    return true;
  }

  reach(player, reach, sweep, facing) {
    const center = player.x + player.w / 2;
    const y = player.y + player.h / 2;
    return this.game.world.enemies.filter(enemy => {
      if (enemy.hp <= 0) return false;
      const enemyCenter = enemy.x + enemy.w / 2;
      const side = sweep ? Math.sign(enemyCenter - center) || facing : facing;
      const nearEdge = side > 0 ? enemy.x + 1 : enemy.x + enemy.w - 1;
      const playerEdge = center + side * player.w / 2;
      if ((enemyCenter - center) * side < -2 || (nearEdge - playerEdge) * side > reach) return false;
      const hitY = clamp(y, enemy.y + 1, enemy.y + enemy.h - 1);
      if (Math.abs(hitY - y) > 8) return false;
      const hitX = clamp(center + side * 3, enemy.x + 1, enemy.x + enemy.w - 1);
      return this.pathClear(center, y, hitX, hitY);
    });
  }

  headStomp(player, previousX, previousY) {
    const descent = player.y - previousY;
    if (!player.mount || descent <= 0 || player.swimming || player.climbing || player.flying || player.recoil) return;
    const previousFeet = previousY + player.h;
    let target = null;
    for (const enemy of this.game.world.enemies) {
      if (enemy.hp <= 0 || enemy === this.motion.current?.target ||
          previousFeet > enemy.y + 1 || player.y + player.h < enemy.y) continue;
      const contact = clamp((enemy.y - previousFeet) / descent, 0, 1);
      const x = previousX + (player.x - previousX) * contact;
      if (x + player.w - 2 <= enemy.x + 2 || x + 2 >= enemy.x + enemy.w - 2) continue;
      if (!target || enemy.y < target.y) target = enemy;
    }
    if (!target) return;
    const landingY = target.y - player.h;
    if (this.game.world.collision.has({ ...player, y: landingY }, '#')) return;
    const level = this.game.inventory.level(player.mount);
    this.hit(target, 2 + level, null);
    player.y = landingY;
    player.vy = -4.25;
    player.grounded = false;
    player.coyote = 0;
    player.dash = 0;
    this.shake = Math.max(this.shake, 3);
    this.game.audio.effect('stomp');
    this.field('head-impact', player.x + player.w / 2, target.y, {
      element: 'earth', damage: 0, width: 24, life: 10
    });
    return target;
  }

  hit(enemy, damage, element, direction = 1) {
    if (enemy.flash || enemy.hp <= 0 || this.motion.current?.target === enemy || this.game.screen !== 'play') return false;
    enemy.hit(damage, this.game);
    if (!element || enemy.hp <= 0) return true;
    const effect = ELEMENTS[element].effect;
    if (effect === 'burn') enemy.burn = Math.max(enemy.burn ?? 0, enemy.isBoss ? 35 : 61);
    if (effect === 'ice' || effect === 'slow') enemy.slow = Math.max(enemy.slow ?? 0, 42);
    if (!enemy.isBoss) {
      if (effect === 'stun' || effect === 'ice') enemy.stun = Math.max(enemy.stun ?? 0, effect === 'ice' ? 15 : 9);
      if (effect === 'push' || effect === 'pull') enemy.push = (effect === 'pull' ? -1 : 1) * direction * 1.55;
    }
    return true;
  }

  area(x, y, width, height, damage, element, cone = 0) {
    const box = { x: x - width / 2, y: y - height / 2, w: width, h: height };
    for (const enemy of this.game.world.enemies) {
      if (!overlaps(box, enemy)) continue;
      if (cone) {
        const depth = clamp((enemy.x + enemy.w / 2 - x) * cone / width + .5, 0, 1);
        if (Math.abs(enemy.y + enemy.h / 2 - y) > 5 + depth * (height / 2 - 5) ||
            !this.pathClear(x - cone * width / 2, y, enemy.x + enemy.w / 2, enemy.y + enemy.h / 2)) continue;
      }
      this.hit(enemy, damage, element, cone || (enemy.x < x ? -1 : 1));
    }
  }

  field(kind, x, y, { element, damage, width, height = 46, life = 20, delay = 0, cadence = life,
    vx = 0, cone = 0, from = null, ground = false, radiusWave = false, floor = null, tether = null }) {
    const edge = this.game.world.tilemap.pixels;
    this.fields.push({ kind, element, damage, width, height, life, delay, cadence, vx, cone, from, ground,
      radiusWave, floor, tether, hits: radiusWave ? new Set() : null,
      x: clamp(x, 2, edge - 2), y: floor ?? clamp(y, 12, 205), age: 0 });
  }

  step() {
    this.shake = Math.max(0, this.shake - 1);
    this.motion.step();
    if (this.cast && --this.cast.time <= 0) {
      const cast = this.cast;
      this.cast = null;
      if (this.game.player.mount === cast.id && this.game.screen === 'play') this.release(cast.id);
    }
    for (const field of this.fields) {
      if (this.game.screen !== 'play') break;
      if (field.delay > 0) { field.delay--; continue; }
      if (field.tether) {
        if (this.motion.current !== field.tether) { field.age = field.life; continue; }
        const p = field.tether.player;
        field.x = p.x + p.w / 2 + field.cone * field.tether.muzzle;
        field.y = p.y;
        const length = Math.min(field.width, 8 + field.age * 4);
        field.reach = 0;
        for (let distance = 0; distance <= length; distance += 3) {
          const point = field.x + distance * field.cone;
          if (point < 0 || point >= this.game.world.tilemap.pixels ||
              !this.pathClear(p.x + p.w / 2, field.y, point + field.cone * 6, field.y)) break;
          field.reach = distance;
        }
        if (field.tether.embers && p.grounded && (field.age === 8 || field.age === 16)) {
          this.breathEmbers(field, p);
        }
      }
      field.x += field.vx;
      if (!field.tether && (field.x < 0 || field.x > this.game.world.tilemap.pixels)) { field.age = field.life; continue; }
      if (field.ground) field.y = this.game.world.floorBelow(field.x, field.y + 7) - 9;
      if (field.radiusWave) this.waveHit(field);
      else if (field.kind === 'breath') {
        if (field.age % field.cadence === 0) this.breathHit(field);
      }
      else if (field.damage && field.age % field.cadence === 0) {
        this.area(field.x, field.y, field.width, field.height, field.damage, field.element, field.cone);
      }
      field.age++;
    }
    this.fields = this.fields.filter(field => field.age < field.life);
  }

  breathHit(field) {
    if (!field.reach) return;
    for (const enemy of this.game.world.enemies) {
      const x = enemy.x + enemy.w / 2, y = enemy.y + enemy.h / 2;
      const depth = (x - field.x) * field.cone;
      if (depth < 0 || depth > field.reach || Math.abs(y - field.y) > 5 + depth * .24 ||
          !this.pathClear(field.x, field.y, x, y)) continue;
      this.hit(enemy, field.damage, field.element, field.cone);
    }
  }

  breathEmbers(field, player) {
    const x = field.x + field.cone * Math.min(field.reach, 12 + field.age * 2);
    const feet = player.y + player.h;
    const floor = this.game.world.floorBelow(x, feet - 8);
    if (field.reach < 16 || Math.abs(feet - floor) > 8) return;
    this.field('embers', x, floor - 4, {
      element: 'fire', damage: 2, width: 18, height: 13, cadence: 14, life: 35, delay: 2
    });
  }

  waveHit(field) {
    const radius = this.waveRadius(field);
    if (field.floor !== null) {
      field.fronts = [-1, 1].map(direction => {
        let reach = 0;
        for (let step = 2; step <= radius; step += 2) {
          const x = field.x + step * direction;
          const y = this.game.world.floorBelow(x, field.floor - 8);
          if (Math.abs(y - field.floor) > 4 ||
              this.game.world.collision.has({ x, y: field.floor - 6, w: 1, h: 1 }, '#')) break;
          reach = step;
        }
        return reach;
      });
    }
    for (const enemy of this.game.world.enemies) {
      if (enemy.hp <= 0 || field.hits.has(enemy)) continue;
      const dx = enemy.x + enemy.w / 2 - field.x;
      const cy = enemy.y + enemy.h / 2;
      if (Math.abs(dx) > radius + enemy.w / 2) continue;
      if (field.floor !== null) {
        const reach = field.fronts[dx < 0 ? 0 : 1];
        if (Math.abs(dx) > reach + enemy.w / 2 || Math.abs(enemy.y + enemy.h - field.floor) > 12 ||
            Math.abs(this.game.world.floorBelow(enemy.x + enemy.w / 2, field.floor - 8) - field.floor) > 4 ||
            !this.pathClear(field.x, field.floor - 6, enemy.x + enemy.w / 2, cy)) continue;
      } else if (Math.abs(cy - field.y) > field.height / 2 ||
          !this.pathClear(field.x, field.y, enemy.x + enemy.w / 2, cy)) continue;
      if (field.kind === 'roar') {
        enemy.slow = Math.max(enemy.slow ?? 0, 48);
        if (!enemy.isBoss) {
          enemy.telegraph = 0;
          enemy.lunge = 0;
          enemy.cooldown = Math.max(enemy.cooldown, 35);
          enemy.stun = Math.max(enemy.stun ?? 0, 15);
          enemy.push = Math.sign(dx) * 2.2;
        }
      } else {
        const direction = Math.sign(dx);
        if (!this.hit(enemy, field.damage, field.element, direction)) continue;
        if (field.kind === 'wingbeat' && !enemy.isBoss && enemy.hp > 0) enemy.push = 2.5 * direction;
      }
      field.hits.add(enemy);
    }
  }

  waveRadius(field) { return (field.age + 1) / field.life * field.width / 2; }

  updateEnemy(enemy) {
    const { world } = this.game;
    if (enemy.hp <= 0) return;
    if (this.motion.current?.target === enemy) {
      enemy.flash = Math.max(0, enemy.flash - 1);
      return;
    }
    if (enemy.burn > 0 && --enemy.burn % 30 === 0 && !enemy.flash) enemy.hit(1, this.game);
    if (enemy.hp <= 0) return;
    const x = enemy.x;
    if (enemy.stun > 0) {
      enemy.stun--;
      enemy.flash = Math.max(0, enemy.flash - 1);
    } else {
      enemy.update(this.game);
      if (enemy.slow > 0) {
        const position = x + (enemy.x - x) * .56;
        if (!world.collision.has({ ...enemy, x: position }, '#')) enemy.x = position;
      }
    }
    if (enemy.slow > 0) enemy.slow--;
    if (Math.abs(enemy.push ?? 0) > .05) {
      const position = enemy.x + enemy.push;
      if (!world.collision.has({ ...enemy, x: position }, '#')) enemy.x = position;
      enemy.push *= .78;
    }
  }

  ultimate(player) {
    if (!player.mount || this.game.inventory.level(player.mount) !== 3 ||
        this.game.age < player.ultimateReadyAt || this.cast || this.motion.current) return;
    this.cast = { id: player.mount, time: 24 };
    player.ultimateReadyAt = this.game.age + 540;
    this.game.audio.ultimate(DINO_COMBAT[player.mount].voice);
  }

  release(id) {
    const p = this.game.player;
    const { field, element } = DINO_COMBAT[id];
    const x = p.x + p.w / 2, y = p.y + p.h / 2;
    const add = (kind, dx, options) => this.field(kind, x + dx, y, { element, ...options });
    switch (field) {
      case 'meteor':
      case 'lightning':
        for (let i = 0; i < 5; i++) {
          add(field, (i - 2) * 26, { damage: 4, width: 29, height: 96, delay: i * 8, life: 23 });
        }
        break;
      case 'rush':
        p.dash = Math.max(p.dash, 25);
        for (let i = 0; i < 4; i++) add(field, p.facing * (22 + i * 23),
          { damage: 3, width: 45, height: 45, delay: i * 7, life: 12 });
        break;
      case 'quake':
        this.motion.start('quake', p, { damage: 6, width: 188, element });
        break;
      case 'hurricane':
        add(field, p.facing * 36, { damage: 3, width: 108, height: 100, cadence: 15, life: 60, vx: p.facing * .55 });
        break;
      case 'tide':
        add(field, p.facing * 18, { damage: 4, width: 62, height: 64, cadence: 12, life: 53, vx: p.facing * 2.45 });
        break;
      case 'fortress':
        p.shield = Math.max(p.shield, 140);
        p.counterUntil = this.game.age + 125;
        add(field, 0, { damage: 4, width: 125, height: 64, cadence: 22, life: 68 });
        break;
      case 'blizzard':
        add(field, 0, { damage: 3, width: 160, height: 106, cadence: 14, life: 68 });
        break;
      case 'grove':
      case 'thorns':
        add(field, p.facing * 20, { damage: 3, width: 138, height: 78, cadence: 13, life: 54 });
        break;
    }
  }

  counter(player) {
    const age = this.game.age;
    if (player.mount !== 'shell' || age >= (player.counterUntil ?? 0) || age < (player.counterReady ?? 0)) return;
    player.counterReady = age + 22;
    this.field('fortress', player.x + player.w / 2, player.y + 9,
      { element: 'iron', damage: 3, width: 92, life: 18 });
  }

  mountAttack(player) {
    const { inventory, age, audio } = this.game;
    const id = player.mount, dino = DINOSAURS[id], attack = dino.attack;
    const level = inventory.level(id), kit = DINO_COMBAT[id];
    const sequence = level === 3 ? kit.legendary : level === 2 ? kit.evolved : null;
    const step = sequence && player.combo?.id === id && age - player.combo.age < 52 ?
      (player.combo.step + 1) % sequence.length : 0;
    player.combo = { id, age, step };
    player.attackCooldown = Math.max(9, attack.cooldown - (level - 1) * 3);
    player.swing = 0;
    player.mountStrike = 10;
    const down = this.game.input.held('down');
    const alternate = id === 'wing' && !player.grounded && down ? 'air' :
      id === 'aqua' && player.swimming && down ? 'bite' : 'basic';
    if (id === 'blue' && down) {
      player.strikeMove = 'shot';
      audio.effect('mountShot');
      this.game.fire(dino.color, attack.damage, 5.1, 29, 6, 0, 0, { style: 'iceShard', element: 'chill', level });
      return;
    }
    const move = alternate !== 'basic' ? alternate : sequence?.[step] ?? 'basic';
    player.strikeMove = move;
    if (!['bite', 'bash', 'sweep', 'stomp', 'roar', 'wingbeat'].includes(move) &&
        !(move === 'cone' && kit.element === 'fire') && !(move === 'basic' && !attack.speed)) {
      audio.effect(attack.speed ? 'mountShot' : 'mountBite');
    }
    if (move !== 'basic') {
      this.move(move, player, kit.element, attack.damage + level - 1, level);
    } else if (attack.speed) {
      this.game.fire(dino.color, attack.damage, attack.speed, attack.life, 6, 0, 0,
        { style: attack.style, element: id === 'blue' ? 'chill' : id === 'thunder' ? kit.element : null, level });
    } else {
      if (attack.style === 'bite' || attack.style === 'bash') {
        this.motion.start(attack.style, player, {
          damage: attack.damage, reach: attack.reach, element: kit.element, fast: id === 'raptor'
        });
      } else {
        this.game.audio.effect('mountBite');
        player.melee(this.game, attack.damage, attack.reach, attack.sweep, id === 'shell' ? kit.element : null);
      }
    }
  }

  elementalSkill(player, level) {
    const kit = DINO_COMBAT[player.mount];
    const damage = level === 3 ? 4 : 3;
    const x = player.x + player.w / 2, y = player.y + 9;
    const move = player.mount === 'red' && this.game.input.held('down') ? 'roar' :
      level === 1 && player.mount === 'thunder' ? 'shot' : kit.skill;
    if (move === 'roar') {
      this.motion.start('roar', player, { element: kit.element, damage: 0, width: 112 + level * 15 });
      return;
    }
    this.move(move, player, kit.element, damage, level);
    if (player.mount === 'aqua' && player.swimming) player.vx = player.facing * (level === 3 ? 4.5 : 3.5);
    if (player.mount === 'thunder' && level >= 2) player.dash = 10;
    if (level < 3) return;
    if (player.mount === 'blue') this.field('blizzard', x, y,
      { element: 'ice', damage: 2, width: 88, life: 38, cadence: 15 });
    if (player.mount === 'thunder') this.field('lightning', x + player.facing * 34, y,
      { element: 'storm', damage: 3, width: 64, life: 42, cadence: 15 });
    if (player.mount === 'shell') {
      player.dash = 18;
      this.field('rain', x + player.facing * 26, y,
        { element: 'iron', damage: 3, width: 59, height: 65, delay: 8 });
    }
  }

  move(move, p, element, damage, level) {
    const x = p.x + p.w / 2, y = p.y + 9;
    const d = p.facing;
    const light = ELEMENTS[element].light;
    const area = (kind, offset, width, options = {}) => this.field(kind, x + d * offset, y,
      { element, damage, width, ...options });
    const shot = (speed, lift, options = {}) => this.game.fire(light, damage, speed, 38, 7, 0, lift,
      { style: 'element', element, level, ...options });
    switch (move) {
      case 'bite':
        this.motion.start('bite', p, { damage, element, reach: DINOSAURS[p.mount].attack.reach ?? 17,
          fast: p.mount === 'raptor', swallow: level === 3 && ['red','aqua'].includes(p.mount) });
        break;
      case 'bash': this.motion.start('bash', p, { damage, element, reach: 18 }); break;
      case 'sweep': this.motion.start('sweep', p, { damage, element, reach: 17, sweep: true }); break;
      case 'roar': this.motion.start('roar', p, { damage: 0, element }); break;
      case 'stomp': this.motion.start('stomp', p, { damage, element, width: level === 3 ? 128 : 98 }); break;
      case 'wingbeat': this.motion.start('wingbeat', p, { damage, element }); break;
      case 'lunge':
        p.dash = Math.max(p.dash, 11);
        break;
      case 'air':
        if (!p.grounded && !p.swimming) p.vy = Math.max(p.vy, 1.9);
        p.melee(this.game, damage, 18, false, element); break;
      case 'echo':
        area('rush', 28, 40, { delay: 6 });
        area('rush', 53, 43, { delay: 14 }); break;
      case 'shot': shot(5.8, 0); break;
      case 'fan': for (const lift of [-.65, 0, .65]) shot(5.2, lift); break;
      case 'cone':
        if (element === 'fire') this.motion.start('breath', p, { damage: Math.max(2, damage - 2), element });
        else area('cone', 27, 53, { height: 35, life: 23, cadence: 13, cone: d });
        break;
      case 'orb': shot(4.6, -.1, { splash: 33 }); break;
      case 'wave': area('wave', 19, 36, { life: 31, vx: d * 2.8, cadence: 12 }); break;
      case 'spikes':
        if (element === 'earth' && level === 3) this.game.world.breakRocks(this.game, x + d * 24, y, 45);
        area('spikes', 35, 65, { delay: 5, life: 22 }); break;
      case 'vortex': area('vortex', 35, 64, { life: 36, cadence: 12, vx: d * .9 }); break;
      case 'beam': area('beam', 56, 110, { height: 20, life: 15 }); break;
      case 'chain': {
        const remaining = this.game.world.enemies.filter(enemy => enemy.hp > 0 && Math.hypot(enemy.x - x, enemy.y - y) < 135);
        let from = { x, y };
        for (let hop = 0; hop < 3; hop++) {
          const distance = enemy => Math.hypot(enemy.x - from.x, enemy.y + 8 - from.y);
          remaining.sort((a, b) => distance(a) - distance(b));
          const enemy = remaining.shift();
          if (!enemy || distance(enemy) > 75) {
            if (!hop) shot(5.6, 0);
            break;
          }
          this.hit(enemy, damage, element, d);
          this.field('chain', enemy.x + 5, enemy.y + 8, { element, damage: 0, width: 72, life: 15, from });
          from = { x: enemy.x + 5, y: enemy.y + 8 };
        }
        break;
      }
      case 'rain':
        for (let i = 0; i < 5; i++) area('rain', 20 + i * 16, 24, { height: 95, delay: i * 5, life: 15 });
        break;
      case 'guard': p.shield = Math.max(p.shield, 78 + 12 * (level - 2));
        area('fortress', 0, 60, { life: 23 }); break;
    }
  }

  weaponAttack(p) {
    const { inventory, audio } = this.game;
    const id = inventory.weapon, weapon = WEAPONS[id], level = inventory.level(id);
    const damage = weapon.damage + level - 1;
    const kit = WEAPON_COMBAT[id], element = kit.element;
    p.attackCooldown = weapon.cooldown - (level - 1);
    p.swing = 10;
    p.swingLevel = level;
    p.strikeMove = level === 1 ? 'basic' : level === 2 ? kit.evolved : kit.legendary;
    audio.effect('attack');
    const fire = (options = {}) => {
      const config = { ...weapon, damage, level, element: level > 1 ? element : null, ...options };
      this.game.fire(config.color, config.damage, config.speed, config.life, config.size ?? 5,
        config.gravity ?? 0, config.lift ?? 0, config);
    };
    const area = (kind, offset, width, options = {}) => this.field(kind, p.x + p.w / 2 + p.facing * offset, p.y + 9,
      { element, damage, width, ...options });
    switch (p.strikeMove) {
      case 'basic':
        if (weapon.speed) fire(); else p.melee(this.game, damage, (weapon.reach ?? 18) - 3);
        break;
      case 'shock':
        this.motion.start('hammer', p, { damage, element, width: 94 }); break;
      case 'blast':
        this.motion.start('hammer', p, { damage, element, width: 136 }); break;
      case 'twinAxe':
        fire({ lift: -3.9 }); fire({ lift: -1.6, speed: weapon.speed + .6 }); break;
      case 'whirl':
        fire({ speed: 7.3, lift: -1.5, gravity: .11, pierce: 3, size: 8 });
        area('wave', 21, 36, { life: 23, vx: p.facing * 2.3 }); break;
      case 'pierce': fire({ pierce: 3, speed: 7 }); break;
      case 'beam':
        fire({ pierce: 6, splash: 28, speed: 8, style: 'element', size: 8 });
        area('beam', 51, 102, { height: 15, life: 16 }); break;
      case 'fan': for (const lift of [-.6, 0, .6]) fire({ lift }); break;
      case 'rain':
        for (let i = 0; i < 6; i++) area('rain', 20 + i * 15, 26, { height: 105, delay: i * 4, life: 14 });
        break;
      case 'crossReturn': fire({ pierce: 4 }); fire({ speed: -weapon.speed, pierce: 4 }); break;
      case 'seeker': fire({ homing: true, pierce: 6, size: 8 }); break;
      case 'skip': fire({ bounces: 2, gravity: .16, lift: -1.9 }); break;
      case 'burstStone': fire({ bounces: 2, gravity: .18, lift: -1.5, splash: 37, size: 8 }); break;
      case 'twinCut':
        p.melee(this.game, damage, 20, false, element);
        area('slash', 20, 41, { height: 25, delay: 7, life: 14, cone: p.facing }); break;
      case 'crossCut':
        p.melee(this.game, damage, 22, true, element);
        area('wave', 23, 34, { life: 30, vx: p.facing * 3, cadence: 13 }); break;
      case 'splitRing': fire({ lift: -.6, pierce: 2 }); fire({ lift: .55, pierce: 2 }); break;
      case 'seekRing': fire({ homing: true, pierce: 3, splash: 27, size: 8 }); break;
      case 'forkFlame': fire(); fire({ lift: -3.15, bounces: 1 }); break;
      case 'blastFlame':
        fire({ splash: 38, pierce: 1, size: 9 });
        area('meteor', 32, 57, { delay: 12, life: 38, cadence: 15 }); break;
    }
  }
}
