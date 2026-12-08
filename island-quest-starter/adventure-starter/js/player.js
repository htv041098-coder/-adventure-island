class Player {
  w = 12;
  h = 17;
  vx = 0;
  vy = 0;
  facing = 1;
  maxHp = 8;
  invulnerable = 0;
  attackCooldown = 0;
  skillCooldown = 0;
  recoil = 0;
  dash = 0;
  shield = 0;
  swing = 0;
  mountStrike = 0;
  flight = 108;
  guard = new Set();
  grounded = false;
  jumpBuffer = 0;
  coyote = 0;
  climbLock = 0;
  ultimateReadyAt = 0;

  constructor(x, y, hp = 8, mount = null) {
    this.x = x;
    this.y = y;
    this.hp = hp;
    this.mount = mount;
  }

  update(game) {
    const { input, world } = game;
    const horizontal = Number(input.held('right')) - Number(input.held('left'));
    const vertical = Number(input.held('down')) - Number(input.held('up'));
    this.jumpBuffer = input.take('jump') ? 6 : Math.max(0, this.jumpBuffer - 1);
    for (const timer of ['invulnerable', 'attackCooldown', 'skillCooldown', 'recoil', 'dash', 'swing',
      'mountStrike', 'shield', 'climbLock']) {
      this[timer] = Math.max(0, this[timer] - 1);
    }
    this.swimming = world.collision.has(this, '~');
    const action = game.combat.motion.current;
    const braced = action && (action.ground || action.kind === 'roar');
    const ladder = this.swimming || this.climbLock || braced ? undefined : world.collision.tiles(expand(this, 2), 'H')[0];
    const canClimb = Boolean(ladder);
    this.climbing = canClimb && (vertical !== 0 || this.climbing);
    const mount = DINOSAURS[this.mount];
    const mountBonus = Math.max(0, game.inventory.level(this.mount) - 1);
    this.coyote = this.grounded ? 5 : Math.max(0, this.coyote - 1);
    const jump = this.jumpBuffer && !this.recoil && !braced && (this.grounded || this.climbing || this.coyote > 0);
    const slippery = world.id === 'snow' && this.mount !== 'blue';
    const speed = this.swimming ? (this.mount === 'aqua' ? 2.6 : 1.35) :
      mount?.speed ?? 1.9;
    if (!this.recoil && !this.dash) {
      if (horizontal && !action) this.facing = horizontal;
      const target = braced ? 0 : horizontal * speed * (action?.kind === 'breath' ? .43 : 1);
      const response = slippery ? .16 : this.swimming ? .35 : horizontal ? .52 : .59;
      this.vx += (target - this.vx) * response;
      if (Math.abs(this.vx) < .018) this.vx = 0;
    }
    if (this.dash) this.vx = this.facing * (mount.dash ?? mount.roll).speed;
    if (this.swimming) {
      this.jumpBuffer = 0;
      const swimSpeed = this.mount === 'aqua' ? 2.5 : 1.55;
      const direction = input.held('jump') ? -1 : vertical;
      this.vy += (direction * swimSpeed - this.vy) * 0.28;
    } else if (this.climbing && !jump) {
      this.vy = vertical < 0 ? -Math.min(1.55, Math.max(0, this.y + this.h - ladder.y)) : vertical * 1.55;
    } else {
      if (jump) {
        this.vy = -5.65;
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.climbLock = this.climbing ? 8 : 0;
        this.climbing = false;
        game.audio.effect('jump');
      }
      this.vy = Math.min(7, this.vy + 0.27);
    }
    if (this.grounded) this.flight = 108 + 14 * mountBonus;
    this.flying = false;
    Dinosaur.skill(this, game);
    if (input.take('ultimate')) game.combat.ultimate(this);
    if (this.flying) this.climbing = false;
    const previousX = this.x, previousY = this.y;
    world.physics.move(this);
    const stomped = game.combat.headStomp(this, previousX, previousY);
    if (input.held('attack') || input.take('attack')) {
      input.take('attack');
      if (!this.attackCooldown) this.attack(game);
    }
    if (this.dash) {
      for (const enemy of game.combat.reach(this, this.mount === 'horn' ? 11 : 7, false, this.facing)) {
        if (!this.guard.has(enemy) && game.combat.hit(enemy, (mount.dash ?? mount.roll).damage + mountBonus,
          this.mount === 'horn' ? 'earth' : null, this.facing)) {
          this.guard.add(enemy);
        }
      }
    } else this.guard.clear();
    return stomped;
  }

  attack(game) {
    if (game.combat.cast || game.combat.motion.current) return;
    if (this.mount) game.combat.mountAttack(this);
    else game.combat.weaponAttack(this);
  }
  melee(game, damage, reach, sweep = false, element = null) {
    for (const enemy of game.combat.reach(this, reach, sweep, this.facing)) {
      const direction = Math.sign(enemy.x + enemy.w / 2 - this.x - this.w / 2) || this.facing;
      game.combat.hit(enemy, damage, element, direction);
    }
  }

  hurt(amount, source, game, hazard = false) {
    if (this.shield && !hazard) {
      game.combat.counter(this);
      return;
    }
    if (this.invulnerable || this.hp <= 0) return;
    game.combat.motion.cancel();
    this.hp = Math.max(0, this.hp - amount);
    this.invulnerable = 65;
    this.recoil = 10;
    this.dash = 0;
    this.vx = this.x < source ? -2.8 : 2.8;
    this.vy = -3.4;
    game.audio.effect('hurt');
    if (!this.hp) game.finish('over');
  }
}
