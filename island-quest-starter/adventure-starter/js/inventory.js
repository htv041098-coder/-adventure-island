const WEAPONS = {
  club: { name: ['Chùy gỗ', 'Wood club'], damage: 2, cooldown: 21, color: '#f8ca8a', price: 2 },
  axe: { name: ['Rìu đá', 'Stone axe'], damage: 2, cooldown: 26, color: '#d2e3e6',
    speed: 3.7, life: 42, gravity: 0.17, lift: -2.9, style: 'axe', price: 3, upgradeOnly: true },
  spear: { name: ['Giáo', 'Spear'], damage: 3, cooldown: 27, color: '#fae2a1',
    speed: 5.9, life: 32, gravity: 0, lift: 0, price: 4, upgradeOnly: true },
  sling: { name: ['Ná', 'Sling'], damage: 1, cooldown: 10, color: '#efac95',
    speed: 7, life: 36, gravity: 0, lift: 0, price: 3, upgradeOnly: true },
  saber: { name: ['Kiếm San Hô', 'Coral Saber'], damage: 3, cooldown: 16, color: '#ffab93',
    reach: 27, price: 2, description: ['Chém rộng, hồi đòn nhanh.', 'Wide slash, short recovery.'] },
  bow: { name: ['Cung Gió', 'Wind Bow'], damage: 2, cooldown: 17, color: '#c3ecaa',
    speed: 8, life: 42, gravity: 0, lift: 0, style: 'arrow',
    price: 5, description: ['Bắn tên nhanh theo đường thẳng.', 'Fires fast, straight arrows.'] },
  ring: { name: ['Luân Đao Nhật Thực', 'Eclipse Ring'], damage: 3, cooldown: 26, color: '#e6c5ff',
    speed: 5, life: 38, gravity: 0, lift: 0, style: 'ring', pierce: 1,
    price: 8, description: ['Lưỡi đao xoay xuyên qua một mục tiêu.', 'The spinning blade pierces one target.'] },
  flint: { name: ['Rìu Đá Xoáy', 'Whirling Flint Axe'], damage: 2, cooldown: 19, color: '#c1e1ea',
    speed: 4.3, life: 41, gravity: .19, lift: -3.4, style: 'axe',
    price: 3, description: ['Ném rìu xoay theo vòng cung.', 'Throws a spinning axe in an arc.'] },
  hammer: { name: ['Búa Basalt', 'Basalt Hammer'], damage: 4, cooldown: 29, reach: 19, color: '#deb487',
    price: 4, markets: ['cave', 'volcano'], description: ['Đập mạnh ở tầm gần.', 'Heavy close-range blow.'] },
  boomerang: { name: ['Boomerang Gỗ', 'Wood Boomerang'], damage: 2, cooldown: 25, color: '#e4bd82',
    price: 4, speed: 4.8, life: 49, returnAfter: 18, pierce: 1, style: 'boomerang',
    description: ['Bay trở về sau khi ném.', 'Returns after being thrown.'] },
  flare: { name: ['Cầu Lửa Hổ Phách', 'Amber Fireball'], damage: 3, cooldown: 26, color: '#ffd579',
    speed: 5.2, life: 46, gravity: .10, lift: -1.25, style: 'fireball', bounces: 1,
    price: 6, markets: ['cave', 'beach', 'reef', 'snow', 'volcano', 'castle'],
    description: ['Cầu lửa tầm xa, nảy một lần trên nền đá.',
      'Long-range fireball that bounces once off solid ground.'] }
};

const EQUIPMENT = { ...WEAPONS, ...DINOSAURS };
const MAX_GEAR_LEVEL = 3;
const marketStock = (area, inventory) => Object.keys(EQUIPMENT).filter(id => {
  const offer = EQUIPMENT[id];
  return offer.price && (inventory.level(id) ||
    !offer.upgradeOnly && (!offer.markets || offer.markets.includes(area)));
});

class Inventory {
  constructor(state = {}) {
    this.weapons = [...new Set(['club', ...(state.weapons ?? []).filter(id => Object.hasOwn(WEAPONS, id))])];
    this.dinosaurs = [...new Set((state.dinosaurs ?? []).filter(id => Object.hasOwn(DINOSAURS, id)))];
    this.relics = (state.relics ?? []).filter(id => ['pearl', 'seal'].includes(id));
    this.fruit = Math.max(0, Math.floor(Number(state.fruit) || 0));
    this.weapon = this.weapons.includes(state.weapon) ? state.weapon : 'club';
    this.companion = this.dinosaurs.includes(state.companion) ? state.companion : null;
    this.levels = {};
    for (const id of [...this.weapons, ...this.dinosaurs]) {
      const level = state.levels?.[id];
      if (Number.isInteger(level) && level > 1) this.levels[id] = Math.min(level, MAX_GEAR_LEVEL);
    }
  }

  cycle() { this.weapon = this.weapons[(this.weapons.indexOf(this.weapon) + 1) % this.weapons.length]; }

  level(id) {
    return this.weapons.includes(id) || this.dinosaurs.includes(id) ? this.levels[id] ?? 1 : 0;
  }

  acquire(id) {
    const items = Object.hasOwn(DINOSAURS, id) ? this.dinosaurs : this.weapons;
    if (!items.includes(id)) items.push(id);
  }

  cost(id) { return EQUIPMENT[id].price * Math.max(1, this.level(id)); }

  buy(id) {
    if (!Object.hasOwn(EQUIPMENT, id) || !EQUIPMENT[id].price) return 0;
    const level = this.level(id);
    const cost = this.cost(id);
    if (level >= MAX_GEAR_LEVEL || this.fruit < cost) return 0;
    this.fruit -= cost;
    this.acquire(id);
    this.levels[id] = level + 1;
    return level + 1;
  }
}
