// Keyboard + mouse state for Rooftop Rumble.
// Tracks which keys are held and which were just pressed this frame,
// so the game can tell "held to block" from "tapped to punch".
// Mouse clicks are reported in canvas coordinates for the buttons.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, hoverX: 0, hoverY: 0 };
    this._keydown = (e) => {
      if (GAME_KEYS.has(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    };
    this._keyup = (e) => {
      this.held.delete(e.code);
    };
    this._mousedown = (e) => {
      const p = this.toCanvas(e.clientX, e.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.clicked = true;
    };
    this._mousemove = (e) => {
      const p = this.toCanvas(e.clientX, e.clientY);
      this.mouse.hoverX = p.x;
      this.mouse.hoverY = p.y;
    };
    this._blur = () => {
      this.held.clear();
      this.pressed.clear();
    };
  }

  attach() {
    window.addEventListener('keydown', this._keydown);
    window.addEventListener('keyup', this._keyup);
    window.addEventListener('blur', this._blur);
    this.canvas.addEventListener('mousedown', this._mousedown);
    this.canvas.addEventListener('mousemove', this._mousemove);
  }

  detach() {
    window.removeEventListener('keydown', this._keydown);
    window.removeEventListener('keyup', this._keyup);
    window.removeEventListener('blur', this._blur);
    this.canvas.removeEventListener('mousedown', this._mousedown);
    this.canvas.removeEventListener('mousemove', this._mousemove);
  }

  toCanvas(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * this.canvas.width,
      y: ((clientY - r.top) / r.height) * this.canvas.height,
    };
  }

  isDown(code) {
    return this.held.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  // Call once per frame, after the game has read the input.
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}

// Every key the game listens to: arrows and space are stopped from
// scrolling the page while the fight is on.
const GAME_KEYS = new Set([
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL',
  'Enter', 'KeyR', 'Space',
]);
