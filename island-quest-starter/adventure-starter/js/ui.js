const labels = {
  assetCredits: ['Nguồn và giấy phép đồ họa','Artwork credits and licenses'],
  edition: ['TRO & THỦY TRIỀU','ASH & TIDE'], new: ['Chơi tuyến gốc','Play Original'],
  expeditionNew: ['Chơi Đảo Hồi Sinh','Play Revival Island'],
  expeditionContinue: ['Tiếp tục Đảo Hồi Sinh','Continue Revival Island'],
  expeditionLog: ['Nhật ký Đảo Hồi Sinh','Revival Island Journal'],
  expeditionBonus: ['Mục tiêu phụ','Optional objective'],
  continue: ['Tiếp tục tuyến gốc','Continue Original'], pause: ['Tạm dừng','Pause'], paused: ['Đang tạm dừng','Paused'],
  resume: ['Tiếp tục','Resume'], title: ['Về tiêu đề','Title Screen'], settings: ['Cài đặt','Settings'],
  map: ['Bản đồ','World Map'], inventory: ['Túi đồ','Inventory'], back: ['Quay lại','Back'],
  market: ['Chợ đảo','Island Market'], marketPrompt: ['D / Tương tác · Chợ đảo','D / Interact · Island market'],
  marketCategory: ['Loại mặt hàng','Stock category'], dinosaurs: ['Khủng long','Dinosaurs'],
  ultimate: ['Tuyệt kỹ','Ultimate'], ultimateReady: ['Sẵn sàng','Ready'], casting: ['Đang vận lực','Charging'],
  marketBought: ['Đã mua và trang bị','Purchased and equipped'], upgraded: ['Đã nâng cấp','Upgraded'],
  maxLevel: ['Cấp tối đa','Max level'], level: ['Cấp','Lv.'],
  language: ['Ngôn ngữ','Language'], volume: ['Âm lượng','Volume'], save: ['Lưu game','Save Game'],
  quality: ['Chất lượng hình ảnh','Graphics quality'], auto: ['Tự động','Auto'], low: ['Thấp','Low'],
  high: ['Cao','High'], ultra: ['Tối đa','Ultra'], effects: ['Hạt và rung camera','Particles and camera shake'],
  fullscreen: ['Toàn màn hình','Fullscreen'], exitFullscreen: ['Thoát toàn màn hình','Exit fullscreen'],
  saved: ['Đã lưu tiến trình.','Progress saved.'], saveFailed: ['Trình duyệt không cho phép lưu.','Browser storage is unavailable.'],
  over: ['Hết máu','Game Over'], overNote: ['Chơi lại từ lần lưu gần nhất.','Retry from your latest save.'],
  retry: ['Thử lại','Retry'], win: ['Bình minh trở lại','Dawn Returns'],
  winNote: ['Bạn đã đánh bại Nhiếp Chính Nhật Thực. Hòn đảo lại đón ánh mặt trời.',
    'You defeated the Eclipse Regent. Sunlight has returned to the island.'],
  left: ['Trái','Left'], right: ['Phải','Right'], up: ['Lên','Up'], down: ['Xuống','Down'],
  move: ['Di chuyển','Move'], climb: ['Leo / Bơi','Climb / Swim'], jump: ['Nhảy','Jump'], attack: ['Đánh','Attack'],
  skill: ['Kỹ năng','Skill'], interact: ['Tương tác','Interact'], swap: ['Đổi vũ khí','Swap weapon'],
  weapons: ['Vũ khí','Weapons'], companions: ['Bạn đồng hành','Companions'], relics: ['Bảo vật','Relics'],
  onFoot: ['Đi bộ','On foot'], health: ['Máu','Health'], fruit: ['Táo','Apples'],
  footWeapons: ['Dùng khi đi bộ','Used on foot'],
  empty: ['Chưa có','None yet'], unknown: ['Chưa khám phá','Unexplored'],
  replace: ['Bắt đầu lại và thay thế lần lưu hiện tại?', 'Start over and replace your current save?']
};
const objectives = {
  village: ['Chợ vũ khí ở cạnh chân cầu thang đầu tiên.', 'The weapon market is at the foot of the first ladder.'],
  jungle: ['Giữ ↑ để leo dây. Tìm rìu trên tán cây để vào hang.', 'Hold ↑ to climb. Find the canopy axe to enter the cave.'],
  cave: ['Tìm trứng Sương và đánh bại Hộ Vệ.', 'Find the Frost egg and defeat the Sentinel.'],
  beach: ['Cưỡi Triều vào cổng dưới nước. Cưỡi Sương để lên núi tuyết.',
    'Mount Tide for the submerged gate. Mount Frost for the snowy pass.'],
  reef: ['Bơi bằng ↑/↓. Tìm Ngọc Triều rồi quay lại vịnh.', 'Swim with ↑/↓. Find the Tide Pearl and return to the coast.'],
  snow: ['Tìm trứng Gió. Cổng núi lửa cần Ngọc Triều.', 'Find the Gale egg. The volcano gate requires the Tide Pearl.'],
  volcano: ['Cưỡi Than qua dung nham. Lấy Ấn Tro để mở cổng thành ở làng.',
    'Ride Ember across lava. Win the Ash Seal to open the keep gate in the village.'],
  castle: ['Cưỡi Gió và giữ S để bay qua vực rộng.', 'Mount Gale and hold S to fly across the wide chasm.']
};

