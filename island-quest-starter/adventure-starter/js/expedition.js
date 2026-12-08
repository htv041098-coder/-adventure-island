class Expedition {
  constructor(game) { this.game = game; }

  get area() { return EXPEDITION[this.game.world.id]; }
  get ending() {
    return Object.keys(EXPEDITION_ENDINGS).find(id => this.has('ending-' + id));
  }

  has(id) { return this.game.collected.has('expedition:' + id); }

  mark(id) {
    this.game.collected.add('expedition:' + id);
    this.game.dirty = true;
  }

  visible(point) {
    return !this.has(point.id) && (!point.only || this.has(point.only)) &&
      (!point.unless || !this.has(point.unless));
  }

  enter(saved) {
    const { world } = this.game;
    if (!this.area) return;
    const seconds = this.area.seconds;
    const full = (seconds - (this.has('leave') ? 20 : 0)) * 60;
    this.remaining = seconds ? Number.isFinite(saved?.remaining) ?
      clamp(Math.floor(saved.remaining), 0, full) : full : null;
    for (const entry of [...(this.area.events ?? []), ...this.area.points]) {
      if (this.has(entry.id)) this.apply(entry);
    }
    for (const point of this.area.points) {
      const [col, row = 12] = point.at;
      world.items.push({ ...point, kind: 'expedition', x: col * TILE + 3, y: row * TILE + 1, w: 10, h: 14 });
    }
    const branchIntro = this.has('rescue') ? this.area.rescueIntro : this.area.soloIntro;
    this.say(branchIntro ?? this.area.intro, 370);
  }

  say(pair, length = 280) {
    this.game.message = { pair, until: this.game.age + length, expedition: true };
  }

  near(player) {
    return this.game.world.items.find(item => item.kind === 'expedition' && this.visible(item) &&
      overlaps(expand(player, 10), item));
  }

  blocked(point) {
    const missing = point.needs?.find(id => !this.has(id));
    if (missing) {
      const clue = Object.values(EXPEDITION).flatMap(area => area.points).find(entry => entry.id === missing);
      return ['Cần ' + clue.label[0], 'Requires: ' + clue.label[1]];
    }
    if (point.clear && (!this.has(point.clear) ||
        this.game.world.enemies.some(enemy => enemy.encounter === point.clear && enemy.hp > 0))) {
      return ['Dọn đàn săn mồi quanh trạm trước khi đưa đội qua.', 'Clear the predators around the checkpoint before moving the team.'];
    }
    return null;
  }

  interact(point) {
    const blocked = this.blocked(point);
    if (blocked) { this.say(blocked); return; }
    this.mark(point.id);
    if (point.ending) { this.finish(point.ending); return; }
    if (point.id === 'medkit') {
      this.game.player.hp = Math.min(this.game.player.hp + 2, this.game.player.maxHp);
    }
    if (point.weapon) {
      this.game.inventory.acquire(point.weapon);
      this.game.inventory.weapon = point.weapon;
    }
    this.apply(point);
    this.game.audio.effect(point.sound ?? 'pickup');
    this.say(point.line);
    this.game.save();
  }

  apply(entry) {
    const { world } = this.game;
    if (entry.boss) world.addBoss(entry.boss, this.game.defeated, entry.bossName);
    for (const [col, width] of entry.gaps ?? []) world.tilemap.paint('.', col, 13, width, 2);
    for (const [col, width] of entry.lava ?? []) world.tilemap.paint('^', col, 12, width, 1);
    for (const [col, row] of entry.rocks ?? []) {
      world.addRock(col, row, 'expedition-rock:' + entry.id, this.game.collected);
    }
    for (const [index, [kind, tile, variant]] of (entry.enemies ?? []).entries()) {
      const key = entry.id + '-enemy-' + index;
      if (!this.has(key)) {
        const enemy = Object.assign(new Enemy(kind, tile), variant);
        enemy.encounter = entry.id;
        enemy.expeditionKey = key;
        if (kind === 'ripper') enemy.cooldown = 0;
        world.enemies.push(enemy);
      }
    }
  }

  step() {
    if (!this.area) return;
    if (this.remaining !== null && --this.remaining <= 0) {
      this.remaining = 0;
      this.finish('trapped');
      return;
    }
    const { player } = this.game;
    for (const event of this.area.events ?? []) {
      if (player.x < event.tile * TILE || !this.visible(event)) continue;
      this.mark(event.id);
      this.apply(event);
      if (event.sound) this.game.audio.effect(event.sound);
      if (event.sound === 'rumble') this.game.combat.shake = 12;
      const line = event.alternate && this.has(event.alternate[0]) ? event.alternate[1] : event.line;
      this.say(line, 205);
      this.game.save();
    }
  }

  finish(ending) {
    this.mark('ending-' + ending);
    this.game.finish('win');
  }

  objective(area = this.area) {
    return area.rescueGoal && this.has('rescue') ? area.rescueGoal : area.goal;
  }

  gate(requirement) {
    return requirement === 'evacuation-choice' ? this.has('rescue') || this.has('leave') : this.has(requirement);
  }

  gateHint(requirement) {
    return requirement === 'evacuation-choice' ?
      ['Hãy chọn cứu người hoặc rời đi ở căn cứ.', 'Choose whether to rescue the group or leave.'] : this.area.goal;
  }
}
