const DINO_FORMS = {
  green: { body: 'runner', crest: 'leaf', dark: '#356b55', pale: '#d3ec85', length: 21 },
  blue: { body: 'runner', crest: 'crystal', dark: '#416b97', pale: '#ccf9ff', length: 19 },
  aqua: { body: 'swimmer', crest: 'fin', dark: '#327e88', pale: '#b7f7da', length: 23 },
  wing: { body: 'flyer', crest: 'fin', dark: '#886253', pale: '#fff5be', length: 20 },
  red: { body: 'runner', crest: 'flame', dark: '#923c51', pale: '#ffdda0', length: 24 },
  horn: { body: 'tank', crest: 'horn', dark: '#8a5b55', pale: '#ffda9e', length: 22 },
  shell: { body: 'tank', crest: 'armor', dark: '#456d67', pale: '#cdf2b0', length: 21 },
  raptor: { body: 'runner', crest: 'feather', dark: '#7e526e', pale: '#f9c58d', length: 25 },
  stego: { body: 'tank', crest: 'plate', dark: '#568360', pale: '#fece86', length: 26 },
  thunder: { body: 'runner', crest: 'storm', dark: '#554788', pale: '#fff0a5', length: 20 }
};

const WEAPON_TIERS = {
  club: [['Chùy Nện Đá','Stonebreaker Club'], ['Chùy Địa Chấn','Quake Club']],
  axe: [['Rìu Thép','Steel Axe'], ['Rìu Huyền Thoại','Legendary Axe']],
  flint: [['Rìu Xoáy Đôi','Twin Whirling Axe'], ['Rìu Xoáy Hỏa','Inferno Axe']],
  spear: [['Giáo Thép','Steel Spear'], ['Giáo Năng Lượng','Energy Spear']],
  sling: [['Ná Đá Nảy','Skipping Sling'], ['Ná Thạch Bạo','Burststone Sling']],
  saber: [['Kiếm San Hô Kép','Twin Coral Saber'], ['Kiếm Triều Cắt','Riptide Saber']],
  bow: [['Cung Tam Phong','Triplewind Bow'], ['Cung Mưa Tên','Arrowstorm Bow']],
  ring: [['Song Luân Nhật Thực','Twin Eclipse Rings'], ['Luân Đao Truy Ảnh','Shadowseeker Ring']],
  flare: [['Song Hỏa Hổ Phách','Twin Amber Flames'], ['Hỏa Châu Bùng Nổ','Amber Nova']],
  hammer: [['Búa Chấn Địa','Seismic Hammer'], ['Búa Sấm Sét','Thunder Hammer']],
  boomerang: [['Boomerang Thép','Steel Boomerang'], ['Boomerang Năng Lượng','Energy Boomerang']]
};

const GEAR_STAGES = [['Thường','Normal'], ['Tiến Hóa','Evolution'], ['Huyền Thoại','Legendary']];

class EvolutionArt {
  constructor(g, display) {
    this.g = g;
    this.display = display;
    this.sheet = document.createElement('canvas');
    this.sheet.width = 96;
    this.sheet.height = 64;
    this.sprite = this.sheet.getContext('2d');
  }

  poly(points, color, outline = '#242438') {
    const g = this.g;
    g.fillStyle = color;
    g.strokeStyle = outline;
    g.lineWidth = 1;
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
    g.stroke();
  }

  rounded(points, color, outline) {
    const g = this.g;
    const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    g.beginPath();
    g.moveTo(...midpoint(points.at(-1), points[0]));
    points.forEach(([x, y], index) => {
      g.quadraticCurveTo(x, y, ...midpoint(points[index], points[(index + 1) % points.length]));
    });
    g.closePath();
    g.fillStyle = color;
    g.strokeStyle = outline;
    g.lineWidth = 1;
    g.fill();
    g.stroke();
  }

  tail(length, bend, color, shade, frame) {
    const g = this.g;
    const twitch = Math.sin(frame * .16) * (2 - Math.min(1, Math.abs(bend)));
    const tipX = -length - 10 + Math.abs(bend) * 18;
    const tipY = -15 + 17 * bend + twitch;
    g.beginPath();
    g.moveTo(-10, -23);
    g.bezierCurveTo(-18, -23, tipX + 11, tipY - 5, tipX, tipY);
    g.bezierCurveTo(tipX + 7, tipY + 5, -23, -9 + bend * 3, -12, -8);
    g.closePath();
    g.fillStyle = color;
    g.strokeStyle = shade;
    g.fill();
    g.stroke();
  }

