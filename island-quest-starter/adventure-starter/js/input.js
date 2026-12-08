const bindings = {
  left: ['ArrowLeft'], right: ['ArrowRight'],
  up: ['ArrowUp'], down: ['ArrowDown'], jump: ['Space'],
  attack: ['KeyA'], skill: ['KeyS'], ultimate: ['KeyF'], interact: ['KeyD'], weapon: ['KeyQ'],
  map: ['KeyM'], inventory: ['KeyI'], pause: ['Escape']
};

class InputManager {
  keys = new Map();
  edges = new Set();

  constructor() {
    const actions = new Map(Object.entries(bindings).flatMap(([action, codes]) =>
      codes.map(code => [code, action])));
    addEventListener('keydown', event => {
      const action = actions.get(event.code);
      if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
      if (action !== 'pause' && event.target.closest?.('button, input, select') &&
          !event.target.closest('[data-action]')) return;
      event.preventDefault();
      if (!event.repeat) this.press(event.code, action);
    });
    addEventListener('keyup', event => this.keys.delete(event.code));
    addEventListener('blur', () => this.clear());
    document.querySelectorAll('[data-action]').forEach(button => {
      const release = event => this.keys.delete(event.pointerId);
      button.addEventListener('pointerdown', event => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.press(event.pointerId, button.dataset.action);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type =>
        button.addEventListener(type, release));
      button.addEventListener('click', event => {
        if (event.detail === 0 && !event.pointerType) {
          this.press(button, button.dataset.action);
          this.keys.delete(button);
        }
      });
    });
  }

  press(source, action) {
    if (!this.held(action)) this.edges.add(action);
    this.keys.set(source, action);
  }

  held(action) { return [...this.keys.values()].includes(action); }
  take(action) { return this.edges.delete(action); }

  clear() {
    this.keys.clear();
    this.edges.clear();
  }
}