class UIManager {
  stockType = 'weapon';

  constructor(game) {
    this.game = game;
    this.el = id => document.getElementById(id);
    this.stage = this.el('stage');
    this.stockTabs = [...document.querySelectorAll('[data-stock]')];
    for (const tab of this.stockTabs) {
      tab.onclick = () => {
        this.stockType = tab.dataset.stock;
        this.market();
      };
    }
    this.panels = [...document.querySelectorAll('[data-screen]')];
    this.health = Array.from({ length: 8 }, () => {
      const bar = document.createElement('i');
      bar.setAttribute('aria-hidden', 'true');
      this.el('health').append(bar);
      return bar;
    });
    this.el('new').onclick = () => {
      if (SaveManager.progress() && !confirm(this.copy('replace'))) return;
      game.start();
      game.save(true);
    };
    const resume = () => {
      const save = SaveManager.progress();
      game.start(save);
      if (!save) game.save(true);
    };
    this.el('continue').onclick = resume;
    this.el('expedition-new').onclick = () => {
      if (SaveManager.progress(true) && !confirm(this.copy('replace'))) return;
      game.start(null, true);
      game.save(true);
    };
    const resumeExpedition = () => game.start(SaveManager.progress(true), true);
    this.el('expedition-continue').onclick = resumeExpedition;
    this.el('retry').onclick = () => game.expedition.area ? resumeExpedition() : resume();
    this.el('pause').onclick = () => game.setScreen('pause');
    this.el('open-map').onclick = () => game.setScreen('map');
    this.el('open-inventory').onclick = () => game.setScreen('inventory');
    for (const button of document.querySelectorAll('[data-go]')) {
      button.onclick = () => {
        if (button.dataset.go === 'title') game.save();
        game.setScreen(button.dataset.go);
      };
    }
    for (const source of ['title', 'pause']) {
      this.el(source + '-settings').onclick = () => {
        game.settingsReturn = source;
        game.setScreen('settings');
      };
    }
    this.el('settings-back').onclick = () => game.setScreen(game.settingsReturn);
    this.el('save').onclick = () =>
      this.setText('save-result', this.copy(game.save(true) ? 'saved' : 'saveFailed'));
    this.el('language').onchange = event => {
      game.settings.language = event.target.value;
      this.settingsChanged();
    };
    this.el('volume').oninput = event => {
      game.settings.volume = Number(event.target.value) / 100;
      this.settingsChanged();
    };
    this.el('quality').onchange = event => {
      game.settings.quality = event.target.value;
      this.settingsChanged();
    };
    this.el('effects').onchange = event => {
      game.settings.effects = event.target.checked;
      this.settingsChanged();
    };
    const fullscreen = this.el('fullscreen');
    fullscreen.hidden = !document.fullscreenEnabled;
    fullscreen.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await fullscreen.closest('.arcade').requestFullscreen();
        if (game.screen === 'play') this.stage.focus({ preventScroll: true });
      } catch {
        fullscreen.hidden = true;
      }
    };
    document.addEventListener('fullscreenchange', () => this.fullscreenLabel());
  }

  fullscreenLabel() {
    this.setText('fullscreen', this.copy(document.fullscreenElement ? 'exitFullscreen' : 'fullscreen'));
  }

  settingsChanged() {
    this.game.configure();
    SaveManager.write('settings', this.game.settings);
  }

  copy(key) { return this.game.local(labels[key]); }

  gearLabel(id) {
    const level = this.game.inventory.level(id);
    const label = level >= 2 ? WEAPON_TIERS[id]?.[level - 2] ?? EQUIPMENT[id].name : EQUIPMENT[id].name;
    return this.game.local(label) + ' · ' + this.copy('level') + ' ' + level;
  }

  setText(id, value) {
    const element = this.el(id);
    if (element.textContent !== value) element.textContent = value;
  }

  translate() {
    document.querySelectorAll('[data-copy]').forEach(element => {
      element.textContent = this.copy(element.dataset.copy);
    });
    document.querySelectorAll('[data-label]').forEach(element => {
      element.setAttribute('aria-label', this.copy(element.dataset.label));
    });
    this.el('health').setAttribute('aria-label', this.copy('health'));
    this.el('language').value = this.game.settings.language;
    this.el('volume').value = this.game.audio.volume * 100;
    this.el('quality').value = this.game.settings.quality;
    this.el('effects').checked = this.game.settings.effects;
    this.fullscreenLabel();
    if (this.game.player) this.refresh();
  }

  show(screen) {
    for (const panel of this.panels) panel.hidden = panel.dataset.screen !== screen;
    const play = screen === 'play';
    this.el('hud').hidden = !play;
    this.el('touch').hidden = !play;
    this.setText('save-result', '');
    if (screen === 'title') {
      this.el('continue').disabled = !SaveManager.progress();
      this.el('expedition-continue').hidden = !SaveManager.progress(true);
    }
    if (screen === 'map') this.map();
    if (screen === 'inventory') this.inventory();
    if (screen === 'market') {
      this.setText('market-status', '');
      this.market();
    }
    if (screen === 'win') {
      const endingId = this.game.expedition.ending;
      const ending = EXPEDITION_ENDINGS[endingId];
      this.setText('win-heading', ending ? this.game.local(ending.title) : this.copy('win'));
      const note = ending ? this.game.local(ending.line) : this.copy('winNote');
      this.setText('win-note', endingId === 'together' && this.game.expedition.has('beacon') ?
        note + ' ' + this.game.local(EXPEDITION_BEACON) : note);
      this.setText('win-score', this.copy('fruit') + ' · ' + this.game.inventory.fruit);
    }
    this.refresh();
    if (play) this.stage.focus({ preventScroll: true });
    else this.panels.find(panel => panel.dataset.screen === screen)?.querySelector('button:not(:disabled), select')?.focus({ preventScroll: true });
  }

  refresh() {
    const { world, inventory, player, age, message } = this.game;
    if (!player || !world.area) return;
    this.setText('area', this.game.local(world.area.name));
    const { expedition } = this.game;
    this.el('mission').hidden = !expedition.area;
    const point = expedition.area && expedition.near(player);
    this.el('interaction').hidden = !point;
    if (point) this.setText('interaction', 'D · ' + this.game.local(point.label));
    if (expedition.area) {
      this.setText('mission-objective', this.game.local(expedition.objective()));
      const clock = this.el('mission-clock');
      clock.hidden = expedition.remaining === null;
      if (!clock.hidden) {
        const seconds = Math.ceil(expedition.remaining / 60);
        this.setText('mission-clock', Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
        clock.classList.toggle('urgent', seconds <= 15);
      }
    }
    this.health.forEach((bar, i) => bar.classList.toggle('full', i < player.hp));
    this.el('health').setAttribute('aria-valuenow', player.hp);
    this.setText('gear', [...(player.mount ?
      [this.gearLabel(player.mount), this.game.local(DINOSAURS[player.mount].attack.name)] :
      [this.gearLabel(inventory.weapon), this.copy('onFoot')]),
      inventory.fruit + ' ' + this.copy('fruit').toLowerCase()].join(' · '));
    const legendary = player.mount && inventory.level(player.mount) === 3;
    const ultimate = this.el('ultimate-status');
    const touchUltimate = document.querySelector('[data-action="ultimate"]');
    ultimate.hidden = touchUltimate.hidden = !legendary;
    if (legendary) {
      const seconds = Math.max(0, Math.ceil((player.ultimateReadyAt - age) / 60));
      const { cast, motion } = this.game.combat;
      const move = motion.current;
      const charging = cast || (move?.kind === 'quake' && move.tick <= move.windup);
      const status = charging ? this.copy('casting') : seconds ? seconds + 's' : this.copy('ultimateReady');
      this.setText('ultimate-status', 'F · ' + this.game.local(DINO_COMBAT[player.mount].ultimate) + ' · ' + status);
      touchUltimate.disabled = Boolean(seconds);
    }
    const boss = world.enemies.find(enemy => enemy.isBoss && enemy.hp > 0 && Math.abs(player.x - enemy.x) < 180);
    this.el('boss-bar').hidden = !boss;
    if (boss) {
      this.el('boss-health').max = boss.maxHp;
      this.el('boss-health').value = boss.hp;
      this.setText('boss-name', this.game.local(boss.name));
      this.el('boss-health').setAttribute('aria-label', this.game.local(boss.name));
    }
    const exit = world.nearby(player);
    let hint = message?.until > age ? this.game.local(message.pair) : '';
    if (!hint && exit) {
      const next = this.game.local(AREAS[exit.target].name);
      hint = this.game.gate(exit.requirement) ? this.copy('interact') + ' · ' + next :
        this.game.local(this.game.gateHint(exit.requirement));
    }
    if (!exit && world.nearMarket(player)) hint = this.copy('marketPrompt');
    if (!hint && world.id === 'village' && player.x < 160) hint = this.game.local(objectives.village);
    this.setText('hint', hint);
  }

  market() {
    const { inventory } = this.game;
    const stock = this.el('market-stock');
    stock.replaceChildren();
    for (const tab of this.stockTabs) tab.setAttribute('aria-pressed', String(tab.dataset.stock === this.stockType));
    const priceLabel = price => price + ' ' +
      (this.game.settings.language === 'en' && price === 1 ? 'apple' : this.copy('fruit').toLowerCase());
    this.setText('market-balance', priceLabel(inventory.fruit));
    const group = this.stockType === 'weapon' ? WEAPONS : DINOSAURS;
    for (const id of marketStock(this.game.world.id, inventory).filter(id => Object.hasOwn(group, id))) {
      const offer = group[id];
      const name = this.game.local(offer.name);
      const level = inventory.level(id);
      const maxed = level >= MAX_GEAR_LEVEL;
      const cost = inventory.cost(id);
      const row = document.createElement('li');
      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = level ? this.gearLabel(id) : name;
      title.style.color = offer.color;
      const description = document.createElement('span');
      const stage = level ? this.game.local(GEAR_STAGES[level - 1]) : '';
      const detail = offer.description ?? offer.skill;
      description.textContent = [stage, detail ? this.game.local(detail) : ''].filter(Boolean).join(' · ');
      info.append(title, description);
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.offer = id;
      button.disabled = maxed || inventory.fruit < cost;
      button.textContent = maxed ? this.copy('maxLevel') : level ?
        this.copy('level') + ' ' + (level + 1) + ' · ' + priceLabel(cost) : priceLabel(cost);
      button.setAttribute('aria-label', name + ' · ' + button.textContent);
      button.onclick = () => {
        const next = this.game.buyOffer(id);
        if (!next) return;
        const scroll = stock.scrollTop;
        this.market();
        stock.scrollTop = scroll;
        this.setText('market-status', this.copy(next > 1 ? 'upgraded' : 'marketBought') + ' · ' + this.gearLabel(id));
        (stock.querySelector('[data-offer="' + id + '"]:not(:disabled)') ??
          this.stockTabs.find(tab => tab.dataset.stock === this.stockType)).focus({ preventScroll: true });
      };
      row.append(info, button);
      stock.append(row);
    }
  }

  map() {
    const { world, visited, expedition } = this.game;
    const map = this.el('world-map');
    map.querySelectorAll('.map-dot').forEach(node => node.remove());
    const areas = expedition.area ? Object.entries(EXPEDITION) :
      Object.entries(AREAS).filter(([id]) => !Object.hasOwn(EXPEDITION, id));
    map.querySelector('path').setAttribute('d', expedition.area ?
      'M' + areas.map(([, area]) => area.map.join(' ')).join('L') : 'M11 28H91V64H11V28 M72 28V64');
    const inspect = id => {
      const stage = expedition.area && EXPEDITION[id];
      const goal = stage ? expedition.objective(stage) : objectives[id];
      const bonus = stage ? ' · ' + this.copy('expeditionBonus') + ' — ' + this.game.local(stage.bonus) : '';
      this.setText('map-guide', visited.has(id) ?
        this.game.local(AREAS[id].name) + ' · ' + this.game.local(goal) + bonus : this.copy('unknown'));
    };
    areas.forEach(([id, area], index) => {
      const marker = document.createElement('button');
      marker.className = 'map-dot' + (visited.has(id) ? ' visited' : '') + (id === world.id ? ' current' : '');
      marker.style.left = area.map[0] + '%';
      marker.style.top = area.map[1] + '%';
      marker.textContent = index + 1;
      const name = this.game.local(area.name);
      marker.title = name;
      marker.setAttribute('aria-label', name);
      if (id === world.id) marker.setAttribute('aria-current', 'location');
      marker.onclick = () => inspect(id);
      map.append(marker);
    });
    inspect(world.id);
  }

  inventory() {
    const { inventory, player } = this.game;
    const root = this.el('inventory-content');
    root.replaceChildren();
    const heading = name => {
      const title = document.createElement('h3');
      title.textContent = this.copy(name);
      root.append(title);
    };
    const line = text => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      root.append(paragraph);
    };
    const { expedition } = this.game;
    if (expedition.area) {
      heading('expeditionLog');
      const completed = Object.values(EXPEDITION).flatMap(area => area.points)
        .filter(point => expedition.has(point.id)).map(point => this.game.local(point.label));
      line(completed.join(' · ') || this.copy('empty'));
    }
    const choices = (items, current, update) => {
      const group = document.createElement('div');
      group.className = 'choices';
      for (const [id, name] of items) {
        const button = document.createElement('button');
        button.textContent = name;
        button.setAttribute('aria-pressed', String(id === current));
        button.onclick = () => {
          update(id);
          this.game.dirty = true;
          this.game.save();
          this.inventory();
          root.querySelector('.' + (id === null || Object.hasOwn(DINOSAURS, id) ? 'mount-choice' : 'weapon-choice') +
            '[aria-pressed=true]')?.focus();
        };
        button.className = id === null || Object.hasOwn(DINOSAURS, id) ? 'mount-choice' : 'weapon-choice';
        group.append(button);
      }
      root.append(group);
    };
    heading('weapons');
    if (player.mount) line(this.copy('footWeapons'));
    choices(inventory.weapons.map(id => [id, this.gearLabel(id)]),
      inventory.weapon, id => { inventory.weapon = id; });
    heading('companions');
    choices([[null, this.copy('onFoot')], ...inventory.dinosaurs.map(id => [id, this.gearLabel(id)])],
      player.mount, id => this.game.mount(id));
    if (player.mount) line(this.game.local(DINOSAURS[player.mount].detail));
    heading('relics');
    line(inventory.relics.map(id => this.game.local(id === 'seal' ? ['Ấn Tro','Ash Seal'] : ['Ngọc Triều','Tide Pearl']))
      .join(' · ') || this.copy('empty'));
    line(this.copy('fruit') + ' · ' + inventory.fruit);
  }
}
