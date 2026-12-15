// Mouse and keyboard wiring. Translates raw events into game-space
// coordinates (the canvas is CSS-scaled to fit the window) and hands
// them to the callbacks main.js provides.

import { VIEW_W, VIEW_H } from './config.js';

export function fitCanvasToWindow(canvas) {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

export function attachInput(canvas, handlers) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toGame(event);
    handlers.onMove(x, y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = toGame(event);
    handlers.onDown(x, y, event.button);
  });
  canvas.addEventListener('pointerup', (event) => {
    const { x, y } = toGame(event);
    handlers.onUp(x, y, event.button);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') event.preventDefault();
    if (!event.repeat) handlers.onKeyDown(event.code);
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') event.preventDefault();
    handlers.onKeyUp(event.code);
  });
  window.addEventListener('resize', () => fitCanvasToWindow(canvas));
  fitCanvasToWindow(canvas);
}
