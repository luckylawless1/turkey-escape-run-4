// Keyboard + mouse + touch. One small state object the loop reads each frame:
// pressed edges (jump, dash, hide, gobble, pause, restart, start, mute) and
// held keys (sprint right, ease left, hide down, glide up).
export function createInput() {
  return {
    jumpQueued: false,
    dashQueued: false,
    hideQueued: false,
    gobbleQueued: false,
    startQueued: false,
    restartQueued: false,
    pauseQueued: false,
    muteQueued: false,
    up: false,
    down: false,
    left: false,
    right: false,
    mouseX: 0,
    mouseY: 0,
    clickQueued: false,
    consumeJump() {
      const v = this.jumpQueued;
      this.jumpQueued = false;
      return v;
    },
    consumeDash() {
      const v = this.dashQueued;
      this.dashQueued = false;
      return v;
    },
    consumeHide() {
      const v = this.hideQueued;
      this.hideQueued = false;
      return v;
    },
    consumeGobble() {
      const v = this.gobbleQueued;
      this.gobbleQueued = false;
      return v;
    },
    consumeClick() {
      const v = this.clickQueued;
      this.clickQueued = false;
      return v;
    },
  };
}

const KEYMAP = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyX: 'dash',
  ArrowDown: 'hide',
  KeyS: 'hide',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyG: 'gobble',
  KeyC: 'gobble',
  Enter: 'start',
  KeyR: 'restart',
  KeyP: 'pause',
  Escape: 'pause',
  KeyM: 'mute',
};

export function bindInput(input, canvas) {
  const down = (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    const action = KEYMAP[e.code];
    if (!action || e.repeat) return;
    if (action === 'jump') input.jumpQueued = true;
    else if (action === 'dash') input.dashQueued = true;
    else if (action === 'gobble') input.gobbleQueued = true;
    else if (action === 'hide') {
      input.hideQueued = true;
      input.down = true;
    } else if (action === 'start') input.startQueued = true;
    else if (action === 'restart') input.restartQueued = true;
    else if (action === 'pause') input.pauseQueued = true;
    else if (action === 'mute') input.muteQueued = true;
    else if (action === 'left') input.left = true;
    else if (action === 'right') input.right = true;
    if (action === 'jump') input.up = true;
  };
  const up = (e) => {
    const action = KEYMAP[e.code];
    if (action === 'left') input.left = false;
    else if (action === 'right') input.right = false;
    else if (action === 'hide') input.down = false;
    else if (action === 'jump') input.up = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((e.clientY - rect.top) / rect.height) * 720;
    input.clickQueued = true;
    input.jumpQueued = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((e.clientY - rect.top) / rect.height) * 720;
  });
}