  dinosaur(id, level, x, feet, facing, frame, actor, casting, action) {
    const form = DINO_FORMS[id], dino = DINOSAURS[id], element = ELEMENTS[DINO_COMBAT[id].element];
    const legendary = level === 3;
    const n = form.length + (legendary ? 3 : 0);
    const moving = Math.abs(actor.vx) > .3 || actor.swimming || actor.flying;
    const gait = moving ? Math.round(Math.sin(frame * .5) * (legendary ? 4 : 3)) : 0;
    const posture = casting ? -Math.floor((24 - casting.time) / 7) :
      actor.mountStrike ? Math.min(4, actor.mountStrike) : Math.round(Math.sin(frame * .10));
    const active = action && action.tick >= action.windup && action.tick < action.windup + action.active;
    const bracing = action?.ground && action.tick <= action.windup;
    const roaring = action?.kind === 'roar';
    const breathing = action?.kind === 'breath';
    const { jaw, tail } = mountGesture(action);
    const screen = this.g;
    const g = this.sprite;
    this.g = g;
    g.clearRect(0, 0, this.sheet.width, this.sheet.height);
    g.save();
    g.translate(48, 55);
    const plate = (points, color) => this.poly(points, color);
    const soft = (points, color) => this.rounded(points, color, form.dark);
    if (form.body !== 'flyer') this.tail(n, tail, dino.color, form.dark, frame);
    if (form.body === 'flyer' || form.body === 'swimmer') {
      const flap = action?.kind === 'wingbeat' ? (active ? 9 : -7) : gait * (form.body === 'flyer' ? 2 : 1);
      plate([[-n,-12],[-n-7,-23+flap],[-n+4,-18],[-10,-22],[-8,-7]], form.dark);
      plate([[-18,-15],[-13,-27+flap],[3,-37+flap],[10,-26],[6,-15]], form.dark);
      plate([[-13,-20],[-11,-25+flap],[3,-34+flap],[6,-25],[-4,-19]], dino.color);
    } else {
      plate([[-15,-11],[-8,-11],[-10+gait,0],[-18+gait,0]], form.dark);
      const lift = bracing ? 5 : 0;
      plate([[7,-12],[14,-11],[17-gait,-1-lift],[8-gait,-1-lift]], form.dark);
    }
    const normalNeck = form.body === 'runner' ? -29 : form.body === 'swimmer' ? -22 : -18;
    const neck = normalNeck + (roaring ? active ? -7 : -3 : breathing && active ? 3 : 0) - jaw * .27;
    if (legendary) {
      soft([[-20,-14],[-20,-21],[-13,-25],[-2,-26],[9,-21],
        [12,neck-3],[22,neck-5],[30,neck+1],[28,neck+8],[16,neck+8],[13,-8],[5,-4],[-12,-5],[-19,-10]], form.dark);
      soft([[-20,-17],[-13,-22],[-3,-24],[9,-21],[15,neck-1],[24,neck-2],
        [28,neck+2],[20,neck+6],[12,neck+5],[8,-10],[-8,-8],[-16,-11]], dino.color);
      soft([[-16,-15],[-10,-21],[-2,-20],[4,-15],[-2,-9],[-11,-9]], form.pale);
      plate([[2,-16],[9,-18],[13,-14],[8,-8],[2,-10]], element.color);
    } else {
      soft([[-19,-14],[-20,-18],[-12,-19],[-4,-22],[9,-19],[13,neck],[20,neck-2],[25,neck+3],
        [23,neck+8],[14,neck+8],[10,-7],[-7,-6],[-17,-10]], dino.color);
      plate([[-14,-18],[-7,-20],[-2,-17],[-6,-12],[-12,-12]], form.dark);
    }
    const head = legendary ? 22 : 19;
    const points = form.crest === 'armor' ? 4 : legendary ? 5 : 3;
    for (let i = 0; i < points; i++) {
      const px = -16 + i * 5;
      const py = -19 + Math.abs(i - 1) * .8;
      const height = form.crest === 'armor' ? 4 : (legendary ? 12 : 6) + (i % 2) * 3;
      const skew = ['leaf', 'feather', 'flame'].includes(form.crest) ? -3 : 1;
      plate([[px - 4,py], [px + skew,py-height], [px + 4,py]], i % 2 ? element.color : form.pale);
    }
    if (['horn','storm','crystal'].includes(form.crest) || legendary) {
      plate([[head-1,neck],[head+2,neck-9+posture],[head+5,neck]], form.pale);
    }
    if (form.body !== 'flyer' && form.body !== 'swimmer') {
      plate([[3,-9],[9,-9],[10+gait,0],[4+gait,0]], dino.color);
      if (legendary) plate([[-13,-9],[-8,-9],[-11-gait,0],[-17-gait,0]], element.color);
    }
    g.fillStyle = form.dark;
    g.fillRect(head - 5, neck + 1, 4, 3);
    g.fillStyle = element.light;
    g.fillRect(head - 3, neck + 1, 1.5, 1.5);
    if (jaw > .65 || active && (breathing || roaring)) {
      const opening = action.target ? Math.max(2, jaw) : roaring ? 8 : breathing ? 5 : jaw;
      soft([[head-3,neck+5],[head+6,neck+5],[head+8,neck+7+opening],[head-3,neck+8+opening]], '#39283d');
      soft([[head-4,neck+8+opening],[head+8,neck+7+opening],[head+7,neck+11+opening],[head-4,neck+10+opening]], dino.color);
      if (action.kind === 'bite') {
        g.fillStyle = form.pale;
        g.fillRect(head + 3, neck + 6, 1.5, Math.min(2, opening));
      }
    } else if (actor.mountStrike || casting) {
      g.fillStyle = form.dark;
      g.fillRect(head, neck+6, 5, 2 + Math.abs(posture));
    }
    g.restore();
    this.g = screen;
    screen.save();
    screen.translate(this.display.snap(x), this.display.snap(feet));
    screen.scale(facing, 1);
    screen.drawImage(this.sheet, -48, -55);
    screen.restore();
  }

