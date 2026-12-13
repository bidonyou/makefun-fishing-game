// input.js — mouse and keyboard, translated into game coordinates.
// One job: track pointer position, clicks and held keys; the game decides what they mean.

export function createInput(canvas) {
  const input = {
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    spaceDown: false,
    clicked: null, // {x, y} consumed by the game once per click
    hover: { x: 640, y: 360 },
  };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    return { x: (e.clientX - r.left) * scaleX, y: (e.clientY - r.top) * scaleY };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.mouseX = p.x; input.mouseY = p.y;
    input.hover = p;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    input.mouseX = p.x; input.mouseY = p.y;
    input.mouseDown = true;
    input.clicked = p;
  });
  window.addEventListener('pointerup', () => { input.mouseDown = false; });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { input.spaceDown = true; e.preventDefault(); }
    if (e.code === 'KeyM') input.mutePressed = true;
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') input.spaceDown = false;
  });
  input.consumeClick = () => {
    const c = input.clicked;
    input.clicked = null;
    return c;
  };
  input.reeling = () => input.mouseDown || input.spaceDown;
  input.consumeMute = () => {
    const m = input.mutePressed;
    input.mutePressed = false;
    return m;
  };
  return input;
}

export function hitButton(p, b) {
  return p && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}
