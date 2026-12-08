const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 180;

class Camera {
  x = 0;
  y = 0;
  look = 0;
  previousX = 0;
  previousY = 0;

  follow(player, tilemap, snap = false) {
    const lead = clamp(player.vx * 14, -27, 27);
    this.look = snap ? 0 : this.look + (lead - this.look) * .075;
    const targetX = clamp(player.x + player.w / 2 + this.look - VIEW_WIDTH / 2,
      0, Math.max(0, tilemap.pixels - VIEW_WIDTH));
    const targetY = clamp(player.y + player.h / 2 + 21 - VIEW_HEIGHT / 2,
      0, Math.max(0, tilemap.height * TILE - VIEW_HEIGHT));
    this.previousX = snap ? targetX : this.x;
    this.previousY = snap ? targetY : this.y;
    this.x = snap ? targetX : this.x + (targetX - this.x) * .15;
    this.y = snap ? targetY : this.y + (targetY - this.y) * .12;
  }

  sample(alpha) {
    return { x: this.previousX + (this.x - this.previousX) * alpha,
      y: this.previousY + (this.y - this.previousY) * alpha };
  }
}
