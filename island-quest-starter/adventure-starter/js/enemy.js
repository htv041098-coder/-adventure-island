const enemyStats = {
  beetle: { hp: 3, w: 15, h: 12, color: '#de8a64', shade: '#833d55' },
  hopper: { hp: 4, w: 14, h: 14, color: '#a6ce6e', shade: '#4b7856' },
  bat: { hp: 2, w: 15, h: 10, color: '#c491c8', shade: '#624568' },
  fish: { hp: 3, w: 16, h: 10, color: '#f1a379', shade: '#ab5d70' },
  scarab: { hp: 5, w: 16, h: 12, sprite: 'beetle', color: '#ffc687', shade: '#824e63', apples: 2 },
  ray: { hp: 4, w: 17, h: 10, sprite: 'fish', color: '#9ae9f5', shade: '#578ba3', apples: 2 },
  ripper: { hp: 6, w: 19, h: 15, shape: 'raptor', color: '#b77e88', shade: '#644860', apples: 2,
    ambush: { range: 58, warning: 16, cooldown: 92 } },
  croc: { hp: 6, w: 23, h: 11, shape: 'croc', color: '#75ab79', shade: '#3e6760', apples: 3,
    ambush: { range: 57, warning: 18, cooldown: 108 } },
  spitter: { hp: 5, w: 16, h: 15, shape: 'spitter', color: '#b482b0', shade: '#664c72', apples: 2,
    ambush: { range: 103, warning: 22, cooldown: 112 } }
};

class Enemy {
  constructor(kind, tile) {
    Object.assign(this, enemyStats[kind]);
    this.kind = kind;
    this.x = this.home = tile * TILE;
    this.y = this.baseY = kind === 'bat' ? 157 : kind === 'croc' ? 174 :
      kind === 'fish' || kind === 'ray' ? 160 : 208 - this.h;
    this.facing = 1;
    this.damage = 1;
    this.vx = this.vy = this.flash = 0;
    this.age = tile * 7;
    this.cooldown = 40;
    this.telegraph = 0;
    this.lunge = 0;
  }

  update(game) {
    this.age++;
    this.flash = Math.max(0, this.flash - 1);
    const distance = game.player.x - this.x;
    if (this.kind === 'bat' || this.kind === 'fish' || this.kind === 'ray') {
      const previousX = this.x;
      const range = this.kind === 'bat' ? 26 : this.kind === 'ray' ? 38 : 32;
      this.x = this.home + Math.sin(this.age / (this.kind === 'ray' ? 23 : 31)) * range;
      this.y = this.baseY + Math.sin(this.age / 19) * (this.kind === 'bat' ? 17 : 11);
      if (Math.abs(this.x - previousX) > .06) this.facing = Math.sign(this.x - previousX);
      return;
    }
    if (this.ambush) this.hunt(game, distance);
    if (this.kind === 'croc') {
      const target = this.home + Math.sin(this.age / 31) * 24;
      const velocity = this.telegraph ? 0 : this.lunge ? this.facing * 2.35 : (target - this.x) * .12;
      this.x = clamp(this.x + velocity, this.home - 38, this.home + 38);
      this.y = this.baseY + Math.sin(this.age / 20) * 7;
      if (!this.lunge && !this.telegraph && Math.abs(velocity) > .12) this.facing = Math.sign(velocity);
      return;
    }
    const chasing = this.kind === 'scarab' && Math.abs(distance) < 56 && Math.abs(this.x - this.home) < 40;
    if (chasing) this.facing = Math.sign(distance) || this.facing;
    const ahead = this.x + (this.facing > 0 ? this.w + 3 : -4);
    const groundAhead = game.world.collision.has({ x: ahead, y: 208, w: 2, h: 2 }, '#');
    if (!groundAhead || !this.lunge && !this.telegraph &&
        Math.abs(this.x - this.home) > 30 && Math.sign(this.x - this.home) === this.facing) {
      if (!groundAhead) this.lunge = 0;
      this.facing *= -1;
      this.vx = 0;
    }
    if (this.kind === 'hopper' && this.grounded && Math.abs(distance) < 70 && this.age % 50 === 0) {
      this.facing = Math.sign(distance) || 1;
      this.vy = -3.6;
    }
    const speed = this.telegraph ? 0 : this.lunge ? 2.4 : chasing ? 1.15 :
      this.kind === 'hopper' && !this.grounded ? 1.2 : 0.65;
    this.vx += (this.facing * speed - this.vx) * .38;
    this.vy = Math.min(6, this.vy + 0.23);
    game.world.physics.move(this);
    if (this.y > 250) this.hp = 0;
  }

  hunt(game, distance) {
    this.cooldown = Math.max(0, this.cooldown - 1);
    this.lunge = Math.max(0, this.lunge - 1);
    if (this.telegraph) {
      if (--this.telegraph) return;
      if (this.kind === 'spitter') {
        game.shots.push({ x: this.x + this.w / 2, y: this.y + 1, w: 6, h: 4,
          vx: this.facing * 3.3, vy: -.35, gravity: .035, life: 36,
          hostile: true, color: '#bdf092', style: 'spore' });
      } else {
        this.lunge = 17;
        if (this.kind === 'ripper') this.vy = -2.25;
      }
      return;
    }
    if (this.cooldown || this.lunge || Math.abs(distance) > this.ambush.range ||
        Math.abs(this.y - game.player.y) > 33) return;
    this.facing = Math.sign(distance) || this.facing;
    this.telegraph = this.ambush.warning;
    this.cooldown = this.ambush.cooldown;
  }

  hit(amount, game) {
    if (this.flash || this.hp <= 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.flash = 6;
    if (!this.hp) {
      if (!this.isBoss) game.rewardEnemy(this);
      game.audio.effect('pickup');
    }
  }
}
