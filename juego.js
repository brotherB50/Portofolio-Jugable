window.createGame = function createGame(canvas, options) {
  const { size, rect, glow, monitor, studio, mission, label, accent } = window.pixelArt;
  const context = canvas.getContext('2d');
  const map = document.createElement('canvas');
  map.width = size.width;
  map.height = size.height;
  const mapContext = map.getContext('2d');
  context.imageSmoothingEnabled = false;

  const sprite = new Image();
  sprite.src = 'assets/senor-00.png';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Map([
    ['w', 'up'], ['a', 'left'], ['s', 'down'], ['d', 'right'],
    ['arrowup', 'up'], ['arrowleft', 'left'], ['arrowdown', 'down'], ['arrowright', 'right']
  ]);
  const pressed = new Set();
  const pointers = new Map();
  const studioSpawn = { x: 194, y: 170 };
  const missionSpawn = { x: 71, y: 213 };
  const studioObjects = [
    { id: 'erebo', label: options.labels.erebo, x: 119, y: 109, range: 24 },
    { id: 'tunning', label: options.labels.tunning, x: 251, y: 101, range: 21 },
    { id: 'clickfast', label: options.labels.clickfast, x: 298, y: 101, range: 21 },
    { id: 'perfil', label: options.labels.perfil, x: 86, y: 228, range: 27 }
  ];
  const missionObjects = [
    { id: 'terminal', label: 'Terminal', x: 72, y: 90, range: 24 },
    { id: 'exit', label: 'Salida', x: 329, y: 207, range: 28 }
  ];
  // Cada rectángulo usa [x, y, ancho, alto] en píxeles de mapa.
  const studioWalls = [
    [179, 40, 23, 87], [22, 135, 47, 10], [121, 135, 60, 10],
    [203, 135, 50, 10], [310, 135, 51, 10], [22, 174, 47, 10],
    [121, 174, 47, 10], [267, 174, 25, 10], [336, 174, 25, 10],
    [164, 183, 5, 65], [264, 183, 5, 65], [33, 54, 48, 34],
    [91, 62, 71, 29], [222, 61, 123, 32], [36, 193, 101, 28],
    [296, 188, 47, 19], [301, 220, 29, 13]
  ];
  const missionWalls = [
    [133, 100, 26, 100], [217, 134, 30, 89], [268, 76, 48, 23],
    [57, 55, 30, 27], [313, 210, 32, 16],
    [48, 233, 14, 14], [71, 233, 14, 14], [297, 219, 14, 14],
    [314, 233, 14, 14], [167, 224, 14, 14], [174, 62, 14, 14]
  ];
  const patrol = [[177, 115], [279, 115], [279, 193], [260, 193],
    [260, 239], [197, 239], [197, 165], [177, 165]];
  const enemyStart = () => ({ x: patrol[0][0], y: patrol[0][1], target: 1, angle: 0 });
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  let player = { ...studioSpawn };
  let savedPosition = { ...studioSpawn };
  let scene = 'preview';
  let animationFrame = null;
  let moving = false;
  let nearby = null;
  let enemy = enemyStart();
  let activeTerminal = false;
  let notice = '';
  let noticeUntil = 0;
  let lastTime = 0;
  let lastStatus = '';
  let previousState = '';

  function drawMap() {
    (scene === 'mission' ? mission : studio)(mapContext);
    if (animationFrame === null) render(performance.now());
  }

  function clearInput() {
    pressed.clear();
    pointers.clear();
    moving = false;
    document.querySelectorAll('.dpad .held').forEach(button => button.classList.remove('held'));
  }

  function setScene(next, shouldFocus = false) {
    if (scene !== 'mission' && next === 'mission') savedPosition = { ...player };
    if (next === 'mission') {
      player = { ...missionSpawn };
      enemy = enemyStart();
      activeTerminal = false;
    } else if (scene === 'mission' || scene === 'complete') {
      player = { ...savedPosition };
    } else if (next === 'preview') {
      player = { ...studioSpawn };
    }
    scene = next;
    clearInput();
    nearby = null;
    noticeUntil = 0;
    lastStatus = '';
    drawMap();
    options.onScene(next);
    if (shouldFocus) canvas.focus({ preventScroll: true });
  }

  function canWalk(x, y) {
    const radius = 4;
    if (x < 28 || x > 355 || y < 51 || y > 254) return false;
    const walls = scene === 'mission' ? missionWalls : studioWalls;
    return !walls.some(([left, top, width, height]) =>
      x + radius > left && x - radius < left + width && y + radius > top && y - radius < top + height);
  }

  function movePlayer(delta) {
    const directions = new Set([...Array.from(pressed, key => keys.get(key)), ...pointers.values()]);
    const x = Number(directions.has('right')) - Number(directions.has('left'));
    const y = Number(directions.has('down')) - Number(directions.has('up'));
    const length = Math.hypot(x, y) || 1;
    const nextX = player.x + x * delta * 99 / length;
    const nextY = player.y + y * delta * 99 / length;
    moving = false;
    if (x && canWalk(nextX, player.y)) {
      player.x = nextX;
      moving = true;
    }
    if (y && canWalk(player.x, nextY)) {
      player.y = nextY;
      moving = true;
    }
  }

  function moveEnemy(delta, time) {
    const [targetX, targetY] = patrol[enemy.target];
    const x = targetX - enemy.x;
    const y = targetY - enemy.y;
    const remaining = Math.hypot(x, y);
    const step = delta * (activeTerminal ? 64 : 48);
    if (remaining <= step) {
      enemy.x = targetX;
      enemy.y = targetY;
      enemy.target = (enemy.target + 1) % patrol.length;
    } else {
      enemy.x += x * step / remaining;
      enemy.y += y * step / remaining;
      enemy.angle = Math.atan2(y, x);
    }
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const approach = Math.cos(enemy.angle) * dx + Math.sin(enemy.angle) * dy;
    const gap = Math.hypot(dx, dy);
    if (gap < 10 || (gap < 28 && approach > gap * .88)) {
      player = { ...missionSpawn };
      enemy = enemyStart();
      activeTerminal = false;
      clearInput();
      notice = 'El centinela te ha detectado. Vuelve a activar el terminal.';
      noticeUntil = time + 3000;
      options.sound('caught');
    }
  }

  function updateStatus(text, state = '') {
    if (text !== lastStatus) {
      options.onStatus(text);
      lastStatus = text;
    }
    if (previousState !== state) {
      canvas.dataset.state = state;
      previousState = state;
    }
  }

  function update(delta, time) {
    if (scene === 'preview' || scene === 'complete') return;
    if (!options.isPaused()) {
      movePlayer(delta);
      if (scene === 'mission') moveEnemy(delta, time);
    } else {
      moving = false;
    }
    const objects = scene === 'studio' ? studioObjects : missionObjects;
    nearby = objects.filter(item => distance(item, player) <= item.range)
      .sort((a, b) => distance(a, player) - distance(b, player))[0] || null;
    if (noticeUntil > time) {
      updateStatus(notice, 'alert');
    } else if (nearby?.id === 'exit' && !activeTerminal) {
      updateStatus('Salida bloqueada. Activa el terminal primero.', 'locked');
    } else if (nearby) {
      updateStatus(nearby.id === 'terminal' && activeTerminal
        ? 'Terminal activo. Busca la salida.'
        : nearby.label + ' · Pulsa E o Interactuar.', nearby.id);
    } else if (scene === 'mission') {
      updateStatus(activeTerminal ? 'Terminal activo. Llega a la salida.' : 'Activa el terminal y evita el cono del centinela.', activeTerminal ? 'unlocked' : 'mission');
    } else {
      updateStatus('Acércate a un objeto para interactuar.', 'studio');
    }
  }

  function interact() {
    if (!nearby || options.isPaused()) return;
    if (scene === 'studio') {
      options.sound('select');
      options.onOpen(nearby.id);
      return;
    }
    if (scene !== 'mission') return;
    if (nearby.id === 'terminal' && !activeTerminal) {
      activeTerminal = true;
      options.sound('select');
    } else if (nearby.id === 'exit' && activeTerminal) {
      scene = 'complete';
      clearInput();
      updateStatus('Misión completada. Has abierto la salida.', 'complete');
      options.sound('win');
      options.onComplete();
    }
  }

  function drawPlayer(time) {
    const animation = reduce.matches ? 0 : moving ? 1 + Math.floor(time / 95) % 3 : 0;
    const lift = !reduce.matches && !moving && Math.floor(time / 650) % 2 ? 1 : 0;
    const { x, y } = player;
    glow(context, x, y, 22, '#b588f333');
    rect(context, x - 12, y - 2, 24, 4, '#21172d');
    rect(context, x - 9, y + 3, 18, 1, '#a278dd88');
    rect(context, x - 13, y, 2, 2, '#c49efb');
    rect(context, x + 11, y, 2, 2, '#c49efb');
    if (sprite.complete && sprite.naturalWidth >= 96 && sprite.naturalHeight >= 28) {
      context.drawImage(sprite, animation * 24, 0, 24, 28, Math.round(x - 12), Math.round(y - 25 - lift), 24, 28);
    } else {
      rect(context, x - 7, y - 12, 14, 15, '#8a6cc4');
      rect(context, x - 9, y - 21, 18, 12, '#bea1ee');
      rect(context, x - 7, y - 19, 14, 8, '#251a37');
      label(context, '00', x, y - 13, '#ffcb9b');
    }
  }

  function drawEnemy() {
    const c = context;
    const { x, y, angle } = enemy;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(27, -13);
    c.lineTo(27, 13);
    c.closePath();
    c.fillStyle = '#ed767359';
    c.fill();
    c.restore();
    glow(c, x, y, 18, '#fd637877');
    rect(c, x - 8, y - 5, 16, 11, '#1d1329');
    rect(c, x - 5, y - 8, 10, 10, '#7b415e');
    rect(c, x - 4, y - 6, 8, 5, '#d86f82');
    rect(c, x - 4, y - 4, 8, 3, '#33203c');
    rect(c, x - 2, y - 4, 4, 2, '#ffa18c');
    rect(c, x + 2, y - 10, 1, 3, '#ff967c');
  }

  function render(time) {
    context.drawImage(map, 0, 0);
    if (scene === 'mission' || scene === 'complete') {
      const doorColor = activeTerminal ? '#9fd9a1' : '#f3947f';
      monitor(context, 56, 59, 32, 18, activeTerminal ? doorColor : '#c299fb');
      rect(context, 315, 211, 28, 12, '#171221');
      rect(context, 315, 211, 3, 12, doorColor);
      rect(context, 340, 211, 3, 12, doorColor);
      rect(context, 318, 221, 22, 1, doorColor);
      if (!activeTerminal) for (let x = 320; x < 340; x += 4) rect(context, x, 213, 1, 7, '#c87c79');
      drawEnemy();
    }
    drawPlayer(time);
    if (scene === 'preview') {
      label(context, 'SEÑOR 00', player.x, player.y - 33, accent.erebo);
    } else if (nearby && scene !== 'complete') {
      label(context, 'E', player.x, player.y - 33, accent.erebo);
    }
  }

  function frame(time) {
    if (animationFrame === null) return;
    const delta = Math.min((time - lastTime) / 1000, .04);
    lastTime = time;
    update(delta, time);
    render(time);
    animationFrame = requestAnimationFrame(frame);
  }

  function setVisible(visible) {
    if (visible && animationFrame === null) {
      lastTime = performance.now();
      animationFrame = requestAnimationFrame(frame);
    } else if (!visible && animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
      clearInput();
    }
  }

  canvas.addEventListener('keydown', event => {
    if (scene === 'preview' || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (keys.has(key)) {
      event.preventDefault();
      pressed.add(key);
    } else if (key === 'e' && !event.repeat) {
      event.preventDefault();
      interact();
    }
  });
  window.addEventListener('keyup', event => pressed.delete(event.key.toLowerCase()));
  canvas.addEventListener('blur', () => pressed.clear());
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);
  document.querySelectorAll('.dpad button').forEach(button => {
    button.addEventListener('pointerdown', event => {
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, button.dataset.direction);
      button.classList.add('held');
    });
    for (const stop of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(stop, event => {
        pointers.delete(event.pointerId);
        button.classList.remove('held');
      });
    }
  });

  sprite.addEventListener('load', () => { if (animationFrame === null) render(performance.now()); });
  drawMap();
  return { setScene, setVisible, interact, clearInput, get scene() { return scene; } };
};
