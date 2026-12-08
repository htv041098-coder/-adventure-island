class AudioManager {
  volume = 0.45;
  clock = 0;
  note = 0;
  theme = '';

  unlock() {
    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch { return; }
  }

  tone(note, length, gain, when, wave = 'square') {
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(gain * this.volume, when);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + length);
    oscillator.connect(envelope).connect(this.context.destination);
    oscillator.start(when);
    oscillator.stop(when + length);
  }

  effect(kind) {
    if (!this.context || this.context.state !== 'running' || !this.volume) return;
    const sequence = { jump: [59, 71, 78], attack: [57, 45], pickup: [72, 76, 83],
      hurt: [47, 42, 37], portal: [64, 67, 74, 79], win: [60, 67, 72, 76, 84],
      purchase: [67, 72, 79, 84], green: [55, 62, 55], blue: [77, 84, 91],
      aqua: [60, 67, 76, 72], wing: [67, 74, 81], red: [55, 48, 36],
      horn: [47, 52, 59], shell: [69, 77, 86], upgrade: [65, 72, 77, 84, 89],
      raptor: [49, 62, 55], stego: [52, 57, 66], thunder: [61, 83, 67],
      mountBite: [54, 43], mountShot: [70, 62], inhale: [49, 55], chomp: [71, 47, 34], gulp: [50, 41, 35],
      swingHit: [52, 43], fireBreath: [58, 54, 49, 45, 38], roar: [32, 40, 47, 39, 28],
      stomp: [36, 28], rumble: [34, 29, 27, 29], wingbeat: [58, 70, 63] }[kind];
    const heavy = kind === 'stomp' || kind === 'rumble' || kind === 'roar';
    sequence.forEach((note, i) => this.tone(note, heavy ? .19 : .10, heavy ? .135 : .09,
      this.context.currentTime + i * (heavy ? .07 : .05), heavy ? 'triangle' : 'square'));
  }

  ultimate(notes) {
    if (!this.context || this.context.state !== 'running' || !this.volume) return;
    const now = this.context.currentTime;
    notes.forEach((note, i) => this.tone(note, .21, .11, now + i * .085, i % 2 ? 'triangle' : 'square'));
  }

  update(theme) {
    if (!this.context || this.context.state !== 'running' || !this.volume) return;
    if (theme !== this.theme) {
      this.theme = theme;
      this.note = 0;
      this.clock = 0;
    }
    if (++this.clock % 12) return;
    const melody = theme === 'boss' ? [48, 55, 51, 55, 53, 58, 52, 56] :
      theme === 'reef' ? [64, 67, 71, 74, 72, 69, 67, 62, 65, 69, 72, 76, 74, 72, 69, 67] :
      [60, 67, 72, 76, 74, 67, 69, 65, 62, 69, 74, 77, 76, 72, 69, 67];
    const index = this.note++;
    this.tone(melody[index % melody.length], 0.16, 0.029, this.context.currentTime);
    if (index % 4 === 0) {
      this.tone(melody[index % melody.length] - 24, 0.31, 0.068, this.context.currentTime, 'triangle');
    }
  }
}
