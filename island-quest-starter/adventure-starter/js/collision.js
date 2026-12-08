const TILE = 16;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x &&
  a.y < b.y + b.h && a.y + a.h > b.y;
const expand = (box, pixels) => ({
  x: box.x - pixels, y: box.y - pixels, w: box.w + pixels * 2, h: box.h + pixels * 2
});

class CollisionSystem {
  constructor(tilemap, rocks = []) {
    this.tilemap = tilemap;
    this.rocks = rocks;
  }

  tiles(box, filter) {
    const result = [];
    const right = Math.floor((box.x + box.w - 0.001) / TILE);
    const bottom = Math.floor((box.y + box.h - 0.001) / TILE);
    for (let y = Math.floor(box.y / TILE); y <= bottom; y++) {
      for (let x = Math.floor(box.x / TILE); x <= right; x++) {
        let kind = this.tilemap.at(x, y);
        if (filter.includes('~') && this.tilemap.waterAt(x, y)) kind = '~';
        if (filter.includes(kind)) result.push({ x: x * TILE, y: y * TILE, w: TILE, h: TILE, kind });
      }
    }
    if (filter.includes('#')) {
      for (const rock of this.rocks) if (!rock.broken && overlaps(box, rock)) result.push(rock);
    }
    return result;
  }

  has(box, kinds) { return this.tiles(box, kinds).length > 0; }
}
