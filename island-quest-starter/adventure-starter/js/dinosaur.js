const DINOSAURS = {
  green: { name: ['Rêu', 'Moss'], color: '#8aca62', shade: '#387044', speed: 2.15,
    price: 4, markets: ['village', 'jungle'],
    attack: { name: ['Cắn', 'Bite'], damage: 3, cooldown: 18, reach: 16, style: 'bite' },
    skill: ['Gầm', 'Roar'], detail: ['A để cắn. S để gầm, ngắt đòn của quái thường và làm chậm boss.',
      'A bites. S roars, interrupting regular enemies and slowing bosses.'] },
  blue: { name: ['Sương', 'Frost'], color: '#78d2f4', shade: '#426593', speed: 2.4,
    price: 5, markets: ['cave', 'beach', 'snow'],
    attack: { name: ['Cắn băng', 'Frost bite'], damage: 3, cooldown: 21, reach: 16, style: 'bite' },
    dash: { time: 24, speed: 4.2, damage: 2 },
    skill: ['Lướt băng', 'Ice dash'], detail: ['Giữ ↓ rồi nhấn A để bắn mảnh băng. S để lướt.',
      'Hold Down and press A to fire an ice shard. S dashes.'] },
  aqua: { name: ['Triều', 'Tide'], color: '#6de1c9', shade: '#2b7584', speed: 1.85,
    price: 5, markets: ['beach', 'reef'],
    attack: { name: ['Bọt nước', 'Bubble shot'], damage: 2, cooldown: 17, speed: 5.6, life: 29, style: 'bubbleShot' },
    skill: ['Xung nước', 'Water pulse'], detail: ['Bơi nhanh và lặn sâu. S bắn xung nước.', 'Swims faster and dives deep. S fires a water pulse.'] },
  wing: { name: ['Gió', 'Gale'], color: '#f4ca77', shade: '#985d65', speed: 2.25,
    price: 7, markets: ['snow', 'volcano', 'castle'],
    attack: { name: ['Lưỡi gió', 'Wing gust'], damage: 3, cooldown: 22, speed: 5.5, life: 28, style: 'gust' },
    skill: ['Bay', 'Flight'], detail: ['Giữ S để bay. Hạ cánh để hồi sức bay.', 'Hold S to fly. Land to recover flight stamina.'] },
  red: { name: ['Than', 'Ember'], color: '#f5846d', shade: '#993e53', speed: 2.05,
    price: 6, markets: ['volcano'],
    attack: { name: ['Cắn lửa', 'Flame bite'], damage: 3, cooldown: 19, reach: 17, style: 'bite' },
    skill: ['Húc đầu / Phun lửa', 'Head bash / Fire breath'],
    detail: ['Cấp 1 húc đầu. Từ cấp 2, S phun lửa, giữ ↓ và nhấn S để gầm. Than đi được qua dung nham.',
      'Head bash at level 1. From level 2, S breathes fire and Down + S roars. Ember crosses lava.'] },
  horn: { name: ['Sừng Hổ Phách', 'Amberhorn'], color: '#ffc98c', shade: '#754855',
    price: 5, markets: ['jungle', 'cave'],
    attack: { name: ['Thúc sừng', 'Horn jab'], damage: 4, cooldown: 24, reach: 18, style: 'bash' },
    speed: 2.12, sprite: 'red', egg: 'wing', dash: { time: 19, speed: 4.05, damage: 4 },
    skill: ['Húc sừng / Dậm đất', 'Horn charge / Stomp'],
    detail: ['A thúc sừng, S lao tới húc. Từ cấp 2, giữ ↓ rồi nhấn S để dậm đất. Cấp 3 dùng F tạo địa chấn.',
      'A jabs with the horns, S charges. From level 2, hold Down and press S to stomp. At level 3, F triggers an earthquake.'] },
  shell: { name: ['Giáp Ngọc', 'Jadeback'], color: '#9ae0bc', shade: '#426d68',
    price: 6, markets: ['beach', 'reef', 'castle'],
    attack: { name: ['Vung đuôi', 'Armor lash'], damage: 3, cooldown: 23, reach: 16, style: 'tail' },
    speed: 1.9, sprite: 'green', egg: 'green', shield: 70, roll: { speed: 3.65, damage: 3 },
    skill: ['Giáp Ngọc', 'Jade Guard'],
    detail: ['Nhấn S để chặn đòn địch trong chốc lát. Vực và dung nham vẫn nguy hiểm.',
      'Press S to briefly block enemy hits. Pits and lava still hurt.'] },
  raptor: { name: ['Móng Lướt', 'Swiftclaw'], color: '#e6b177', shade: '#8f5361',
    speed: 2.34, shape: 'raptor', saddle: [-6, -16], egg: 'red', price: 6, markets: ['jungle', 'cave'],
    attack: { name: ['Cắn nhanh', 'Quick bite'], damage: 3, cooldown: 13, reach: 15, style: 'bite' },
    dash: { time: 17, speed: 4.3, damage: 3, lift: -2.6 },
    skill: ['Vồ nhanh', 'Quick pounce'],
    detail: ['Nhấn S để vồ tới trước và cắn kẻ địch trên đường.', 'Press S to pounce forward and bite enemies in your path.'] },
  stego: { name: ['Gai Mộc', 'Briarback'], color: '#b5cf75', shade: '#4c806e',
    speed: 1.95, shape: 'stego', saddle: [-5, -16], egg: 'blue', price: 7, markets: ['snow', 'volcano'],
    attack: { name: ['Quét đuôi gai', 'Spiked sweep'], damage: 4, cooldown: 24, reach: 18, sweep: true, style: 'tail' },
    shield: 53,
    skill: ['Dựng giáp gai / Dậm đất', 'Briar guard / Stomp'],
    detail: ['A quét đuôi sang hai phía. Cấp 1 nhấn S để dựng giáp. Từ cấp 2, S dậm đất.',
      'A sweeps on both sides. Press S to guard at level 1 or stomp from level 2.'] },
  thunder: { name: ['Sấm Lam', 'Stormcrest'], color: '#ac9cfd', shade: '#584780',
    speed: 2.2, shape: 'spitter', saddle: [-5, -17], egg: 'blue', price: 7, markets: ['snow', 'castle'],
    roll: { speed: 4.4, damage: 2 },
    attack: { name: ['Cắn điện', 'Spark bite'], damage: 2, cooldown: 19, reach: 16, style: 'bite' },
    skill: ['Điện Liên Hoàn', 'Chain Spark'],
    detail: ['Nhấn S để phóng điện vào quái ở gần.', 'Press S to shock nearby enemies.'] }
};

