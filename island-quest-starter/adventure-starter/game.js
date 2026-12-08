class GameEngine {
  constructor(canvas, assets) {
    this.input = new InputManager();
    this.world = new WorldManager();
    this.expedition = new Expedition(this);
    this.camera = new Camera();
    this.audio = new AudioManager();
    this.combat = new CombatSystem(this);
    this.renderer = new Renderer(canvas, assets);
    this.settings = { language: 'vi', volume: 0.45, quality: 'auto', effects: true,
      ...(SaveManager.read('settings') ?? {}) };
    if (this.settings.quality === 'medium') this.settings.quality = 'high';
    if (this.settings.quality !== 'auto' && !Object.hasOwn(GraphicsSettings, this.settings.quality)) {
      this.settings.quality = 'auto';
    }
    this.settings.language = this.settings.language === 'en' ? 'en' : 'vi';
    this.audio.volume = clamp(Number(this.settings.volume) || 0, 0, 1);
    this.ui = new UIManager(this);
    this.configure();
    this.start(null);
    this.setScreen('title');
    const unlock = () => this.audio.unlock();
    addEventListener('pointerdown', unlock, { passive: true });
    addEventListener('keydown', unlock, { passive: true });
    addEventListener('pagehide', () => this.save());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.screen === 'play') this.setScreen('pause');
    });
  }

  local(pair) { return pair[this.settings.language === 'en' ? 1 : 0]; }

  configure() {
    this.audio.volume = clamp(Number(this.settings.volume) || 0, 0, 1);
    document.documentElement.lang = this.settings.language;
    this.ui.translate();
  }

  start(data = null, expedition = false) {
    this.inventory = new Inventory(data?.inventory);
    this.collected = new Set(data?.collected);
    this.defeated = new Set(data?.defeated);
    this.visited = new Set(data?.visited);
    this.age = 0;
    this.dirty = false;
    const mount = this.inventory.dinosaurs.includes(data?.mount) ? data.mount : null;
    this.player = new Player(6 * TILE, 191, clamp(data?.hp ?? 8, 1, 8), mount);
    if (data) this.player.invulnerable = 55;
    this.loadArea(data?.area ?? (expedition ? 'crash' : 'village'), expedition ? 4 : 6, data);
    this.setScreen(data?.won ? 'win' : 'play');
  }

  loadArea(id, entry, saved = null) {
    this.world.load(id, this.defeated, this.collected);
    this.combat.reset();
    this.visited.add(id);
    const player = this.player;
    player.x = clamp(saved?.x ?? entry * TILE, 1, this.world.tilemap.pixels - player.w - 1);
    player.y = clamp(saved?.y ?? 191, 3, 191);
    if (this.world.collision.has(player, '#')) {
      player.x = 3 * TILE;
      player.y = 191;
    }
    player.vx = player.vy = player.dash = player.recoil = 0;
    player.jumpBuffer = player.coyote = player.climbLock = 0;
    player.combo = null;
    player.shield = 0;
    player.swing = player.mountStrike = 0;
    player.grounded = player.climbing = player.flying = false;
    player.flight = 108;
    const savedAnchor = saved?.safe;
    const safe = savedAnchor && Number.isFinite(savedAnchor.x) && Number.isFinite(savedAnchor.y) ?
      { x: clamp(savedAnchor.x, 1, this.world.tilemap.pixels - player.w - 1),
        y: clamp(savedAnchor.y, 0, 191) } : { x: entry * TILE, y: 191 };
    this.safe = safe;
    this.shots = [];
    this.camera.follow(player, this.world.tilemap, true);
    this.message = { pair: this.world.area.name, until: this.age + 100 };
    this.expedition.enter(saved);
    this.dirty = true;
    this.ui.refresh();
  }

  setScreen(screen) {
    this.screen = screen;
    this.input.clear();
    this.ui.show(screen);
    if (screen === 'pause') this.save();
  }

  save(force = false) {
    const titleMenu = this.screen === 'title' || this.screen === 'settings' && this.settingsReturn === 'title';
    if ((!force && !this.dirty) || !this.player?.hp || titleMenu || this.screen === 'over') {
      return false;
    }
    const { x, y, hp, mount } = this.player;
    const position = y <= 191 && !this.world.collision.has(this.player, '#') &&
      (mount === 'red' || !this.world.collision.has(this.player, '^')) ? { x, y } : this.safe;
    const expedition = this.expedition.area;
    const result = SaveManager.write(expedition ? 'expedition' : 'progress', {
      area: this.world.id, ...position, hp, mount, safe: this.safe, inventory: this.inventory,
      collected: [...this.collected], defeated: [...this.defeated], visited: [...this.visited],
      won: expedition ? Boolean(this.expedition.ending) : this.defeated.has('regent'),
      ...(expedition && { remaining: this.expedition.remaining })
    });
    if (result) this.dirty = false;
    return result;
  }

  gate(requirement) {
    if (!requirement) return true;
    if (this.expedition.area) return this.expedition.gate(requirement);
    if (requirement === 'aqua' || requirement === 'blue') {
      return this.inventory.dinosaurs.includes(requirement) && this.player.mount === requirement;
    }
    return this.inventory.weapons.includes(requirement) || this.inventory.relics.includes(requirement) ||
      this.defeated.has(requirement);
  }

  gateHint(requirement) {
    if (this.expedition.area) return this.expedition.gateHint(requirement);
    const label = gateNames[requirement];
    return ['Cần ' + label[0], 'Requires: ' + label[1]];
  }

  mount(id) {
    this.combat.cast = null;
    this.combat.motion.cancel();
    this.player.mount = this.inventory.dinosaurs.includes(id) ? id : null;
    this.player.combo = null;
    this.player.dash = 0;
    this.player.shield = 0;
    this.player.swing = this.player.mountStrike = 0;
    if (this.player.mount) this.inventory.companion = this.player.mount;
    this.dirty = true;
    this.ui.refresh();
  }

  interact() {
    const point = this.expedition.area && this.expedition.near(this.player);
    if (point) {
      this.expedition.interact(point);
      return;
    }
    const exit = this.world.nearby(this.player);
    if (exit && this.gate(exit.requirement)) {
      this.loadArea(exit.target, exit.entry);
      this.audio.effect('portal');
      this.save();
      return;
    }
    if (exit) {
      this.message = { pair: this.gateHint(exit.requirement), until: this.age + 165 };
      return;
    }
    if (this.world.nearMarket(this.player)) {
      this.setScreen('market');
      return;
    }
    this.mount(this.player.mount ? null : this.inventory.companion);
  }

  buyOffer(id) {
    if (this.screen !== 'market' || !this.world.nearMarket(this.player) ||
        !marketStock(this.world.id, this.inventory).includes(id)) return 0;
    const level = this.inventory.buy(id);
    if (!level) return 0;
    if (Object.hasOwn(DINOSAURS, id)) this.mount(id);
    else this.inventory.weapon = id;
    this.dirty = true;
    this.save();
    this.audio.effect(level > 1 ? 'upgrade' : 'purchase');
    return level;
  }

  collect(item) {
    const dialogue = this.message?.expedition && this.message.until > this.age ? this.message : null;
    const type = item.kind;
    this.collected.add(item.id);
    if (type === 'fruit' || type === 'basket' || type === 'heart') {
      const apples = type === 'basket' ? 3 : Number(type === 'fruit');
      this.inventory.fruit += apples;
      const healed = Math.min(this.player.maxHp - this.player.hp, type === 'heart' ? 2 : 1);
      this.player.hp += healed;
      const pair = type === 'heart' ? ['Hồi máu +' + healed, 'Health +' + healed] : ['Táo +' + apples, 'Apples +' + apples];
      this.message = { pair, until: this.age + 75 };
    } else if (Object.hasOwn(WEAPONS, type)) {
      this.inventory.acquire(type);
      this.inventory.weapon = type;
      this.message = { pair: WEAPONS[type].name, until: this.age + 130 };
    } else if (Object.hasOwn(DINOSAURS, type)) {
      this.inventory.acquire(type);
      this.mount(type);
      this.message = { pair: DINOSAURS[type].detail, until: this.age + 175 };
    } else {
      this.inventory.relics.push(type);
      this.message = { pair: ['Ngọc Triều', 'Tide Pearl'], until: this.age + 130 };
    }
    if (dialogue) this.message = dialogue;
    this.audio.effect('pickup');
    this.dirty = true;
    this.save();
    this.ui.refresh();
  }

  rewardEnemy(enemy) {
    if (enemy.expeditionKey) this.expedition.mark(enemy.expeditionKey);
    const apples = enemy.apples ?? 1;
    this.inventory.fruit += apples;
    if (!this.message?.expedition || this.message.until <= this.age) {
      this.message = { pair: ['Táo +' + apples, 'Apples +' + apples], until: this.age + 68 };
    }
    this.dirty = true;
    this.save();
  }

  fire(color, damage, velocity, life, size, gravity = 0, lift = 0,
    { style, pierce = 0, bounces = 0, level = 1, element, returnAfter, homing, splash } = {}) {
    const player = this.player;
    this.shots.push({
      x: player.x + (player.facing > 0 ? player.w : -size), y: player.y + 7,
      w: size, h: Math.max(3, size - 2), vx: velocity * player.facing,
      vy: lift, life, damage, gravity, color, style, pierce, bounces, level, element, splash,
      returnAt: returnAfter ? life - returnAfter : null, homing, hitTargets: pierce || returnAfter ? new Set() : null
    });
  }

  updateShots() {
    for (const shot of this.shots) {
      if (--shot.life <= 0) continue;
      if (shot.returnAt !== null && shot.returnAt !== undefined && shot.life <= shot.returnAt) {
        if (!shot.returning) this.returnShot(shot);
        const dx = this.player.x + this.player.w / 2 - shot.x;
        const dy = this.player.y + 7 - shot.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 8) { shot.life = 0; continue; }
        shot.vx = dx * 5.3 / distance;
        shot.vy = dy * 5.3 / distance;
      } else if (shot.homing) {
        const target = this.world.enemies.find(enemy => enemy.hp > 0 && !shot.hitTargets?.has(enemy) &&
          Math.hypot(enemy.x - shot.x, enemy.y - shot.y) < 83);
        if (target) {
          const dx = target.x + target.w / 2 - shot.x, dy = target.y + target.h / 2 - shot.y;
          const length = Math.max(1, Math.hypot(dx, dy));
          shot.vx += (dx * 5.6 / length - shot.vx) * .19;
          shot.vy += (dy * 5.6 / length - shot.vy) * .19;
        }
      }
      const previousX = shot.x, previousY = shot.y;
      const previousBottom = shot.y + shot.h;
      shot.x += shot.vx;
      shot.y += shot.vy;
      shot.vy += shot.gravity ?? 0;
      const solid = this.world.collision.tiles(shot, '#')[0];
      if (solid) {
        if (shot.returnAt != null && !shot.returning) {
          shot.x = previousX;
          shot.y = previousY;
          this.returnShot(shot);
          continue;
        }
        if (!shot.bounces || shot.vy <= 0 || previousBottom > solid.y) {
          this.explodeShot(shot);
          shot.life = 0;
          continue;
        }
        shot.bounces--;
        shot.y = solid.y - shot.h;
        shot.vy = -Math.max(2.25, shot.vy * .85);
      }
      if (shot.hostile) {
        if (overlaps(shot, this.player)) {
          this.player.hurt(1, shot.x, this);
          shot.life = 0;
        }
      } else {
        const target = this.world.enemies.find(enemy =>
          enemy.hp > 0 && !shot.hitTargets?.has(enemy) && overlaps(enemy, shot));
        if (target && this.combat.hit(target, shot.damage, shot.element, Math.sign(shot.vx) || 1)) {
          this.explodeShot(shot);
          if (shot.hitTargets) shot.hitTargets.add(target);
          if (shot.pierce > 0) {
            shot.pierce--;
          } else if (shot.returnAt == null) shot.life = 0;
          else if (!shot.returning) this.returnShot(shot);
        }
      }
    }
    this.shots = this.shots.filter(shot => shot.life > 0);
  }

  returnShot(shot) {
    shot.returnAt = shot.life;
    shot.returning = true;
    shot.hitTargets.clear();
    shot.gravity = 0;
  }

  explodeShot(shot) {
    if (!shot.splash) return;
    this.combat.field('burst', shot.x, shot.y, {
      element: shot.element, damage: Math.max(1, shot.damage - 1), width: shot.splash, life: 16
    });
    shot.splash = 0;
  }

  bossDefeated(id) {
    this.defeated.add(id);
    this.player.hp = this.player.maxHp;
    this.dirty = true;
    if (this.expedition.area) {
      this.expedition.say(id === 'forge' ? ['Con khổng lồ đã ngã. Đường đến trạm lõi đã thoáng.',
        'The giant falls. The way to the core station is clear.'] : ['Con đầu đàn đã ngã. Chạy ra máy bay!',
        'The alpha falls. Run for the aircraft!']);
      this.save();
      return;
    }
    if (id === 'forge') this.inventory.relics.push('seal');
    if (id === 'regent') this.finish('win');
    else {
      this.message = { pair: id === 'forge' ? ['Ấn Tro đã mở cổng thành ở làng!', 'The Ash Seal opens the village keep gate!'] :
        ['Cổng ra vịnh đã mở!', 'The coast gate is open!'], until: this.age + 180 };
      this.save();
    }
  }

  finish(screen) {
    if (screen === 'win') {
      this.audio.effect(this.expedition.ending === 'trapped' ? 'rumble' : 'win');
      this.save();
    }
    this.setScreen(screen);
  }

  update() {
    const input = this.input;
    for (const menu of ['pause', 'map', 'inventory']) {
      if (input.take(menu)) {
        if (this.screen === 'play' || this.screen === 'pause' && menu !== 'pause') this.setScreen(menu);
        else if (['pause', 'map', 'inventory'].includes(this.screen)) this.setScreen('play');
        else if (this.screen === 'market' && menu === 'pause') this.setScreen('play');
        else if (this.screen === 'settings' && menu === 'pause') this.setScreen(this.settingsReturn);
        return;
      }
    }
    if (this.screen !== 'play') return;
    this.age++;
    this.expedition.step();
    if (this.screen !== 'play') return;
    const player = this.player;
    const previousHp = player.hp;
    if (input.take('weapon') && !player.mount && !this.combat.motion.current) {
      this.inventory.cycle();
      this.ui.refresh();
    }
    if (input.take('interact')) this.interact();
    if (this.screen !== 'play') return;
    const stomped = player.update(this);
    if (this.screen !== 'play') return;
    const lava = this.world.collision.has(player, '^');
    if (player.y > 243 || lava && player.mount !== 'red') {
      const hazardX = player.x;
      player.invulnerable = 0;
      player.hurt(1, hazardX, this, true);
      Object.assign(player, this.safe, { vx: 0, vy: 0, recoil: 0, flight: 108 });
      this.camera.follow(player, this.world.tilemap, true);
    }
    if (this.screen !== 'play') return;
    if (player.grounded && !lava) this.safe = { x: player.x, y: player.y };
    for (const item of this.world.items) {
      if (item.kind === 'expedition') continue;
      if (item.kind === 'heart' && player.hp === player.maxHp) continue;
      if (!this.collected.has(item.id) && overlaps(expand(player, 2), item)) this.collect(item);
    }
    for (const enemy of this.world.enemies) {
      if (enemy.hp <= 0) continue;
      this.combat.updateEnemy(enemy);
      if (enemy.hp > 0 && enemy !== stomped && this.combat.motion.current?.target !== enemy &&
          overlaps(player, enemy) && !player.dash) {
        player.hurt(enemy.damage, enemy.x, this);
      }
    }
    if (this.screen !== 'play') return;
    this.updateShots();
    this.combat.step();
    this.camera.follow(player, this.world.tilemap);
    this.dirty = true;
    if (previousHp !== player.hp || this.age % 240 === 0) this.save();
    this.audio.update(this.world.enemies.some(enemy => enemy.isBoss && enemy.hp > 0 &&
      Math.abs(player.x - enemy.x) < 180) ? 'boss' : this.world.theme);
    this.ui.refresh();
  }

  render(alpha = 1, timestamp) { this.renderer.draw(this, alpha, timestamp); }
}

let game;
const assets = new AssetManager(ASSET_MANIFEST);
assets.load().then(() => {
  game = new GameEngine(document.querySelector('canvas'), assets);
  document.querySelector('#loading').hidden = true;
  new GameLoop(game);
}).catch(error => {
  document.querySelector('#loading').textContent = 'Không tải được hình ảnh. Kiểm tra thư mục assets. / Could not load artwork. Check the assets folder.';
  console.error(error);
});
