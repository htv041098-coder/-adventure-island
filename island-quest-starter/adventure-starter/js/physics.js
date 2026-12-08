class PhysicsEngine {
  constructor(collision) { this.collision = collision; }

  move(body) {
    const horizontal = body.vx;
    body.x += horizontal;
    for (const tile of this.collision.tiles(body, '#')) {
      if (horizontal > 0) body.x = Math.min(body.x, tile.x - body.w);
      if (horizontal < 0) body.x = Math.max(body.x, tile.x + TILE);
      body.vx = 0;
    }
    const previousBottom = body.y + body.h;
    const vertical = body.vy;
    body.y += vertical;
    body.grounded = false;
    for (const tile of this.collision.tiles(body, '#=')) {
      if (tile.kind === '=' && (vertical < 0 || previousBottom > tile.y + 0.001)) continue;
      if (vertical >= 0) {
        body.y = Math.min(body.y, tile.y - body.h);
        body.grounded = true;
      } else {
        body.y = Math.max(body.y, tile.y + TILE);
      }
      body.vy = 0;
    }
    if (body.y < 3) {
      body.y = 3;
      body.vy = 0;
    }
  }
}
