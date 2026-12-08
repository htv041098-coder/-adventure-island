class SaveManager {
  static read(key) {
    try { return JSON.parse(localStorage.getItem('island-quest.' + key + '.v1')); }
    catch { return null; }
  }

  static write(key, value) {
    try {
      localStorage.setItem('island-quest.' + key + '.v1', JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  static progress(expedition = false) {
    const data = this.read(expedition ? 'expedition' : 'progress');
    if (!data || !Object.hasOwn(AREAS, data.area) || Object.hasOwn(EXPEDITION, data.area) !== expedition || !Number.isFinite(data.x) ||
        !Number.isFinite(data.y) || !Number.isFinite(data.hp) || data.hp <= 0 ||
        !['collected', 'defeated', 'visited'].every(key => Array.isArray(data[key])) ||
        !data.inventory || !['weapons', 'dinosaurs', 'relics'].every(key => Array.isArray(data.inventory[key]))) {
      return null;
    }
    return data;
  }
}
