// Keyboard, mouse-drag steering and touch-button input in one place.
export class Input {
  constructor(canvas, onPress) {
    this.keys = new Set(); this.onPress = onPress; this.drag = null;
    addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) onPress(e.code);
      this.keys.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => { this.drag = this.pos(canvas, e); onPress('Pointer', this.drag); });
    canvas.addEventListener('pointermove', (e) => { if (this.drag) this.drag = this.pos(canvas, e); });
    addEventListener('pointerup', () => { this.drag = null; });
    document.querySelectorAll('#touchbar button').forEach((b) => {
      const code = b.dataset.key;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); onPress(code); this.keys.add(code); });
      b.addEventListener('pointerup', () => this.keys.delete(code));
      b.addEventListener('pointerleave', () => this.keys.delete(code));
    });
  }
  pos(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 480 / r.height };
  }
  down(...codes) { return codes.some((c) => this.keys.has(c)); }
  axes() {
    let roll = (this.down('ArrowRight','KeyD') ? 1 : 0) - (this.down('ArrowLeft','KeyA') ? 1 : 0);
    let pitch = (this.down('ArrowUp') ? 1 : 0) - (this.down('ArrowDown') ? 1 : 0);
    if (this.drag) {
      roll += Math.max(-1, Math.min(1, (this.drag.x - 640) / 420));
      pitch += Math.max(-1, Math.min(1, (210 - this.drag.y) / 260));
    }
    return { roll: Math.max(-1, Math.min(1, roll)), pitch: Math.max(-1, Math.min(1, pitch)) };
  }
}
