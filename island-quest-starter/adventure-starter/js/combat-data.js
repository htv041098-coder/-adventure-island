const ELEMENTS = {
  fire: { color: '#ff9958', light: '#ffe282', effect: 'burn' },
  shadow: { color: '#b284e7', light: '#f8c7ff', effect: 'slow' },
  earth: { color: '#dcab6c', light: '#ffdda0', effect: 'push' },
  wind: { color: '#e3d891', light: '#fff8c2', effect: 'pull' },
  water: { color: '#65dbdb', light: '#d4fff0', effect: 'push' },
  iron: { color: '#93bbac', light: '#e2f2b1', effect: 'push' },
  storm: { color: '#bba1ff', light: '#fff3a6', effect: 'stun' },
  chill: { color: '#7edbfb', light: '#e4ffff', effect: 'slow' },
  ice: { color: '#7edbfb', light: '#e4ffff', effect: 'ice' },
  vine: { color: '#92d879', light: '#e7ffc0', effect: 'slow' },
  thorn: { color: '#edae75', light: '#fff0a0', effect: 'push' }
};

const DINO_COMBAT = {
  red: { element: 'fire', evolved: ['bite', 'sweep', 'cone'], legendary: ['bite', 'sweep', 'roar', 'cone', 'orb'],
    skill: 'cone', ultimate: ['Mưa Thiên Thạch', 'Meteor Fire'], field: 'meteor', voice: [45, 52, 65, 48] },
  raptor: { element: 'shadow', evolved: ['claw', 'lunge', 'air'], legendary: ['claw', 'lunge', 'air', 'echo', 'claw'],
    skill: 'lunge', ultimate: ['Bão Bóng Đêm', 'Shadow Storm'], field: 'rush', voice: [62, 70, 58, 79] },
  horn: { element: 'earth', evolved: ['bite', 'stomp', 'lunge'], legendary: ['bite', 'lunge', 'stomp', 'spikes'],
    skill: 'stomp', ultimate: ['Địa Chấn', 'Earthquake'], field: 'quake', voice: [39, 43, 48, 40] },
  wing: { element: 'wind', evolved: ['wingbeat', 'fan', 'air'], legendary: ['wingbeat', 'fan', 'air', 'vortex', 'rain'],
    skill: 'vortex', ultimate: ['Cuồng Phong', 'Hurricane'], field: 'hurricane', voice: [72, 79, 86, 93] },
  aqua: { element: 'water', evolved: ['shot', 'orb', 'wave'], legendary: ['shot', 'bite', 'orb', 'vortex', 'beam'],
    skill: 'wave', ultimate: ['Sóng Thần', 'Tsunami'], field: 'tide', voice: [58, 67, 74, 62] },
  shell: { element: 'iron', evolved: ['sweep', 'stomp'], legendary: ['sweep', 'guard', 'lunge', 'stomp'],
    skill: 'guard', ultimate: ['Pháo Đài Sắt', 'Iron Fortress'], field: 'fortress', voice: [43, 55, 67, 76] },
  thunder: { element: 'storm', evolved: ['shot', 'chain', 'orb'], legendary: ['shot', 'chain', 'lunge', 'spikes', 'orb'],
    skill: 'chain', ultimate: ['Phán Quyết Sấm Sét', 'Thunder Judgment'], field: 'lightning', voice: [77, 89, 67, 96] },
  blue: { element: 'ice', evolved: ['shot', 'cone', 'spikes'], legendary: ['shot', 'cone', 'spikes', 'vortex', 'rain'],
    skill: 'cone', ultimate: ['Độ Không Tuyệt Đối', 'Absolute Zero'], field: 'blizzard', voice: [88, 83, 78, 73] },
  green: { element: 'vine', evolved: ['sweep', 'wave', 'spikes'], legendary: ['sweep', 'lunge', 'spikes', 'vortex'],
    skill: 'spikes', ultimate: ['Rừng Thức Giấc', 'Awakened Grove'], field: 'grove', voice: [55, 60, 64, 72] },
  stego: { element: 'thorn', evolved: ['sweep', 'stomp'], legendary: ['sweep', 'guard', 'stomp', 'spikes'],
    skill: 'stomp', ultimate: ['Bão Gai', 'Thorn Tempest'], field: 'thorns', voice: [50, 54, 61, 73] }
};

const COMBAT_MOTION = {
  bite: { windup: 6, active: 9, recovery: 6 },
  bash: { windup: 7, active: 1, recovery: 8 },
  sweep: { windup: 5, active: 5, recovery: 5 },
  stomp: { windup: 11, active: 9, recovery: 8, ground: true },
  quake: { windup: 14, active: 14, recovery: 9, ground: true },
  hammer: { windup: 10, active: 8, recovery: 8, ground: true },
  breath: { windup: 9, active: 28, recovery: 9 },
  roar: { windup: 13, active: 8, recovery: 8 },
  wingbeat: { windup: 6, active: 5, recovery: 5 }
};

const WEAPON_COMBAT = {
  club: { element: 'earth', evolved: 'shock', legendary: 'blast' },
  axe: { element: 'storm', evolved: 'twinAxe', legendary: 'whirl' },
  flint: { element: 'fire', evolved: 'twinAxe', legendary: 'whirl' },
  spear: { element: 'ice', evolved: 'pierce', legendary: 'beam' },
  bow: { element: 'wind', evolved: 'fan', legendary: 'rain' },
  hammer: { element: 'storm', evolved: 'shock', legendary: 'blast' },
  boomerang: { element: 'wind', evolved: 'crossReturn', legendary: 'seeker' },
  sling: { element: 'earth', evolved: 'skip', legendary: 'burstStone' },
  saber: { element: 'water', evolved: 'twinCut', legendary: 'crossCut' },
  ring: { element: 'shadow', evolved: 'splitRing', legendary: 'seekRing' },
  flare: { element: 'fire', evolved: 'forkFlame', legendary: 'blastFlame' }
};
