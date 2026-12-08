class Tilemap {
  constructor({ width, gaps = [], platforms = [], climbs = [], water = [], lava = [] }) {
    this.width = width;
    this.height = 15;
    this.rows = Array.from({ length: this.height }, () => Array(width).fill('.'));
    this.water = water;
    this.paint('#', 0, 13, width, 2);
    for (const [x, length] of gaps) this.paint('.', x, 13, length, 2);
    for (const [x, y, length] of platforms) this.paint('=', x, y, length, 1);
    for (const [x, y, height] of climbs) this.paint('H', x, y, 1, height);
    for (const [x, length] of lava) this.paint('^', x, 12, length, 1);
  }

  paint(kind, x, y, width, height) {
    for (let row = y; row < y + height; row++) {
      for (let col = x; col < x + width; col++) this.rows[row][col] = kind;
    }
  }

  at(x, y) {
    if (x < 0 || x >= this.width) return '#';
    return this.rows[y]?.[x] ?? '.';
  }

  waterAt(x, y) {
    return this.water.some(([left, top, width, height]) =>
      x >= left && x < left + width && y >= top && y < top + height);
  }

  get pixels() { return this.width * TILE; }
}
