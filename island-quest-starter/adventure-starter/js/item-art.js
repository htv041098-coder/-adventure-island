const ITEM_PIXELS = {
  bottle: ['....dd.....','....hh.....','...dwwd....','..dwbwwd...','..dwbbwd...','..dwchwd...','..dwccwd...','..dwccwd...','..dwwwwd...','...dddd....'],
  key: ['..dddd.....','.dgglgd....','dgddggd....','dgddggd....','.dggggdd...','..ddddgld..','.....dgldd.','......dgggd','.......dgdd','........dd.'],
  lock: ['...dddd....','..dhggld...','..dg..gd...','..dg..gd...','.ddddddddd.','.dlllllggd.','.dgggdgggd.','.dggddgggd.','.dgggggggd.','..ddddddd..'],
  pack: ['....ddd....','...dood....','..ddddddd..','.dogooogod.','.dogooogod.','.dogggggod.','.doodddood.','.dogoooood.','.dogoooood.','..ddddddd..'],
  medkit: ['....ddd....','...dhhhd...','.ddddddddd.','drrrrrrrrrd','drrrhhrrrrd','drrhhhhrrrd','drrrhhrrrrd','drrrrrrrrrd','.ddddddddd.'],
  radio: ['.......dd..','.......gd..','.......gd..','..ddddddd..','.dhhhhcccd.','.dggggcccd.','.dldggddgd.','.dgggggggd.','.dgdgdgdgd.','..ddddddd..'],
  tracks: ['....d.d....','...dodod...','....odo....','....odo....','...doood...','...ddddd...','.d.........','dodd.......','.ddo.......','..dd.......'],
  panel: ['.ddddddddd.','dgggggggggd','dgdhdhdhdgd','dgggggggggd','dggglgggggd','dglllllgggd','dggglgggggd','dgggggggggd','.ddddddddd.'],
  file: ['..dddd.....','.dlllddddd.','.dlllllllld','.dlddddlld.','.dllllllld.','.dlddddlld.','.dllllllld.','.dllllllld.','..ddddddd..'],
  fuse: ['........dd.','.......dld.','......dlhd.','.....dwwd..','....dwwd...','...dwwd....','..dhld.....','.dldd......','.dd........'],
  raft: ['...ddddd...','..drrrrrd..','.drrrrrrrd.','drrhhhhhrrd','drooooooord','drrhhhhrrrd','.drrrrrrrd.','..ddddddd..'],
  coil: ['..ddddddd..','.dororrrod.','.dororddod.','.dororrrrd.','.doddorr.d.','.doroorrod.','..ddddddd..','.......od..','......dd...'],
  core: ['....ddd....','...dchcd...','..dcwwccd..','.dcwhhwccd.','.dcwhhwccd.','.dcwwwwccd.','..dcccccd..','...dgggd...','..ddddddd..'],
  code: ['.ddddddddd.','dgggggggggd','dgccccccggd','dgcchcccggd','dgccccccggd','dgddgdgdggd','dgddgdgdggd','dgggggggggd','.ddddddddd.'],
  beacon: ['.....l.....','..l..l..l..','...ddddd...','..dlhhhld..','..dlgggld..','..dlgggld..','..ddddddd..','...dgggd...','..ddddddd..']
};

const ITEM_COLORS = {
  d: '#27354a', h: '#fff3cf', l: '#ffdb70', g: '#d39b3e',
  w: '#a9e6fa', b: '#5facdf', c: '#3992c9', o: '#aa6845', r: '#df6c5b'
};

class ItemArt {
  constructor(context, display) {
    this.g = context;
    this.display = display;
    this.icons = new Map();
  }

  draw(id, x, feet, size = 1) {
    const pixels = ITEM_PIXELS[id];
    if (!pixels) return false;
    let icon = this.icons.get(id);
    if (!icon) {
      icon = document.createElement('canvas');
      icon.width = Math.max(...pixels.map(row => row.length));
      icon.height = pixels.length;
      const paint = icon.getContext('2d');
      pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (pixel === '.') return;
        paint.fillStyle = ITEM_COLORS[pixel];
        paint.fillRect(x, y, 1, 1);
      }));
      this.icons.set(id, icon);
    }
    const width = icon.width * size, height = icon.height * size;
    this.g.drawImage(icon, this.display.snap(x - width / 2), this.display.snap(feet - height), width, height);
    return true;
  }
}
