const AREAS = {
  village: {
    name: ['Làng Bình Minh', 'Dawn Village'], width: 42, map: [11, 28],
    market: [9, 13],
    palette: ['#24445c','#497777','#bfd592','#47755c','#354f45','#293d38','#a7c357'],
    platforms: [[9, 10, 5], [24, 9, 5]], climbs: [[11, 10, 3], [26, 9, 4]],
    enemies: [['beetle', 34]],
    items: [['fruit', 8], ['fruit', 12, 9], ['fruit', 26, 8], ['basket', 18], ['heart', 36]],
    exits: [[39, 'jungle', 3], [2, 'castle', 3, 'seal']]
  },
  jungle: {
    name: ['Rừng Tán Biếc', 'Verdant Canopy'], width: 57, map: [31, 28],
    market: [7, 13],
    palette: ['#17444a','#21665d','#b2d294','#31654c','#485540','#303c30','#8cc764'],
    platforms: [[8, 10, 6], [18, 8, 6], [33, 10, 5], [44, 9, 6]],
    climbs: [[10, 10, 3], [21, 8, 5], [35, 10, 3], [46, 9, 4]],
    gaps: [[26, 3]], enemies: [['beetle', 15], ['hopper', 24], ['bat', 38], ['hopper', 48], ['scarab', 41], ['ripper', 45]],
    items: [['green', 13, 9], ['axe', 20, 7], ['fruit', 23, 7], ['fruit', 37, 9], ['fruit', 49, 8], ['horn', 34, 9], ['basket', 11, 9], ['basket', 31], ['heart', 51], ['raptor', 45, 8]],
    exits: [[2, 'village', 38], [54, 'cave', 3, 'axe']]
  },
  cave: {
    name: ['Hang Hổ Phách', 'Amber Grotto'], width: 57, map: [51, 28],
    market: [7, 13],
    palette: ['#232039','#37304e','#d68d7a','#494065','#59465c','#352b48','#bd8fa0'],
    platforms: [[8, 10, 4], [17, 8, 7], [29, 10, 5]],
    rocks: [[29, 9]],
    climbs: [[19, 8, 5]], gaps: [[25, 3]],
    enemies: [['bat', 12], ['beetle', 16], ['bat', 31], ['scarab', 39], ['spitter', 37]],
    items: [['blue', 22, 7], ['spear', 33, 9], ['fruit', 17, 7], ['fruit', 29, 9], ['fruit', 37], ['basket', 20, 7], ['heart', 42]],
    boss: ['guardian', 46],
    exits: [[2, 'jungle', 53], [54, 'beach', 3, 'guardian']]
  },
  beach: {
    name: ['Vịnh Vỏ Ốc', 'Shellbreak Coast'], width: 54, map: [72, 28],
    market: [7, 13],
    palette: ['#29798a','#5cabaa','#fae8a8','#398c97','#a77255','#715048','#edc17a'],
    platforms: [[9, 10, 5], [24, 9, 5], [40, 10, 6]],
    climbs: [[11, 10, 3], [26, 9, 4]],
    water: [[31, 10, 8, 3]], enemies: [['beetle', 17], ['fish', 34], ['hopper', 44], ['scarab', 22], ['ray', 36]],
    items: [['aqua', 13, 9], ['fruit', 25, 8], ['fruit', 43, 9], ['shell', 27, 8], ['basket', 20], ['heart', 46]],
    exits: [[2, 'cave', 53], [36, 'reef', 3, 'aqua'], [51, 'snow', 3, 'blue']]
  },
  reef: {
    name: ['Rạn San Hô Lặng', 'Stillwater Reef'], width: 54, map: [72, 64],
    market: [7, 13],
    palette: ['#106c7a','#257d85','#7fd7c3','#247282','#526886','#324964','#86c7b6'],
    water: [[0, 5, 54, 8]],
    platforms: [[10, 10, 7], [21, 7, 6], [30, 11, 5], [38, 8, 7]],
    enemies: [['fish', 17], ['fish', 27], ['fish', 40], ['fish', 48], ['ray', 13], ['ray', 34], ['croc', 31], ['croc', 46]],
    items: [['fruit', 12, 9], ['fruit', 25, 6], ['pearl', 42, 6], ['fruit', 47, 9], ['basket', 23, 6], ['heart', 35, 10]],
    exits: [[2, 'beach', 35]]
  },
  snow: {
    name: ['Đỉnh Sương Trắng', 'Whitewind Peak'], width: 57, map: [91, 28],
    market: [7, 13],
    palette: ['#4a6487','#899fb7','#eff8f6','#809bb7','#597897','#425e7d','#e1f6f6'],
    platforms: [[7, 10, 6], [17, 9, 6], [30, 9, 5], [43, 10, 6]],
    climbs: [[19, 9, 4], [32, 9, 4]], gaps: [[25, 3], [37, 3]],
    enemies: [['hopper', 14], ['bat', 35], ['beetle', 46], ['scarab', 29], ['bat', 49], ['ripper', 43]],
    items: [['wing', 22, 8], ['sling', 33, 8], ['fruit', 11, 9], ['fruit', 47, 9], ['basket', 31, 8], ['heart', 42], ['stego', 45, 9], ['thunder', 48, 9]],
    exits: [[2, 'beach', 50], [54, 'volcano', 3, 'pearl']]
  },
  volcano: {
    name: ['Miệng Núi Tro', 'Cinder Caldera'], width: 61, map: [91, 64],
    market: [7, 13],
    palette: ['#361e3d','#784052','#f8aa6e','#9f4e51','#624154','#432c41','#e87c59'],
    lava: [[15, 7], [33, 8]], platforms: [[8, 10, 5], [26, 9, 5], [33, 7, 8]],
    climbs: [[11, 10, 3], [29, 9, 4]], enemies: [['bat', 24], ['hopper', 29], ['bat', 43], ['scarab', 25]],
    items: [['red', 12, 9], ['fruit', 29, 8], ['fruit', 44], ['basket', 30, 8], ['heart', 47]],
    boss: ['forge', 50],
    exits: [[2, 'snow', 53], [59, 'village', 4, 'seal']]
  },
  castle: {
    name: ['Thành Nhật Thực', 'Eclipse Keep'], width: 57, map: [11, 64],
    market: [7, 13],
    palette: ['#272441','#4b3f6c','#dfb2c8','#514a79','#655376','#39304d','#bda5d4'],
    platforms: [[8, 10, 6], [16, 8, 6], [24, 10, 5]],
    climbs: [[18, 8, 5]], gaps: [[30, 10]],
    enemies: [['beetle', 12], ['bat', 21], ['hopper', 25], ['scarab', 16], ['bat', 45], ['spitter', 23]],
    items: [['fruit', 18, 7], ['fruit', 28, 9], ['fruit', 42], ['basket', 21, 7], ['heart', 43]],
    boss: ['regent', 49],
    exits: [[2, 'village', 4]]
  }
};

const gateNames = {
  seal: ['Ấn Tro từ boss núi lửa', 'Ash Seal from the volcano boss'],
  axe: ['rìu đá trên tán rừng', 'stone axe in the canopy'],
  guardian: ['đánh bại Hộ Vệ Hổ Phách', 'defeat the Amber Sentinel'],
  aqua: ['đang cưỡi bạn đồng hành bơi', 'mount the swimmer'],
  blue: ['đang cưỡi bạn đồng hành băng', 'mount the ice runner'],
  pearl: ['Ngọc Triều từ rạn san hô', 'Tide Pearl from the reef']
};