class Dinosaur {
  static skill(player, game) {
    const input = game.input;
    const pressed = input.take('skill');
    if (player.mount === 'wing') {
      if (input.held('skill') && player.flight > 0 && !player.swimming) {
        player.flying = true;
        player.flight--;
        player.vy = Math.max(-1.9, player.vy - 0.53);
        if (pressed) game.audio.effect('wing');
      }
      if (pressed && game.inventory.level(player.mount) >= 2 && !player.skillCooldown &&
          !game.combat.cast && !game.combat.motion.current) {
        player.skillCooldown = 65;
        game.combat.elementalSkill(player, game.inventory.level(player.mount));
      }
      return;
    }
    if (!pressed || !player.mount || player.skillCooldown > 0 || game.combat.cast || game.combat.motion.current) return;
    const mount = DINOSAURS[player.mount];
    const level = game.inventory.level(player.mount);
    player.skillCooldown = 32;
    if (player.mount === 'green') {
      player.skillCooldown = 74 - level * 4;
      game.combat.elementalSkill(player, level);
      return;
    }
    if (player.mount === 'horn') {
      if (level >= 2 && input.held('down')) {
        player.skillCooldown = 62;
        game.combat.elementalSkill(player, level);
      } else {
        player.skillCooldown = 50;
        player.dash = mount.dash.time + level - 1;
        player.mountStrike = 12;
        player.strikeMove = 'bash';
        game.audio.effect('horn');
      }
      return;
    }
    if (player.mount !== 'red' && (player.mount !== 'stego' || level === 1)) {
      game.audio.effect(player.mount);
    }
    if (level >= 2 || player.mount === 'thunder') {
      player.skillCooldown = 62;
      player.mountStrike = 10;
      game.combat.elementalSkill(player, level);
      if (game.combat.motion.current || ['red', 'aqua', 'thunder'].includes(player.mount)) return;
    }
    if (player.mount === 'red') {
      player.mountStrike = 10;
      player.strikeMove = 'bite';
      game.combat.motion.start('bash', player, { damage: 3, reach: 18, element: 'earth' });
      return;
    }
    if (mount.dash) {
      player.dash = mount.dash.time;
      if (player.grounded && mount.dash.lift) player.vy = Math.min(player.vy, mount.dash.lift);
      return;
    }
    if (mount.shield) {
      player.shield = mount.shield + 18 * (level - 1);
      player.skillCooldown = 135;
      return;
    }
    game.fire('#82ffe4', 2, 4.5, 42, 8, 0, 0, { style: 'aqua', level });
  }
}
