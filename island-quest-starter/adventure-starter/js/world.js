class WorldManager {
  load(id, defeated, collected = new Set()) {
    this.id = id;
    this.area = AREAS[id];
    this.theme = this.area.theme ?? id;
    const market = this.area.market;
    this.market = market ? { x: market[0] * TILE - 14, y: market[1] * TILE - 32, w: 28, h: 32 } : null;
    this.tilemap = new Tilemap(this.area);
    this.rocks = [];
    (this.area.rocks ?? []).forEach(([col, row], index) =>
      this.addRock(col, row, 'rock:' + id + ':' + index, collected));
    this.collision = new CollisionSystem(this.tilemap, this.rocks);
    this.physics = new PhysicsEngine(this.collision);
    this.enemies = (this.area.enemies ?? []).map(([kind, tile, variant]) => Object.assign(new Enemy(kind, tile), variant));
    this.addBoss(this.area.boss, defeated, this.area.bossName);
    this.items = this.area.items.map(([kind, x, y = 12], index) => ({
      id: id + ':' + index, kind, x: x * TILE + 4, y: y * TILE + 2, w: 10, h: 12
    }));
    this.exits = this.area.exits.map(([tile, target, entry, requirement]) => ({
      x: tile * TILE, y: 178, w: 20, h: 30, target, entry, requirement
    }));
  }

  addBoss(boss, defeated, name) {
    if (!boss || defeated.has(boss[0])) return;
    const enemy = new Boss(...boss);
    if (name) enemy.name = name;
    this.enemies.push(enemy);
  }

  addRock(col, row, key, collected) {
    this.rocks.push({ key, x: col * TILE, y: row * TILE, w: TILE, h: TILE, kind: '#', broken: collected.has(key) });
  }

  nearby(player) { return this.exits.find(exit => overlaps(expand(exit, 13), player)); }

  nearMarket(player) { return Boolean(this.market && overlaps(expand(this.market, 9), player)); }

  floorBelow(x, y) {
    const col = Math.floor(x / TILE);
    for (let row = Math.max(0, Math.floor(y / TILE)); row < this.tilemap.height; row++) {
      if ('#='.includes(this.tilemap.at(col, row))) return row * TILE;
    }
    return this.tilemap.height * TILE;
  }

  breakRocks(game, x, y, reach) {
    for (const rock of this.rocks) {
      if (rock.broken || Math.hypot(x - rock.x - 8, y - rock.y - 8) > reach) continue;
      rock.broken = true;
      game.collected.add(rock.key);
      game.rewardEnemy({ apples: 3 });
    }
  }
}