  weapon(id, level, actor, x, y, frame, action) {
    const g = this.g;
    const color = level === 3 ? ELEMENTS[WEAPON_COMBAT[id].element].light : level === 2 ? '#c4e7ed' : WEAPONS[id].color;
    const family = id === 'flint' ? 'axe' : id;
    g.save();
    g.translate(this.display.snap(x + actor.facing * 7), this.display.snap(y - 8));
    g.scale(actor.facing, 1);
    if (action?.kind === 'hammer') {
      const progress = action.tick / action.windup;
      const settling = Math.min(1, (action.tick - action.windup) / (action.active + action.recovery));
      g.rotate(progress < 1 ? -1.4 * progress : 1.6 - settling * 1.32);
    } else {
      g.rotate(actor.swing ? (5 - actor.swing) * .13 : .28);
    }
    if (family === 'bow' || family === 'sling') {
      this.poly([[0,-10],[5,-7],[7,0],[5,7],[0,10],[2,5],[4,0],[2,-5]], color);
      g.fillStyle = '#efe0ab';
      g.fillRect(0, -9, level > 1 ? 2 : 1, 18);
    } else if (family === 'ring' || family === 'boomerang') {
      this.poly([[-5,-6],[1,-4],[8,-1],[10,5],[5,7],[3,2],[-4,0]], color);
      if (level === 3) this.poly([[1,-8],[8,-5],[11,0],[7,-2]], '#fff5bf');
    } else {
      g.fillStyle = '#714751';
      g.fillRect(-1, -7, 3, 15);
      const wide = family === 'axe' || family === 'hammer' || family === 'club';
      this.poly(wide ? [[-6,-8],[5,-8],[6,-3],[1,0],[-5,-2]] :
        [[-2,-5],[0,-12],[3,-8],[3,-2],[-1,1]], color);
      if (level === 3) this.poly([[2,-11],[7,-9],[6,-5],[2,-6]], '#fff4b9');
    }
    if (level > 1) {
      if (family === 'bow' || family === 'sling') {
        this.poly([[4,-10],[7,-9],[8,-5],[6,-5]], '#e0f3d8');
        this.poly([[4,10],[7,9],[8,5],[6,5]], '#e0f3d8');
      } else if (family === 'ring' || family === 'boomerang') {
        this.poly([[-6,-7],[0,-7],[-1,-3],[-5,-2]], '#e0f3d8');
      } else {
        this.poly([[-5,-7],[-3,-10],[3,-10],[5,-7],[1,-6]], '#d2e5ea');
      }
      g.fillStyle = level === 3 ? '#ffcc73' : '#8ad6dd';
      g.fillRect(-3, 3, 7, level);
      if (level === 3 && frame % 18 < 10) g.fillRect(7, -10, 2, 2);
    }
    g.restore();
  }
}
