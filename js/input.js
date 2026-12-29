import { KEYS } from './constants.js';

export class InputManager {
  constructor() {
    this.keys = {};
    this._onDown = this._onDown.bind(this);
    this._onUp = this._onUp.bind(this);
    this._releaseAll = this._releaseAll.bind(this);
    window.addEventListener('keydown', this._onDown);
    window.addEventListener('keyup', this._onUp);
    window.addEventListener('blur', this._releaseAll);
    this._createTouchControls();
  }

  _onDown(e) {
    if (Object.values(KEYS).includes(e.code)) {
      e.preventDefault();
      this.keys[e.code] = true;
    }
  }

  _onUp(e) {
    if (Object.values(KEYS).includes(e.code)) {
      e.preventDefault();
      this.keys[e.code] = false;
    }
  }

  _releaseAll() {
    this.keys = {};
  }

  _createTouchControls() {
    // 只在触屏设备上显示
    if (!('ontouchstart' in window) && !navigator.maxTouchPoints) return;

    const old = document.getElementById('touch-controls');
    if (old) old.remove();

    const size = 'clamp(56px, 17vmin, 96px)';
    const root = document.createElement('div');
    root.id = 'touch-controls';
    root.style.cssText = 'position:fixed;left:0;right:0;bottom:0;display:flex;' +
      'justify-content:space-between;padding:0 12px calc(16px + env(safe-area-inset-bottom)) 12px;' +
      'z-index:1000;pointer-events:none;';

    const makeButton = (label, code, color) => {
      const b = document.createElement('div');
      b.textContent = label;
      b.style.cssText = `width:${size};height:${size};border-radius:50%;display:flex;` +
        `align-items:center;justify-content:center;font:bold 22px sans-serif;color:#fff;` +
        `background:${color};border:2px solid rgba(255,255,255,0.6);pointer-events:auto;` +
        'touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;';

      const press = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        this.keys[code] = true;
        b.style.transform = 'scale(0.9)';
      };
      const release = () => {
        this.keys[code] = false;
        b.style.transform = '';
      };
      b.addEventListener('pointerdown', press);
      b.addEventListener('pointerup', release);
      b.addEventListener('pointercancel', release);
      b.addEventListener('lostpointercapture', release);
      b.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      return b;
    };

    const makePad = (p, color) => {
      const pad = document.createElement('div');
      pad.style.cssText = `display:grid;grid-template-columns:${size} ${size};gap:10px;`;
      pad.append(
        makeButton('跳', KEYS[p + '_JUMP'], color),
        makeButton('踢', KEYS[p + '_KICK'], color),
        makeButton('◀', KEYS[p + '_LEFT'], color),
        makeButton('▶', KEYS[p + '_RIGHT'], color),
      );
      return pad;
    };

    root.append(
      makePad('P1', 'rgba(220,50,50,0.6)'),
      makePad('P2', 'rgba(40,110,220,0.6)'),
    );
    document.body.appendChild(root);
    this._touchRoot = root;
  }

  isDown(code) {
    return !!this.keys[code];
  }

  destroy() {
    window.removeEventListener('keydown', this._onDown);
    window.removeEventListener('keyup', this._onUp);
    window.removeEventListener('blur', this._releaseAll);
    if (this._touchRoot) this._touchRoot.remove();
    this._releaseAll();
  }
}
