// input.js — pointer and keyboard wiring. Converts clicks on either canvas
// into picture coordinates (560x420) and reports them to main.js callbacks.
import { W, H } from './scenes.js';

function picturePoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * W,
    y: ((event.clientY - box.top) / box.height) * H,
  };
}

export function bindPanels(leftCanvas, rightCanvas, onMark) {
  for (const [canvas, mutated] of [[leftCanvas, false], [rightCanvas, true]]) {
    canvas.addEventListener('pointerdown', (event) => {
      const point = picturePoint(canvas, event);
      onMark(point.x, point.y, mutated);
    });
  }
}

// Keyboard: H hint, P pause, R restart, Enter/Space confirm, arrows move the
// crosshair, Tab swaps which picture the crosshair is on.
export function bindKeys(handlers) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') handlers.hint();
    else if (key === 'p' || key === 'escape') handlers.pause();
    else if (key === 'r') handlers.restart();
    else if (key === 'enter' || key === ' ') { event.preventDefault(); handlers.confirm(); }
    else if (key === 'tab') { event.preventDefault(); handlers.swapAim(); }
    else if (key.startsWith('arrow')) {
      event.preventDefault();
      const step = event.shiftKey ? 26 : 11;
      const dx = key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0;
      const dy = key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0;
      handlers.moveAim(dx, dy);
    }
  });
}
