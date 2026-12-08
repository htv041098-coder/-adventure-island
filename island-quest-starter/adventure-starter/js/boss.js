const BOSSES = {
  guardian: { name: ['Hộ Vệ Hổ Phách', 'Amber Sentinel'], hp: 20, color: '#dc9b64', shade: '#945571' },
  forge: { name: ['Kẻ Canh Lò Tro', 'Cinder Warden'], hp: 30, color: '#ee8170', shade: '#973b55' },
  regent: { name: ['Nhiếp Chính Nhật Thực', 'Eclipse Regent'], hp: 44, color: '#c49be7', shade: '#6d4c9d' }
};

class Boss extends Enemy {
  constructor(kind, tile) {
    super('beetle', tile);
    Object.assign(this, BOSSES[kind]);
    this.kind = kind;
    this.maxHp = this.hp;
    this.w = 30;
    this.h = 30;
    this.y = 208 - this.h;
    this.age = 0;
    this.phase = 1;
    this.cooldown = 95;
    this.telegraph = 0;
    this.isBoss = true;
  }

  update(game) {
    this.flash = Math.max(0, this.flash - 1);
    const distance = game.player.x - this.x;
    if (Math.abs(distance) > 210) return;
    this.age++;
    this.facing = Math.sign(distance) || 1;
    this.phase = 1 + Number(this.hp <= this.maxHp * 0.65) +
      Number(this.kind === 'regent' && this.hp <= this.maxHp * 0.3);
    this.cooldown--;
    this.telegraph = Math.max(0, 29 - this.cooldown);
    if (this.cooldown <= 0) {
      this.barrage(game);
      this.cooldown = 115 - this.phase * 22;
      this.telegraph = 0;
    }
    const arena = this.kind === 'regent' ? 62 : 56;
    const speed = this.telegraph ? 0 : 0.38 + this.phase * 0.17;
    this.x = clamp(this.x + this.facing * speed, this.home - arena, this.home + 36);
    this.vy = Math.min(6, this.vy + 0.23);
    game.world.physics.move(this);
  }

  barrage(game) {
    for (let i = 0; i < this.phase; i++) {
      game.shots.push({
        x: this.x + this.w / 2, y: this.y + 17 - i * 7, w: 7, h: 6,
        vx: this.facing * (2.3 + i * 0.38), vy: i * -0.45,
        life: 90, hostile: true, color: this.color
      });
    }
    if (this.kind !== 'guardian' && this.phase > 1 && this.grounded) this.vy = -3.2;
    game.audio.effect('attack');
  }

  hit(amount, game) {
    super.hit(amount, game);
    if (!this.hp) game.bossDefeated(this.kind);
  }
}
