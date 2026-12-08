class PixelDisplay {
  constructor(canvas) {
    this.canvas = canvas;
    this.stage = canvas.parentElement;
    this.frame = this.stage.parentElement;
    this.context = canvas.getContext('2d', { alpha: false });
    this.scene = document.createElement('canvas');
    this.sceneContext = this.scene.getContext('2d', { alpha: false });
    this.coarse = matchMedia('(pointer: coarse)');
    this.dirty = true;
    const refresh = () => { this.dirty = true; };
    const observer = new ResizeObserver(refresh);
    observer.observe(this.frame);
    observer.observe(this.frame.parentElement);
    this.coarse.addEventListener('change', refresh);
    addEventListener('resize', refresh);
    document.addEventListener('fullscreenchange', refresh);
  }

  prepare() {
    const dpr = window.devicePixelRatio || 1;
    if (!this.dirty && this.dpr === dpr) return;
    this.dirty = false;
    this.dpr = dpr;
    const style = getComputedStyle(this.frame);
    const inset = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) +
      parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    const available = Math.floor((this.frame.getBoundingClientRect().width - inset) * dpr + .001);
    if (available < 16) return;

    const fit = Math.min(12, Math.floor(available / VIEW_WIDTH));
    // Large targets use a two-times scene and an exact physical-pixel copy ratio.
    const multiple = fit >= 4 ? fit - fit % 2 : fit;
    const width = multiple ? VIEW_WIDTH * multiple : Math.floor(available / 16) * 16;
    const height = width / 16 * 9;
    const sizeChanged = this.canvas.width !== width || this.canvas.height !== height;
    if (sizeChanged) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.context.imageSmoothingEnabled = false;

    const cssWidth = width / dpr + 'px';
    if (this.stage.style.width !== cssWidth) this.stage.style.width = cssWidth;
    const rect = this.stage.getBoundingClientRect();
    const left = rect.left - (this.left ?? 0);
    const top = rect.top - (this.top ?? 0);
    const aligned = value => (Math.round(value * dpr) / dpr - value);
    this.left = Math.round(aligned(left) * 64) / 64;
    this.top = Math.round(aligned(top) * 64) / 64;
    this.stage.style.left = this.left + 'px';
    this.stage.style.top = this.top + 'px';

    const scale = !multiple ? 1 : multiple % 3 === 0 ? 3 : Math.min(2, multiple);
    if (this.scale !== scale) {
      this.scale = scale;
      this.scene.width = VIEW_WIDTH * scale;
      this.scene.height = VIEW_HEIGHT * scale;
      this.sceneContext.setTransform(scale, 0, 0, scale, 0, 0);
      this.sceneContext.imageSmoothingEnabled = false;
    }
  }

  quality(preference) {
    if (preference !== 'auto') return preference;
    if (this.coarse.matches || window.innerWidth < 701 ||
        (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2) return 'low';
    return this.canvas.width >= 1920 && (navigator.hardwareConcurrency || 4) >= 8 &&
      (navigator.deviceMemory || 4) >= 4 ? 'ultra' : 'high';
  }

  snap(value) { return Math.round(value * this.scale) / this.scale; }

  present() {
    this.context.drawImage(this.scene, 0, 0, this.canvas.width, this.canvas.height);
  }
}
