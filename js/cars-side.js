// ===== Детальные виды сбоку (меню). Пространство 480×300, земля y=270, нос слева =====
const CarSide = (() => {
  const { rr, ell, fs, lg, shade, poly, line, tube, gloss, wheel } = K;
  const GY = 270, INK = '#15161a';

  function well(g, x, r) { ell(g, x, GY - r, r + 7, r + 7); g.fillStyle = '#0d0d10'; g.fill(); }
  function bodyFill(g, col, y0, y1) { return lg(g, 0, y0, 0, y1, [shade(col, 40), col, shade(col, -30)]); }

  // сиденье: cushion (x0..x1 на высоте y), спинка у края back ('r' — сзади, 'l' — спереди)
  function seat(g, x0, x1, y, col, o = {}) {
    const backX = o.back === 'l' ? x0 - 4 : x1 - 14, topY = y - (o.h || 58);
    // спинка
    g.beginPath(); const lean = o.back === 'l' ? -6 : 6;
    g.moveTo(backX, y + 2); g.lineTo(backX + lean, topY + 6); g.quadraticCurveTo(backX + lean + 9, topY - 2, backX + lean + 18, topY + 6); g.lineTo(backX + 18, y + 2); g.closePath();
    fs(g, o.shell || lg(g, backX, 0, backX + 18, 0, [shade(col, 25), col, shade(col, -25)]), INK, 2.5);
    if (o.quilt) { g.save(); g.clip(); g.strokeStyle = shade(col, -40); g.lineWidth = 1.3; for (let yy = topY; yy < y; yy += 8) { g.beginPath(); g.moveTo(backX, yy); g.lineTo(backX + 24, yy + 8); g.stroke(); g.beginPath(); g.moveTo(backX + 24, yy); g.lineTo(backX, yy + 8); g.stroke(); } g.restore(); }
    if (o.twoTone) { g.fillStyle = o.twoTone; g.fillRect(backX + lean * 0.5 + 3, topY + 10, 8, y - topY - 12); g.strokeStyle = shade(o.twoTone, -30); g.lineWidth = 1; for (let yy = topY + 14; yy < y; yy += 7) { g.beginPath(); g.moveTo(backX + 3, yy); g.lineTo(backX + 14, yy); g.stroke(); } }
    if (o.crown) { crown(g, backX + lean + 9, topY + 16, 5, '#e9e9e9'); }
    // подушка
    rr(g, x0, y - 12, x1 - x0, 16, 7); fs(g, lg(g, 0, y - 12, 0, y + 4, [shade(col, 30), col, shade(col, -20)]), INK, 2.5);
    if (o.quilt) { g.save(); rr(g, x0, y - 12, x1 - x0, 16, 7); g.clip(); g.strokeStyle = shade(col, -40); g.lineWidth = 1.2; for (let xx = x0; xx < x1; xx += 9) { g.beginPath(); g.moveTo(xx, y - 12); g.lineTo(xx + 9, y + 4); g.stroke(); g.beginPath(); g.moveTo(xx + 9, y - 12); g.lineTo(xx, y + 4); g.stroke(); } g.restore(); }
    if (o.arm) { tube(g, [o.back === 'l' ? x1 - 4 : x0 + 6, y - 6, o.back === 'l' ? x1 - 4 : x0 + 6, y - 24, o.back === 'l' ? x1 - 26 : x0 + 30, y - 26], o.arm, 4); }
  }
  function crown(g, x, y, s, col) { g.beginPath(); g.moveTo(x - 2 * s, y + s); g.lineTo(x - 2 * s, y - s); g.lineTo(x - s, y); g.lineTo(x, y - 1.6 * s); g.lineTo(x + s, y); g.lineTo(x + 2 * s, y - s); g.lineTo(x + 2 * s, y + s); g.closePath(); fs(g, col, INK, 1.2); }
  function steering(g, x, y, base) { line(g, [base[0], base[1], x, y], '#1b1b1e', 6); g.save(); g.translate(x, y); g.rotate(0.45); ell(g, 0, 0, 5, 17); g.strokeStyle = '#111'; g.lineWidth = 6; g.stroke(); g.restore(); }
  function roofSlab(g, x0, x1, y, col, under, h = 14) {
    rr(g, x0, y, x1 - x0, h, 7); fs(g, lg(g, 0, y, 0, y + h, [shade(col, 25), col, shade(col, -30)]), INK, 2.5);
    rr(g, x0 + 6, y + h - 3, x1 - x0 - 12, 5, 2); g.fillStyle = under; g.fill(); gloss(g, x0 + 14, y + 3, (x1 - x0) * 0.5, 3, 0.45);
  }

  // ---------- Классический 4/6‑местный (серебро, бордо, графит) ----------
  function classic(g, car, drv, o) {
    const r = o.r || 36, F = 92, Rr = o.rear || 372, wy = GY - r, B = car.body;
    K.shadow(g, (F + Rr) / 2 + 10, GY + 4, (Rr - F) / 2 + 80, 10);
    if (o.lift) { line(g, [F, wy, F + 34, wy - 40], '#2a2a2a', 6); line(g, [Rr, wy, Rr - 30, wy - 40], '#2a2a2a', 6); } // подвеска
    // пол + алюминиевый порог
    rr(g, 70, wy - 26 - (o.lift || 0), Rr - 30, 14, 4); fs(g, '#1b1c20', INK, 2);
    const sy = wy - 22 - (o.lift || 0);
    rr(g, 132, sy, Rr - r - 150, 11, 3); fs(g, lg(g, 0, sy, 0, sy + 11, ['#f1f3f6', '#9aa0a8', '#d5d9de']), INK, 2);
    const L = o.lift || 0, top = 172 - L; // высота линии кузова
    // нос
    g.beginPath(); g.moveTo(46, wy + 4 - L); g.bezierCurveTo(30, wy - 20 - L, 34, top + 6, 70, top - 4); g.bezierCurveTo(100, top - 10, 126, top - 8, 136, top); g.lineTo(142, sy + 2); g.lineTo(52, sy + 6); g.closePath();
    fs(g, bodyFill(g, B, top - 10, sy), INK, 3);
    gloss(g, 56, top + 2, 56, 7, 0.5);
    rr(g, 34, wy - 34 - L, 18, 12, 5); fs(g, '#fff7cf', INK, 2); // фара
    if (o.lightbar) { rr(g, 30, wy - 12 - L, 34, 7, 3); fs(g, '#eaf6ff', INK, 1.5); }
    rr(g, 30, wy - 6 - L, 30, 12, 5); fs(g, '#1b1c20', INK, 2); // бампер
    // торпедо/ниша ног
    rr(g, 132, top - 6, 18, sy - top + 8, 4); fs(g, '#1d1e22', INK, 2);
    // ящик под передним сиденьем
    const s1 = 166, s1e = 254;
    rr(g, s1, top + 4, s1e - s1, sy - top - 2, 6); fs(g, bodyFill(g, B, top, sy), INK, 2.5);
    g.strokeStyle = shade(B, -45); g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(s1 + 54, top + 18 + i * 7); g.lineTo(s1 + 78, top + 18 + i * 7); g.stroke(); }
    ell(g, s1 + 24, top + 30, 5, 5); fs(g, shade(B, -50), INK, 1.5);
    // задний кузов
    const rb = Rr - 66, re = Rr + 52;
    g.beginPath(); g.moveTo(rb, sy + 2); g.lineTo(rb, top + 4); g.lineTo(re - 6, top + 4); g.quadraticCurveTo(re + 4, top + 30, re, sy + 4); g.closePath(); fs(g, bodyFill(g, B, top, sy), INK, 2.5);
    gloss(g, rb + 10, top + 8, 70, 6, 0.4);
    // красный фонарь сбоку сзади
    rr(g, re - 12, top + 12, 10, 16, 4); fs(g, '#e0342a', INK, 1.5);
    // сиденья
    const sc = car.seats, so = { quilt: car.quilt, twoTone: car.seats2, arm: '#1b1c20' };
    seat(g, s1 - 2, s1e, top + 2, sc, { ...so, h: 60 });
    if (o.rows === 3) { seat(g, rb - 4, Rr + 2, top + 2, sc, { ...so, h: 60 }); seat(g, Rr + 6, re + 10, top + 4, sc, { ...so, back: 'l', h: 46, arm: '#1b1c20' }); }
    else seat(g, rb + 14, re + 8, top + 4, sc, { ...so, back: 'l', h: 46, arm: '#1b1c20' });
    // задняя подножка и поручень
    rr(g, re - 2, sy - 2, 32, 12, 3); fs(g, '#1b1c20', INK, 2);
    tube(g, [re + 22, sy - 2, re + 26, top - 30, re + 6, top - 34], '#1b1c20', 5);
    // руль
    steering(g, 178, top - 44, [146, top + 2]);
    // водитель
    People.seated(g, drv, s1e - 36, top - 4, 0.64);
    // стойки крыши
    const rf = 124, rbk = o.rows === 3 ? Rr + 54 : Rr + 40, ry = 56 - L * 0.2;
    g.fillStyle = 'rgba(200,225,245,.25)'; poly(g, [134, top, 150, ry + 12, 158, ry + 12, 144, top]); g.fill(); // лобовое стекло
    tube(g, [138, top, 154, ry + 10], '#1b1c20', 5);
    tube(g, [rbk - 26, top + 2, rbk - 22, ry + 10], '#1b1c20', 5);
    if (o.rows === 3) tube(g, [rb - 6, top + 2, rb - 4, ry + 10], '#1b1c20', 4);
    roofSlab(g, rf, rbk, ry, car.roofColor, car.roofUnder, 15);
    // колёса
    well(g, F, r); well(g, Rr, r); wheel(g, F, wy, r, o.wheel); wheel(g, Rr, wy, r, o.wheel);
    // крылья‑арки поверх
    g.beginPath(); g.arc(F, wy, r + 7, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.arc(Rr, wy, r + 7, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }

  // ---------- Шаттл / Эво: современные с аркой‑стойкой ----------
  function modern(g, car, drv, o) {
    const r = 36, F = 92, Rr = o.rear, wy = GY - r, B = car.body, top = 176, sy = wy - 20;
    K.shadow(g, (F + Rr) / 2 + 10, GY + 4, (Rr - F) / 2 + 84, 10);
    // белый порог
    rr(g, 70, sy - 6, Rr - 40, 18, 6); fs(g, bodyFill(g, B, sy - 6, sy + 12), INK, 2.5);
    // нос: низкий, угловатый
    g.beginPath(); g.moveTo(44, wy + 2); g.lineTo(40, wy - 22); g.bezierCurveTo(44, top + 14, 62, top + 2, 92, top - 2); g.lineTo(128, top - 4); g.lineTo(138, sy + 10); g.lineTo(52, sy + 12); g.closePath();
    fs(g, bodyFill(g, B, top, sy), INK, 3); gloss(g, 60, top + 4, 50, 6, 0.6);
    rr(g, 40, top + 18, 16, 8, 3); fs(g, '#ffe9a8', INK, 1.5); // поворотник
    rr(g, 36, wy - 10, 24, 14, 5); fs(g, '#1d1f24', INK, 2);
    // чёрная приборная зона
    rr(g, 124, top - 8, 26, sy - top + 12, 5); fs(g, '#1d1f24', INK, 2);
    // задний кузов
    const rb = Rr - 54, re = Rr + 60;
    g.beginPath(); g.moveTo(rb - 8, sy + 10); g.lineTo(rb - 8, top + 4); g.bezierCurveTo(rb + 40, top - 2, re - 10, top - 4, re, top + 10); g.quadraticCurveTo(re + 8, sy - 10, re - 4, sy + 10); g.closePath();
    fs(g, bodyFill(g, B, top, sy), INK, 2.5); gloss(g, rb + 6, top + 6, 80, 6, 0.5);
    rr(g, re - 8, top + 14, 8, 30, 3); fs(g, '#ff3b2f', INK, 1.5);
    // чёрные основания сидений
    rr(g, 164, top + 2, 90, sy - top + 2, 6); fs(g, lg(g, 0, top, 0, sy, ['#2a2c31', '#15161a']), INK, 2.5);
    // сиденья
    const sc = car.seats;
    seat(g, 162, 256, top + 2, sc, { h: 60, arm: '#1d1f24' });
    if (o.cargo) {
      seat(g, 266, rb + 30, top + 2, sc, { h: 58, arm: '#1d1f24' });
      rr(g, rb + 26, top - 52, re - rb - 26, 60, 10); fs(g, lg(g, 0, top - 52, 0, top + 8, ['#34363c', '#141518']), INK, 2.5); // грузовой ящик
      g.strokeStyle = '#3c3f46'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(rb + 32, top - 52 + i * 14); g.lineTo(re - 6, top - 52 + i * 14); g.stroke(); }
    } else {
      rr(g, 266, top + 2, rb - 262, sy - top + 2, 6); fs(g, '#18191d', INK, 2.5);
      seat(g, 266, rb + 2, top + 2, sc, { h: 60, arm: '#1d1f24', shell: lg(g, 0, top - 60, 0, top, ['#ffffff', '#e5e8ec']) });
      seat(g, rb + 8, re - 26, top + 4, sc, { h: 54, arm: '#1d1f24' });
    }
    steering(g, 176, top - 44, [142, top + 2]);
    People.seated(g, drv, 220, top - 4, 0.64);
    // крыша: тонированное стекло в чёрной рамке, белая арка сзади
    const ry = 50, rx1 = re - 6;
    g.fillStyle = 'rgba(190,215,240,.28)'; poly(g, [130, top - 2, 150, ry + 16, 160, ry + 16, 140, top - 2]); g.fill();
    tube(g, [132, top - 2, 152, ry + 12], '#1d1f24', 5);
    g.beginPath(); g.moveTo(148, ry + 4); g.quadraticCurveTo(160, ry - 6, 220, ry - 6); g.lineTo(rx1 - 40, ry - 8); g.lineTo(rx1 - 40, ry + 12); g.lineTo(220, ry + 12); g.quadraticCurveTo(170, ry + 12, 152, ry + 18); g.closePath();
    fs(g, lg(g, 0, ry - 8, 0, ry + 18, ['#2b3a55', '#0f1420']), INK, 2.5);
    line(g, [152, ry + 2, rx1 - 42, ry - 4], 'rgba(255,255,255,.5)', 2);
    // белая С‑стойка (арка)
    g.beginPath(); g.moveTo(rx1 - 46, ry - 10); g.lineTo(rx1 + 4, ry - 14); g.quadraticCurveTo(rx1 + 14, ry + 40, rx1 - 2, top + 8); g.lineTo(rx1 - 22, top + 8); g.quadraticCurveTo(rx1 - 10, ry + 50, rx1 - 46, ry + 14); g.closePath();
    fs(g, bodyFill(g, car.roofColor, ry - 14, top), INK, 2.5); gloss(g, rx1 - 36, ry - 8, 34, 5, 0.6);
    rr(g, rx1 - 2, ry + 26, 6, 40, 3); fs(g, '#ff3b2f', INK, 1.2); // LED на стойке
    if (o.cargo) { rr(g, rx1 - 46, ry - 16, 50, 6, 3); fs(g, '#ff3b2f', INK, 1.2); }
    // зеркало
    rr(g, 132, top - 46, 12, 18, 4); fs(g, '#1d1f24', INK, 1.5);
    well(g, F, r); well(g, Rr, r); wheel(g, F, wy, r, o.wheel); wheel(g, Rr, wy, r, o.wheel);
    g.beginPath(); g.arc(F, wy, r + 7, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.arc(Rr, wy, r + 7, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }

  // ---------- Роял: премиум с короной ----------
  function royal(g, car, drv) {
    const r = 38, F = 96, Rr = 356, wy = GY - r, top = 176, sy = wy - 18, B = car.body;
    K.shadow(g, 226, GY + 4, 220, 10);
    rr(g, 70, sy - 6, 330, 18, 6); fs(g, '#1b1c20', INK, 2.5);
    // нос: острый, с DRL
    g.beginPath(); g.moveTo(40, wy); g.lineTo(34, wy - 30); g.bezierCurveTo(36, top + 6, 70, top - 6, 108, top - 6); g.lineTo(134, top - 4); g.lineTo(140, sy + 8); g.lineTo(50, sy + 10); g.closePath();
    fs(g, bodyFill(g, B, top, sy), INK, 3); gloss(g, 58, top, 60, 6, 0.7);
    line(g, [38, top + 18, 76, top + 10], '#f5fbff', 4); line(g, [38, top + 18, 76, top + 10], 'rgba(120,180,255,.6)', 1.5); // LED
    // решётка‑ромбы
    g.save(); poly(g, [32, top + 26, 54, top + 24, 56, wy - 6, 34, wy - 4]); fs(g, '#16171b', INK, 2); g.clip();
    g.strokeStyle = '#6c7078'; g.lineWidth = 1; for (let i = -40; i < 60; i += 6) { g.beginPath(); g.moveTo(30 + i, top + 20); g.lineTo(60 + i, wy); g.stroke(); g.beginPath(); g.moveTo(60 + i, top + 20); g.lineTo(30 + i, wy); g.stroke(); } g.restore();
    crown(g, 46, top + 14, 4, '#f2f2f2');
    rr(g, 34, wy - 6, 34, 12, 5); fs(g, '#1b1c20', INK, 2);
    // чёрные арки‑расширители
    [F, Rr].forEach(x => { g.beginPath(); g.arc(x, wy, r + 12, Math.PI * 1.0, Math.PI * 2.0); g.lineWidth = 12; g.strokeStyle = '#1b1c20'; g.stroke(); });
    rr(g, 132, top - 8, 22, sy - top + 10, 5); fs(g, '#1b1c20', INK, 2);
    // основания сидений с неоновыми колонками
    [[166, 252], [272, 352]].forEach(([a, b]) => { rr(g, a, top + 2, b - a, sy - top, 8); fs(g, bodyFill(g, B, top, sy), INK, 2.5);
      ell(g, (a + b) / 2, (top + sy) / 2 + 2, 15, 15); fs(g, '#1b1c20', INK, 2); g.save(); g.shadowColor = car.neon; g.shadowBlur = 12;
      ell(g, (a + b) / 2, (top + sy) / 2 + 2, 11, 11); g.strokeStyle = car.neon; g.lineWidth = 4; g.stroke(); g.restore(); });
    // задок
    g.beginPath(); g.moveTo(352, sy + 8); g.lineTo(352, top + 2); g.lineTo(404, top + 2); g.quadraticCurveTo(416, top + 26, 410, sy + 8); g.closePath(); fs(g, bodyFill(g, B, top, sy), INK, 2.5);
    rr(g, 404, top + 8, 8, 22, 3); fs(g, '#ff3b2f', INK, 1.2);
    // капитанские кресла
    seat(g, 164, 252, top + 2, car.seats, { h: 66, quilt: true, crown: true, arm: '#f1f1f1' });
    seat(g, 270, 352, top + 2, car.seats, { h: 66, quilt: true, crown: true, arm: '#f1f1f1' });
    steering(g, 180, top - 46, [148, top + 2]);
    People.seated(g, drv, 222, top - 4, 0.64);
    // матовое лобовое стекло
    const ry = 48;
    g.fillStyle = 'rgba(235,240,245,.55)'; poly(g, [136, top - 4, 150, ry + 20, 166, ry + 20, 150, top - 4]); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke();
    tube(g, [140, top - 4, 156, ry + 14], '#e9ecef', 5); tube(g, [372, top + 2, 376, ry + 14], '#e9ecef', 5);
    roofSlab(g, 128, 412, ry, car.roofColor, '#111', 16);
    for (let x = 160; x < 400; x += 22) { ell(g, x, ry + 18, 3, 1.6); g.fillStyle = car.neon; g.fill(); }
    rr(g, 138, top - 56, 14, 20, 4); fs(g, '#1b1c20', INK, 1.5); // зеркало
    well(g, F, r); well(g, Rr, r); wheel(g, F, wy, r, 'chrome'); wheel(g, Rr, wy, r, 'chrome');
  }

  // ---------- Микрокар ----------
  function micro(g, car, drv) {
    const r = 34, F = 112, Rr = 330, wy = GY - r, B = car.body;
    K.shadow(g, 220, GY + 4, 170, 10);
    // кузов
    g.beginPath(); g.moveTo(66, wy + 6); g.lineTo(60, wy - 30); g.bezierCurveTo(60, 176, 80, 166, 118, 160); g.lineTo(170, 72); g.bezierCurveTo(200, 56, 300, 56, 340, 70);
    g.bezierCurveTo(372, 90, 380, 150, 378, wy + 6); g.closePath(); fs(g, bodyFill(g, B, 60, wy), INK, 3);
    gloss(g, 180, 74, 140, 6, 0.35); gloss(g, 72, 170, 40, 5, 0.45);
    // стекла
    g.beginPath(); g.moveTo(126, 158); g.lineTo(174, 80); g.bezierCurveTo(200, 70, 250, 68, 262, 70); g.lineTo(262, 150); g.closePath(); fs(g, lg(g, 0, 70, 0, 160, ['#3a4a60', '#141a24']), INK, 2.5);
    g.beginPath(); g.moveTo(276, 70); g.bezierCurveTo(310, 70, 336, 76, 346, 88); g.lineTo(352, 140); g.lineTo(276, 150); g.closePath(); fs(g, lg(g, 0, 70, 0, 150, ['#3a4a60', '#141a24']), INK, 2.5);
    g.save(); g.beginPath(); g.moveTo(126, 158); g.lineTo(174, 80); g.bezierCurveTo(200, 70, 250, 68, 262, 70); g.lineTo(262, 150); g.closePath(); g.clip();
    People.seated(g, drv, 236, 178, 0.64); g.restore();
    g.fillStyle = 'rgba(255,255,255,.18)'; poly(g, [150, 140, 184, 84, 204, 80, 168, 140]); g.fill();
    // дверь, ручка, зеркало
    g.strokeStyle = '#000'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(268, 66); g.lineTo(270, wy - 12); g.moveTo(142, 160); g.lineTo(150, wy - 10); g.stroke();
    rr(g, 236, 168, 22, 6, 3); fs(g, '#2a2b2f', '#000', 1.5);
    g.beginPath(); g.moveTo(132, 150); g.quadraticCurveTo(110, 140, 112, 128); g.lineTo(130, 132); g.closePath(); fs(g, '#111', '#000', 2); line(g, [116, 130, 126, 146], '#c9ccd2', 2);
    // фара‑полоса и хром
    line(g, [62, 182, 116, 172], '#e9f2ff', 5); line(g, [64, 190, 112, 182], '#bfc4cc', 2);
    // чёрный пластик снизу и арки
    g.beginPath(); g.moveTo(62, wy + 6); g.lineTo(60, wy - 24); g.lineTo(380, wy - 24); g.lineTo(378, wy + 6); g.closePath(); fs(g, '#26272b', INK, 2.5);
    [F, Rr].forEach(x => { g.beginPath(); g.arc(x, wy, r + 12, Math.PI, Math.PI * 2); g.lineWidth = 14; g.strokeStyle = '#26272b'; g.stroke(); });
    g.save(); g.beginPath(); rr(g, 70, wy - 16, 30, 16, 4); g.fillStyle = '#111'; g.fill(); g.restore(); // сетка
    rr(g, 366, 150, 12, 40, 4); fs(g, '#ff3b2f', INK, 1.5);
    well(g, F, r); well(g, Rr, r); wheel(g, F, wy, r, 'micro'); wheel(g, Rr, wy, r, 'micro');
  }

  // ---------- Ретро шампань ----------
  function retro(g, car, drv) {
    const r = 34, F = 94, Rr = 330, wy = GY - r, B = car.body, top = 184, sy = wy - 18;
    K.shadow(g, 220, GY + 4, 190, 10);
    rr(g, 80, sy - 4, 270, 14, 5); fs(g, '#1b1c20', INK, 2); rr(g, 130, sy - 2, 160, 8, 3); fs(g, lg(g, 0, sy, 0, sy + 8, ['#f4f4f4', '#a2a6ad']), INK, 1.5);
    // круглый выпуклый нос
    g.beginPath(); g.moveTo(46, wy + 4); g.bezierCurveTo(24, wy - 40, 46, top - 34, 100, top - 26); g.bezierCurveTo(124, top - 22, 132, top - 6, 132, sy + 6); g.lineTo(54, sy + 8); g.closePath();
    fs(g, K.rg(g, 80, top - 20, 10, 110, [shade(B, 45), B, shade(B, -35)]), INK, 3);
    g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 74, top - 20, 26, 7, -0.25); g.fill();
    ell(g, 44, wy - 30, 9, 10); fs(g, '#fff6d8', INK, 2); // фара
    // приборка: чёрная с круглым щитком
    rr(g, 120, top - 30, 40, sy - top + 34, 8); fs(g, '#1b1c20', INK, 2);
    ell(g, 144, top - 34, 12, 10); fs(g, lg(g, 0, top - 44, 0, top - 24, ['#e4e7ea', '#8e939a']), INK, 2);
    // заднее крыло, стойка, сиденье
    g.beginPath(); g.moveTo(248, sy + 6); g.lineTo(250, top - 4); g.bezierCurveTo(300, top - 22, 368, top - 30, 382, top - 2); g.bezierCurveTo(392, top + 30, 384, sy, 372, sy + 6); g.closePath();
    fs(g, K.rg(g, 320, top - 10, 10, 120, [shade(B, 45), B, shade(B, -35)]), INK, 3);
    g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 320, top - 12, 40, 6, -0.1); g.fill();
    g.beginPath(); g.arc(Rr, wy, r + 9, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 6; g.strokeStyle = '#1b1c20'; g.stroke();
    seat(g, 176, 268, top - 6, car.seats, { h: 70, arm: '#1b1c20' });
    rr(g, 176, top - 6, 90, sy - top + 8, 6); fs(g, '#e6e8eb', INK, 2); // светлое основание
    steering(g, 180, top - 50, [150, top - 20]);
    People.seated(g, drv, 228, top - 14, 0.64);
    // серебряная дуга‑крыша
    const ry = 54;
    g.fillStyle = 'rgba(200,225,245,.22)'; g.beginPath(); g.moveTo(108, top - 26); g.bezierCurveTo(110, 120, 140, ry + 10, 200, ry + 6); g.lineTo(200, ry + 20); g.bezierCurveTo(150, ry + 30, 130, 120, 132, top - 20); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(100, top - 26); g.bezierCurveTo(104, 110, 140, ry, 210, ry); g.lineTo(300, ry); g.strokeStyle = '#111'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#cfd3d8'; g.lineWidth = 8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke();
    tube(g, [294, top - 18, 300, ry], '#cfd3d8', 8);
    // сложенный мягкий верх
    g.beginPath(); g.moveTo(300, ry - 4); g.bezierCurveTo(340, ry - 8, 366, ry + 20, 360, ry + 70); g.lineTo(344, ry + 74); g.bezierCurveTo(346, ry + 30, 330, ry + 10, 300, ry + 10); g.closePath(); fs(g, '#25262a', INK, 2.5);
    // держатель гольф‑сумок
    rr(g, 330, top - 30, 34, 8, 3); fs(g, '#bfc3c9', INK, 1.5);
    rr(g, 120, top - 96, 10, 16, 4); fs(g, '#1b1c20', INK, 1.5); // зеркало
    well(g, F, r); well(g, Rr, r); wheel(g, F, wy, r, 'retro'); wheel(g, Rr, wy, r, 'retro');
    g.beginPath(); g.arc(F, wy, r + 8, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  }

  const DRAW = {
    shuttle: (g, c, d) => modern(g, c, d, { rear: 380, wheel: 'sport' }),
    evo: (g, c, d) => modern(g, c, d, { rear: 350, wheel: 'sport', cargo: true }),
    classic: (g, c, d) => classic(g, c, d, { rows: 3, r: 40, lift: 10, wheel: 'offroad' }),
    bordeaux: (g, c, d) => classic(g, c, d, { rows: 3, r: 36, wheel: 'steel', lightbar: true }),
    graphite: (g, c, d) => classic(g, c, d, { rows: 2, r: 34, rear: 336, wheel: 'steel' }),
    royal, micro, retro, van: (g, c, d) => Van.side(g, c, d),
  };
  function image(car, drv, w = 480, h = 300) { const [c, g] = K.mk(w, h); g.scale(w / 480, h / 300); (DRAW[car.id] || DRAW.classic)(g, car, drv); return c; }
  return { image, crown };
})();
