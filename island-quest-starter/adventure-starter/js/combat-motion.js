class CombatMotion {
  constructor(combat) {
    this.combat = combat;
    this.game = combat.game;
  }

  current = null;

  start(kind, player, options) {
    if (this.current) return false;
    const timing = COMBAT_MOTION[kind];
    this.current = {
      kind, player, mount: player.mount, facing: player.facing, tick: 0, wait: 0, target: null,
      ...timing, ...options
    };
    if (kind === 'bite' && options.fast) Object.assign(this.current, { windup: 4, active: 4, recovery: 5 });
    if (timing.ground || kind === 'roar') {
      player.dash = 0;
      player.vx *= .28;
    }
    if (kind === 'breath' || kind === 'roar') this.game.audio.effect('inhale');
    return true;
  }

  cancel() { this.current = null; }

  step() {
    const move = this.current;
    if (!move) return;
    const p = move.player;
    if (p.mount !== move.mount || p.hp <= 0) { this.cancel(); return; }
    if (move.tick === move.windup && move.ground && !p.grounded) {
      if (++move.wait > 25 || p.swimming) { this.cancel(); return; }
      p.vy = Math.max(2.7, p.vy);
      return;
    }
    if (move.tick === move.windup) this.impact(move);
    if (move.target && move.tick === move.windup + move.active - 1) {
      const target = move.target;
      move.target = null;
      if (this.combat.hit(target, move.damage + 1, move.element, move.facing) && !target.hp) {
        this.game.audio.effect('gulp');
        p.hp = Math.min(p.maxHp, p.hp + 1);
        this.game.dirty = true;
        this.game.save();
      }
    }
    move.tick++;
    if (move.tick >= move.windup + move.active + move.recovery) this.cancel();
  }

  impact(move) {
    const { player: p, kind, facing, element, damage } = move;
    const x = p.x + p.w / 2, y = p.y + p.h / 2;
    if (kind === 'bite' || kind === 'bash' || kind === 'sweep') {
      const targets = this.combat.reach(p, move.reach ?? 17, kind === 'sweep' && move.sweep, facing);
      this.game.audio.effect(kind === 'bite' ? 'chomp' : 'swingHit');
      const prey = targets.find(enemy => !enemy.flash && !enemy.isBoss && enemy.h <= 16 &&
        enemy.hp <= damage + 1 && move.swallow);
      if (prey) {
        move.target = prey;
      } else {
        for (const enemy of targets) {
          this.combat.hit(enemy, damage, element, enemy.x + enemy.w / 2 < x ? -1 : 1);
        }
      }
      return;
    }
    if (kind === 'breath') {
      this.game.audio.effect('fireBreath');
      move.embers = this.game.inventory.level(p.mount) === 3;
      move.muzzle = move.embers ? 28 : 25;
      this.combat.field('breath', x, y, {
        element: 'fire', damage, width: 63, height: 39, life: move.active, cadence: 8, cone: facing, tether: move
      });
      return;
    }
    if (kind === 'roar' || kind === 'wingbeat') {
      this.game.audio.effect(kind);
      this.combat.field(kind, x, y, {
        element, damage, width: move.width ?? (kind === 'roar' ? 157 : 96), height: kind === 'roar' ? 80 : 60,
        life: kind === 'roar' ? 27 : 16, radiusWave: true
      });
      return;
    }
    const groundY = p.y + p.h;
    const quake = kind === 'quake';
    this.combat.shake = Math.max(this.combat.shake, quake ? 12 : 7);
    this.game.audio.effect(quake ? 'rumble' : 'stomp');
    this.combat.field(quake ? 'quake' : 'stomp', x, groundY, {
      element, damage, width: move.width ?? 104, height: 27, life: quake ? 36 : 24,
      radiusWave: true, floor: groundY
    });
    if (quake) this.game.world.breakRocks(this.game, x, groundY, 96);
  }
}
