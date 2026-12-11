/* Dibujos a resolución nativa del Canvas. Los rectángulos de colisión viven en juego.js. */
window.pixelArt = (() => {
  const size = { width: 384, height: 288 };
  const accent = { erebo: '#b793fc', tunning: '#f3bd83', clickfast: '#f3bd83', perfil: '#a5d6a9' };
  const rect = (c, x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };

  function noise(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function glow(c, x, y, r, color) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function ground(c, x, y, w, h, palette, tile = 12) {
    const roll = noise(x * 91 + y * 319);
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    for (let row = y; row < y + h; row += tile) {
      for (let col = x; col < x + w; col += tile) {
        rect(c, col, row, tile, tile, palette[0]);
        rect(c, col + 1, row + 1, tile - 1, tile - 1, palette[1 + Math.floor(roll() * (palette.length - 1))]);
        rect(c, col + 2, row + 2, tile - 5, 1, '#ffffff08');
        rect(c, col + 4 + Math.floor(roll() * 5), row + 5, 1, 1, '#ffffff0d');
      }
    }
    c.restore();
  }

  function wall(c, x, y, w, height = 16, tone = 'purple') {
    const front = tone === 'warm' ? '#3d2c42' : '#312841';
    const trim = tone === 'warm' ? '#765263' : '#514366';
    rect(c, x + 2, y + 5, w, height + 1, '#0a081599');
    rect(c, x, y, w, height, front);
    rect(c, x, y, w, 2, trim);
    rect(c, x, y + 2, w, 3, '#4d3c60');
    for (let bx = x + 5; bx < x + w - 3; bx += 13) {
      rect(c, bx, y + 6, 1, height - 8, '#20192c');
      rect(c, bx + 1, y + 7, Math.min(7, x + w - bx - 1), 1, '#ffffff0a');
    }
    rect(c, x, y + height - 2, w, 2, '#1b1427');
  }

  function post(c, x, y, h, w = 5) {
    rect(c, x + 2, y + 3, w + 2, h, '#100b1a');
    rect(c, x, y, w, h, '#3f3452');
    rect(c, x, y, 1, h, '#716185');
    rect(c, x + 1, y, w - 1, 2, '#635077');
    rect(c, x + 1, y + h - 4, w - 1, 3, '#2b203d');
  }

  function mechanical(c, x, y, w = 25, h = 29) {
    rect(c, x + 3, y + 3, w + 2, h + 1, '#15101f');
    rect(c, x, y, w, h, '#3c3454');
    rect(c, x, y, w, 3, '#5e537b');
    rect(c, x + 2, y + 4, w - 4, h - 7, '#211b32');
    rect(c, x + 3, y + h - 8, w - 6, 3, '#4c4163');
    rect(c, x + 2, y + h - 3, w - 4, 2, '#171221');
    rect(c, x + 3, y + 5, 1, 1, '#bb9ef1');
    rect(c, x + w - 4, y + 5, 1, 1, '#bb9ef1');
  }

  function monitor(c, x, y, w, h, tint = '#ad82ff') {
    rect(c, x - 1, y + 1, w + 3, h + 3, '#17111f');
    rect(c, x, y, w, h, '#605377');
    rect(c, x + 2, y + 2, w - 4, h - 4, '#211834');
    rect(c, x + 3, y + 3, w - 6, h - 6, tint + '44');
    for (let i = 0; i < 3; i++) {
      rect(c, x + 5, y + 4 + i * 2, Math.max(2, w - 12 - (i * 3) % 8), 1, tint);
    }
    rect(c, x + w - 3, y + h - 2, 1, 1, tint);
    rect(c, x + Math.floor(w / 2) - 1, y + h, 3, 3, '#5c4c6f');
    rect(c, x + 3, y + h + 3, w - 6, 1, '#74608a');
  }

  function desk(c, x, y, w, depth = 22) {
    rect(c, x + 2, y + 4, w + 2, depth + 2, '#160f1d');
    rect(c, x + 2, y + depth - 3, 4, 8, '#352632');
    rect(c, x + w - 6, y + depth - 3, 4, 8, '#352632');
    rect(c, x, y, w, depth, '#514053');
    rect(c, x, y, w, 2, '#947288');
    rect(c, x, y + depth - 4, w, 4, '#342635');
    rect(c, x + 1, y + depth - 5, w - 2, 1, '#ad7e76');
    rect(c, x + 2, y + 4, w - 4, 1, '#644c5b');
    rect(c, x + 2, y + depth - 9, w - 4, 1, '#644c5b');
  }

  function phone(c, x, y, color, big = false) {
    const w = big ? 19 : 14;
    const h = big ? 27 : 22;
    rect(c, x + 2, y + 2, w, h, '#120f1d');
    rect(c, x + 1, y, w - 2, h, '#aca0bd');
    rect(c, x, y + 1, w, h - 2, '#555065');
    rect(c, x + 2, y + 2, w - 4, h - 5, '#251e2f');
    rect(c, x + 3, y + 4, w - 6, h - 9, color + '60');
    rect(c, x + 4, y + 7, w - 8, 3, color);
    rect(c, x + 4, y + 12, w - 9, 1, color);
    rect(c, x + 4, y + 14, w - 10, 1, color + '99');
    rect(c, x + (w >> 1) - 2, y + h - 3, 4, 1, '#e1cce3');
  }

  function chair(c, x, y, color) {
    rect(c, x + 1, y + 5, 15, 12, '#1a1424');
    rect(c, x + 4, y + 14, 9, 3, '#21192d');
    rect(c, x + 1, y, 13, 11, color);
    rect(c, x + 2, y, 11, 1, '#ceb6e267');
    rect(c, x + 1, y + 9, 13, 3, '#2e233a');
    rect(c, x, y + 4, 2, 6, '#443653');
    rect(c, x + 13, y + 4, 2, 6, '#443653');
  }

  function plant(c, x, y, large = false) {
    c.save();
    c.translate(x, y);
    if (large) c.scale(1.35, 1.35);
    rect(c, -1, 14, 15, 4, '#110e1b');
    rect(c, 3, 11, 9, 6, '#7b5766');
    rect(c, 2, 9, 11, 3, '#aa7783');
    rect(c, 5, 13, 2, 3, '#ba817e');
    rect(c, 6, 3, 2, 8, '#599181');
    rect(c, 3, 1, 4, 6, '#518170');
    rect(c, 0, 3, 5, 3, '#74a38a');
    rect(c, 8, 2, 5, 4, '#619881');
    rect(c, 9, 0, 4, 2, '#91bd90');
    rect(c, 5, -2, 4, 4, '#80b49d');
    rect(c, 2, 7, 5, 2, '#386d69');
    c.restore();
  }

  function lamp(c, x, y, color = '#ffb774') {
    glow(c, x + 4, y + 6, 35, color + '42');
    rect(c, x + 1, y + 3, 8, 11, '#211827');
    rect(c, x + 2, y, 6, 4, '#947283');
    rect(c, x, y + 4, 10, 4, color);
    rect(c, x + 2, y + 4, 6, 2, '#fff0bd');
    rect(c, x + 4, y + 8, 2, 4, '#8a695e');
    rect(c, x + 2, y + 12, 6, 2, '#674e5f');
  }

  function windowGlass(c, x, y, w) {
    const roll = noise(x);
    rect(c, x - 1, y - 1, w + 2, 15, '#1d162b');
    rect(c, x, y, w, 12, '#716090');
    rect(c, x + 2, y + 2, w - 4, 9, '#161b33');
    for (let i = 3; i < w - 2; i += 4) {
      const height = 2 + Math.floor(roll() * 5);
      rect(c, x + i, y + 11 - height, 3, height, '#3f355d');
      if (roll() > .36) rect(c, x + i + 1, y + 9, 1, 1, '#e7aa7b');
    }
    rect(c, x + 2, y + 2, w - 4, 1, '#574b7e');
    rect(c, x + (w >> 1), y + 1, 1, 10, '#88749f');
    rect(c, x - 2, y + 12, w + 4, 2, '#4a3d60');
  }

  function crate(c, x, y, color = '#71536c') {
    rect(c, x + 2, y + 2, 15, 14, '#181121');
    rect(c, x, y, 14, 14, '#48334c');
    rect(c, x, y, 14, 2, color);
    rect(c, x, y + 2, 2, 10, color);
    rect(c, x + 12, y + 2, 2, 10, '#312339');
    rect(c, x + 3, y + 4, 8, 6, '#32263c');
    rect(c, x + 5, y + 6, 4, 2, color);
    rect(c, x, y + 12, 14, 2, '#2c2135');
  }

  // Glifos de 5 × 7. Cada número codifica una fila de cinco píxeles.
  const glyphs = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [14, 17, 16, 16, 16, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    I: [14, 4, 4, 4, 4, 4, 14],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 21, 19, 17, 17, 17],
    Ñ: [10, 4, 17, 25, 21, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    Ó: [4, 8, 14, 17, 17, 17, 14],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    V: [17, 17, 17, 17, 17, 10, 4],
    0: [14, 17, 17, 17, 17, 17, 14]
  };

  function label(c, title, x, y, color = '#b9a9d0') {
    const width = title.length * 6 + 7;
    const left = Math.round(x - width / 2);
    rect(c, left, y - 9, width, 12, '#151121de');
    rect(c, left, y + 2, width, 1, color + '50');
    c.fillStyle = color;
    Array.from(title).forEach((letter, index) => {
      glyphs[letter]?.forEach((row, line) => {
        for (let column = 0; column < 5; column++) {
          if (row & (16 >> column)) c.fillRect(left + 4 + index * 6 + column, y - 7 + line, 1, 1);
        }
      });
    });
  }

  function rug(c, x, y, w, h, color) {
    rect(c, x + 2, y + 3, w, h, '#110e1d');
    rect(c, x, y, w, h, color);
    rect(c, x + 2, y + 2, w - 4, h - 4, '#ffffff19');
    rect(c, x + 4, y + 4, w - 8, h - 8, color);
    for (let dx = 5; dx < w - 4; dx += 4) {
      rect(c, x + dx, y - 1, 1, 2, color);
      rect(c, x + dx, y + h - 1, 1, 2, color);
    }
    rect(c, x + 7, y + (h >> 1), w - 14, 1, '#ffffff11');
  }

  function backdrop(c) {
    rect(c, 0, 0, size.width, size.height, '#110e1d');
    const roll = noise(27);
    for (let i = 0; i < 470; i++) {
      const x = Math.floor(roll() * size.width);
      const y = Math.floor(roll() * size.height);
      rect(c, x, y, 1, 1, roll() > .9 ? '#49355a' : '#231a36');
    }
    glow(c, 200, 139, 230, '#74419a38');
    rect(c, 15, 22, 354, 249, '#130f21');
    rect(c, 18, 24, 348, 244, '#4b3b64');
  }

  function studio(c) {
    backdrop(c);
    ground(c, 23, 30, 338, 232, ['#282136', '#332840', '#382a47', '#342942'], 13);
    ground(c, 25, 45, 154, 90, ['#211c31', '#30263d', '#2c233a', '#342743']);
    ground(c, 202, 45, 157, 90, ['#362737', '#473244', '#443043', '#483349']);
    ground(c, 25, 188, 145, 71, ['#2b2235', '#35293e', '#392b42', '#3e2e43']);
    ground(c, 268, 188, 91, 71, ['#252137', '#31273f', '#332941', '#382c45']);
    glow(c, 101, 82, 82, '#a460ff32');
    glow(c, 281, 81, 75, '#ec936d28');
    glow(c, 92, 207, 72, '#b17afa22');
    rug(c, 171, 152, 49, 90, '#35264e');
    rug(c, 49, 211, 101, 37, '#46304c');
    rug(c, 277, 206, 70, 38, '#493456');

    wall(c, 19, 26, 345, 20);
    windowGlass(c, 41, 30, 40);
    windowGlass(c, 299, 30, 43);
    rect(c, 125, 31, 29, 2, '#a478dc');
    rect(c, 125, 33, 29, 3, '#674e86');
    rect(c, 233, 31, 27, 2, '#e4a775');
    rect(c, 233, 33, 27, 3, '#85635d');
    post(c, 19, 45, 218);
    post(c, 360, 45, 218);
    post(c, 180, 39, 93, 8);
    post(c, 194, 39, 93, 8);
    wall(c, 181, 26, 20, 19);
    wall(c, 179, 115, 24, 12);
    wall(c, 22, 135, 47, 10);
    wall(c, 121, 135, 60, 10);
    wall(c, 203, 135, 50, 10, 'warm');
    wall(c, 310, 135, 52, 10, 'warm');
    wall(c, 22, 174, 47, 10);
    wall(c, 121, 174, 47, 10);
    wall(c, 267, 174, 25, 10);
    wall(c, 336, 174, 26, 10);
    post(c, 164, 183, 79);
    post(c, 264, 183, 79);
    wall(c, 20, 260, 145, 8);
    wall(c, 166, 260, 37, 8);
    wall(c, 231, 260, 132, 8);

    // Laboratorio: racks, CRT y consola.
    mechanical(c, 33, 53, 23, 36);
    mechanical(c, 60, 51, 22, 32);
    for (const x of [37, 64]) for (let y = 62; y <= 75; y += 4) {
      rect(c, x, y, 11, 1, '#4e4169');
      rect(c, x + 12, y, 2, 1, y === 70 ? '#f0b887' : '#ac82ef');
    }
    desk(c, 91, 68, 71, 23);
    glow(c, 119, 72, 39, '#a075ff6a');
    monitor(c, 103, 55, 33, 20, '#c19aff');
    monitor(c, 140, 62, 16, 12, '#8f80e2');
    rect(c, 106, 79, 27, 4, '#2b213a');
    for (let dx = 108; dx < 133; dx += 3) rect(c, dx, 80, 2, 1, '#ac83d3');
    rect(c, 137, 79, 5, 3, '#ad80cf');
    chair(c, 112, 93, '#64608e');
    crate(c, 36, 104);
    crate(c, 53, 105);
    plant(c, 152, 108);
    rect(c, 76, 123, 38, 2, '#9d77d080');
    label(c, 'LABORATORIO EREBO', 96, 125, accent.erebo);

    // Taller: dos teléfonos expuestos y herramientas en el banco.
    desk(c, 222, 68, 123, 26);
    glow(c, 251, 71, 37, '#f2a3663c');
    glow(c, 296, 69, 32, '#d77fc454');
    phone(c, 242, 57, '#f9be83', true);
    phone(c, 288, 57, '#eba4ce', true);
    rect(c, 228, 77, 9, 6, '#9181a4');
    rect(c, 229, 78, 7, 4, '#354050');
    rect(c, 317, 76, 16, 7, '#332735');
    rect(c, 319, 77, 8, 1, '#cd8c75');
    rect(c, 323, 79, 7, 1, '#a592ad');
    lamp(c, 335, 65);
    chair(c, 252, 99, '#81617d');
    chair(c, 290, 99, '#81617d');
    plant(c, 213, 106);
    crate(c, 331, 106, '#8d666d');
    label(c, 'TALLER MÓVIL', 280, 125, accent.tunning);

    // Escritorio y biblioteca.
    desk(c, 36, 199, 101, 22);
    glow(c, 80, 201, 49, '#a078fa44');
    monitor(c, 62, 186, 27, 17, '#ad98f1');
    monitor(c, 92, 188, 16, 14, '#9ccbb9');
    rect(c, 66, 207, 25, 3, '#b99ccb');
    rect(c, 67, 208, 22, 1, '#493a62');
    rect(c, 113, 204, 12, 8, '#885e73');
    rect(c, 114, 204, 10, 1, '#cb9e9d');
    lamp(c, 43, 192);
    chair(c, 78, 226, '#845a80');
    plant(c, 143, 226, true);
    label(c, 'ESCRITORIO', 94, 249, accent.perfil);

    // Rincón del estudio y acceso.
    rect(c, 294, 190, 51, 19, '#21172e');
    rect(c, 296, 189, 47, 16, '#6d4c77');
    rect(c, 296, 188, 47, 3, '#a97994');
    rect(c, 299, 194, 20, 9, '#8a628d');
    rect(c, 320, 194, 20, 9, '#815c85');
    rect(c, 296, 204, 47, 3, '#473453');
    rect(c, 301, 195, 8, 6, '#cf9a7e');
    rect(c, 330, 195, 7, 6, '#e4a781');
    desk(c, 301, 220, 29, 13);
    rect(c, 311, 221, 8, 5, '#a787af');
    rect(c, 312, 222, 6, 3, '#49345f');
    plant(c, 345, 229, true);
    lamp(c, 281, 193);
    rect(c, 205, 248, 24, 18, '#2a2040');
    rect(c, 205, 263, 24, 2, '#8c6bb2');
    rect(c, 209, 250, 16, 2, '#85648e');
    rect(c, 216, 253, 2, 5, '#ac85bd');
    rect(c, 214, 254, 6, 1, '#ac85bd');
    for (const x of [70, 120, 254, 309]) {
      rect(c, x, 139, 2, 3, '#ad8ac8');
    }
    for (const x of [68, 121, 292, 334]) {
      rect(c, x, 177, 2, 3, '#dcb08f');
    }
    glow(c, 194, 164, 39, '#b386ff30');
    rect(c, 13, 270, 358, 2, '#20172d');
  }

  function mission(c) {
    backdrop(c);
    ground(c, 23, 30, 338, 232, ['#20182c', '#2b2339', '#30243d', '#2c233b'], 13);
    wall(c, 19, 26, 345, 19);
    post(c, 19, 45, 218);
    post(c, 360, 45, 218);
    wall(c, 19, 260, 345, 8);
    wall(c, 133, 100, 26, 100);
    wall(c, 217, 134, 30, 89);
    wall(c, 268, 76, 48, 23);
    for (const [x, y] of [[48, 233], [71, 233], [297, 219], [314, 233], [167, 224], [174, 62]]) crate(c, x, y);
    for (const x of [33, 115, 208, 330]) {
      rect(c, x, 31, 16, 2, '#dd7580');
      glow(c, x + 8, 38, 37, '#c150752e');
    }
    glow(c, 71, 71, 58, '#ac75fa33');
    glow(c, 330, 231, 53, '#e19a5e24');
    label(c, 'TERMINAL', 72, 108, accent.erebo);
    label(c, 'SALIDA', 329, 188, accent.tunning);
  }

  function icon(c, id) {
    if (id === 'erebo') {
      glow(c, 20, 18, 19, '#ae78ff64');
      monitor(c, 5, 7, 30, 21);
      rect(c, 7, 33, 26, 3, '#68507f');
      rect(c, 9, 33, 20, 1, '#c29cf6');
    } else if (id === 'perfil') {
      desk(c, 2, 24, 35, 10);
      monitor(c, 9, 10, 17, 12, '#a5d6a9');
      plant(c, 26, 16);
    } else if (id === 'clickfast') {
      glow(c, 20, 20, 18, '#e0b48047');
      phone(c, 10, 5, '#f9bf8a', true);
      rect(c, 13, 9, 13, 17, '#523c66');
      rect(c, 19, 11, 3, 5, '#ffd494');
      rect(c, 16, 15, 7, 3, '#ffd494');
      rect(c, 18, 18, 3, 5, '#ffd494');
    } else {
      phone(c, 5, 11, '#e5a078');
      phone(c, 18, 5, '#f9bf8a', true);
    }
  }

  function car(c, color) {
    rect(c, 0, 0, 192, 84, '#181223');
    rect(c, 0, 58, 192, 26, '#241933');
    glow(c, 96, 44, 58, color + '44');
    for (let x = 7; x < 190; x += 16) rect(c, x, 67, 8, 1, '#4d3861');
    rect(c, 23, 62, 146, 7, '#0f0b16');
    rect(c, 38, 44, 119, 16, '#17111e');
    rect(c, 55, 32, 75, 12, '#15101e');
    rect(c, 62, 27, 61, 8, '#15101e');
    rect(c, 66, 29, 56, 6, color);
    rect(c, 57, 34, 73, 10, color);
    rect(c, 41, 43, 114, 13, color);
    rect(c, 36, 48, 123, 9, color);
    rect(c, 37, 54, 121, 6, '#00000066');
    rect(c, 68, 33, 24, 9, '#3e405c');
    rect(c, 97, 33, 23, 9, '#3e405c');
    rect(c, 71, 34, 15, 1, '#a7a4be');
    rect(c, 100, 34, 15, 1, '#a7a4be');
    rect(c, 44, 45, 105, 1, '#fff2d88c');
    rect(c, 107, 46, 8, 2, '#21172d');
    rect(c, 150, 47, 8, 3, '#ffefad');
    rect(c, 36, 48, 6, 3, '#eb6982');
    for (const x of [54, 130]) {
      rect(c, x, 52, 17, 14, '#14101e');
      rect(c, x + 2, 50, 13, 18, '#14101e');
      rect(c, x + 5, 55, 7, 7, '#a298b4');
      rect(c, x + 7, 57, 3, 3, '#49425f');
    }
  }

  return { size, accent, rect, glow, monitor, studio, mission, label, icon, car };
})();
