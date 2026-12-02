// ===== Детальные виды сзади (гонка). Холст 384×340, начало — низ‑центр =====
const CarRear = (() => {
  const { rr, ell, fs, lg, shade, poly, line, tube, gloss, tireRear } = K;
  const INK = '#15161a';
  const bodyV = (g, col, y0, y1) => lg(g, 0, y0, 0, y1, [shade(col, 40), col, shade(col, -35)]);
  const bodyH = (g, col, x0, x1) => lg(g, x0, 0, x1, 0, [shade(col, -30), shade(col, 25), col, shade(col, 25), shade(col, -30)]);

  function roofSlab(g, y, w, col, under, h = 18) {
    poly(g, [-w, y + h, w, y + h, w - 8, y, -w + 8, y]); fs(g, bodyV(g, col, y, y + h), INK, 3);
    rr(g, -w + 4, y + h - 2, w * 2 - 8, 8, 3); fs(g, under, INK, 2);
    gloss(g, -w * 0.6, y + 4, w * 0.9, 4, 0.5);
  }
  function plate(g, y, w = 56) { rr(g, -w / 2, y, w, 20, 3); fs(g, '#f4f4f4', INK, 2); rr(g, -w / 2 + 4, y + 4, w - 8, 12, 2); g.strokeStyle = '#bbb'; g.lineWidth = 1; g.stroke(); }
  function roundLight(g, x, y, r) { ell(g, x, y, r, r * 0.85); fs(g, K.rg(g, x - r * 0.3, y - r * 0.3, 1, r, ['#ffb3a8', '#e0342a', '#8a1410']), INK, 2.5); }

  // ---------- Классика (серебро / бордо / графит) ----------
  function classic(g, car, drv, o) {
    const B = car.body, tw = o.lift ? 58 : 52, th = o.lift ? 84 : 72;
    tireRear(g, -112, 0, tw, th); tireRear(g, 112, 0, tw, th);
    const L = o.lift ? 12 : 0;
    // ниша под сиденьем
    rr(g, -100, -170 - L, 200, 80, 8); fs(g, '#0f1013', INK, 2.5);
    // крылья с фонарями
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 92, -88 - L); g.lineTo(sd * 92, -176 - L); g.quadraticCurveTo(sd * 140, -180 - L, sd * 150, -150 - L);
      g.lineTo(sd * 146, -92 - L); g.closePath(); fs(g, bodyH(g, B, sd > 0 ? 92 : -150, sd > 0 ? 150 : -92), INK, 2.5);
      gloss(g, sd > 0 ? 100 : -136, -170 - L, 34, 5, 0.5);
      if (o.rectLight) { rr(g, sd * 120 - 14, -146 - L, 28, 18, 5); fs(g, '#e0342a', INK, 2); gloss(g, sd * 120 - 10, -142 - L, 14, 4, 0.6); }
      else roundLight(g, sd * 120, -136 - L, 14); });
    // подножка (рифлёная)
    poly(g, [-150, -66 - L, 150, -66 - L, 140, -100 - L, -140, -100 - L]); fs(g, lg(g, 0, -100, 0, -66, ['#2a2b30', '#151619']), INK, 3);
    g.strokeStyle = '#3a3c42'; g.lineWidth = 1.5; for (let x = -134; x < 134; x += 12) for (let y = -96; y < -70; y += 10) { g.beginPath(); g.moveTo(x, y - L); g.lineTo(x + 6, y + 4 - L); g.stroke(); }
    // сиденье лицом назад
    rr(g, -112, -186 - L, 224, 24, 10); fs(g, bodyV(g, car.seats, -186, -162), INK, 2.5);
    rr(g, -104, -258 - L, 208, 74, 12); fs(g, bodyV(g, car.seats, -258, -184), INK, 2.5);
    if (car.quilt) { g.save(); rr(g, -104, -258 - L, 208, 74, 12); g.clip(); g.strokeStyle = shade(car.seats, -40); g.lineWidth = 1.6;
      for (let x = -130; x < 130; x += 16) { g.beginPath(); g.moveTo(x, -258 - L); g.lineTo(x + 74, -184 - L); g.stroke(); g.beginPath(); g.moveTo(x + 74, -258 - L); g.lineTo(x, -184 - L); g.stroke(); } g.restore(); }
    else if (car.seats2) { [-1, 1].forEach(sd => { rr(g, sd * 52 - 34, -252 - L, 68, 62, 8); fs(g, bodyV(g, car.seats, -252, -190), shade(car.seats, -50), 1.5);
        g.strokeStyle = shade(car.seats, -35); g.lineWidth = 1.2; for (let y = -244; y < -194; y += 9) { g.beginPath(); g.moveTo(sd * 52 - 30, y - L); g.lineTo(sd * 52 + 30, y - L); g.stroke(); } });
      rr(g, -104, -258 - L, 208, 74, 12); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.fillStyle = car.seats2; rr(g, -8, -258 - L, 16, 74, 4); g.fill();
      rr(g, -112, -186 - L, 224, 24, 10); g.fillStyle = car.seats2; g.fill(); rr(g, -96, -184 - L, 84, 18, 6); g.fillStyle = car.seats; g.fill(); rr(g, 12, -184 - L, 84, 18, 6); g.fill(); }
    else { line(g, [-100, -222 - L, 100, -222 - L], shade(car.seats, -25), 2); line(g, [0, -256 - L, 0, -186 - L], shade(car.seats, -25), 2); }
    // поручни
    [-1, 1].forEach(sd => tube(g, [sd * 146, -96 - L, sd * 140, -232 - L, sd * 106, -236 - L], '#1b1c20', 6));
    tube(g, [-16, -70 - L, -16, -262 - L, 16, -262 - L, 16, -70 - L], '#1b1c20', 7);
    // водитель
    People.back(g, drv, -40, -258 - L, 0.85);
    // стойки и крыша
    [-1, 1].forEach(sd => tube(g, [sd * 98, -258 - L, sd * 104, -312 - L], '#1b1c20', 6));
    roofSlab(g, -334 - L, 162, car.roofColor, car.roofUnder, 20);
  }

  // ---------- Шаттл / Эво ----------
  function modern(g, car, drv, o) {
    const B = car.body;
    tireRear(g, -116, 0, 56, 72); tireRear(g, 116, 0, 56, 72);
    // кузов‑крылья
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 96, -70); g.lineTo(sd * 96, -206); g.lineTo(sd * 136, -210); g.quadraticCurveTo(sd * 154, -170, sd * 152, -74); g.closePath();
      fs(g, bodyH(g, B, sd > 0 ? 96 : -152, sd > 0 ? 152 : -96), INK, 2.5); });
    if (o.cargo) {
      // большие LED фонари внизу по углам
      [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 118, -110); g.lineTo(sd * 118, -196); g.lineTo(sd * 148, -196); g.lineTo(sd * 150, -110); g.closePath(); fs(g, lg(g, 0, -196, 0, -110, ['#ff5a3c', '#c41d12']), INK, 2.5);
        for (let y = -188; y < -116; y += 10) line(g, [sd * 122, y, sd * 146, y], '#ff9d7a', 2); });
      // бампер с красными стропами и фаркопом
      rr(g, -150, -96, 300, 34, 8); fs(g, lg(g, 0, -96, 0, -62, ['#2a2b30', '#121316']), INK, 2.5);
      [-1, 1].forEach(sd => { rr(g, sd * 92 - 26, -90, 52, 14, 3); fs(g, '#d62b20', INK, 1.5); line(g, [sd * 92 - 18, -83, sd * 92 + 18, -83], '#fff', 1.5); });
      rr(g, -12, -74, 24, 14, 3); fs(g, '#555', INK, 2); ell(g, 0, -68, 6, 6); fs(g, '#999', INK, 1.5);
      // чёрный грузовой ящик
      rr(g, -96, -214, 192, 116, 12); fs(g, lg(g, 0, -214, 0, -98, ['#3a3c42', '#1a1b1f', '#101114']), INK, 3);
      rr(g, -100, -226, 200, 22, 8); fs(g, lg(g, 0, -226, 0, -204, ['#3e4047', '#1d1e22']), INK, 2.5);
      for (let x = -80; x <= 80; x += 20) line(g, [x, -222, x, -208], '#2b2d32', 2);
      rr(g, 60, -130, 22, 16, 3); fs(g, '#222', '#000', 1.5);
      // спинки сидений и ремни
      rr(g, -104, -290, 208, 66, 10); fs(g, lg(g, 0, -290, 0, -224, ['#2c2e34', '#141518']), INK, 2.5);
      line(g, [-90, -280, 90, -232], '#0c0c0e', 7); line(g, [90, -280, -90, -232], '#0c0c0e', 7); line(g, [-104, -262, 104, -262], '#0c0c0e', 9);
    } else {
      // белый нижний бампер и чёрная вставка
      rr(g, -152, -92, 304, 30, 12); fs(g, bodyV(g, B, -92, -62), INK, 2.5);
      rr(g, -110, -86, 220, 18, 5); fs(g, '#16171b', INK, 2);
      [-1, 1].forEach(sd => { rr(g, sd * 128 - 8, -82, 16, 8, 2); fs(g, '#e0342a', INK, 1.2); });
      plate(g, -88, 60);
      // чёрная задняя панель с белой крышкой багажника
      rr(g, -112, -196, 224, 104, 10); fs(g, lg(g, 0, -196, 0, -92, ['#2a2c31', '#121316']), INK, 2.5);
      g.beginPath(); g.moveTo(-110, -150); g.quadraticCurveTo(-112, -210, -60, -212); g.lineTo(60, -212); g.quadraticCurveTo(112, -210, 110, -150); g.quadraticCurveTo(0, -160, -110, -150); g.closePath();
      fs(g, bodyV(g, B, -212, -150), INK, 2.5); gloss(g, -70, -206, 110, 6, 0.6);
      rr(g, -6, -176, 12, 10, 3); fs(g, '#222', INK, 1.5);
      // чёрная спинка заднего ряда
      rr(g, -100, -262, 200, 56, 12); fs(g, lg(g, 0, -262, 0, -206, ['#2c2e34', '#141518']), INK, 2.5);
      [-1, 1].forEach(sd => tube(g, [sd * 96, -210, sd * 96, -246, sd * 70, -250], '#1d1f24', 5));
    }
    People.back(g, drv, -40, -268, 0.85);
    // высокие белые стойки с LED‑полосами
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 112, -206); g.quadraticCurveTo(sd * 124, -290, sd * 118, -340); g.lineTo(sd * 146, -342); g.quadraticCurveTo(sd * 152, -290, sd * 144, -208); g.closePath();
      fs(g, bodyH(g, car.roofColor, sd > 0 ? 112 : -152, sd > 0 ? 152 : -112), INK, 2.5);
      if (!o.cargo) { rr(g, sd * 132 - 6, -300, 12, 66, 5); fs(g, lg(g, 0, -300, 0, -234, ['#ff6a52', '#c41d12']), INK, 2); for (let y = -294; y < -238; y += 8) line(g, [sd * 132 - 3, y, sd * 132 + 3, y], '#ffb0a0', 1.5); } });
    // крыша‑спойлер
    g.beginPath(); g.moveTo(-158, -340); g.quadraticCurveTo(0, -352, 158, -340); g.lineTo(150, -322); g.quadraticCurveTo(0, -330, -150, -322); g.closePath(); fs(g, bodyV(g, car.roofColor, -352, -322), INK, 3);
    rr(g, -140, -324, 280, 10, 4); fs(g, '#1d1f24', INK, 2);
    for (let x = -100; x <= 100; x += 25) { ell(g, x, -318, 4, 2); g.fillStyle = '#9aa'; g.fill(); }
    rr(g, -44, -348, 88, 8, 3); fs(g, '#ff3b2f', INK, 1.5);
    gloss(g, -110, -346, 90, 4, 0.6);
  }

  // ---------- Роял ----------
  function royal(g, car, drv) {
    const B = car.body;
    tireRear(g, -116, 0, 58, 74); tireRear(g, 116, 0, 58, 74);
    [-1, 1].forEach(sd => { g.beginPath(); g.arc(sd * 116, -48, 50, Math.PI, Math.PI * 2); g.lineWidth = 16; g.strokeStyle = '#1b1c20'; g.stroke(); });
    rr(g, -150, -190, 300, 110, 14); fs(g, bodyV(g, B, -190, -80), INK, 3); gloss(g, -120, -184, 160, 6, 0.6);
    rr(g, -154, -96, 308, 32, 10); fs(g, lg(g, 0, -96, 0, -64, ['#2a2b30', '#111215']), INK, 2.5);
    plate(g, -92, 62);
    [-1, 1].forEach(sd => { rr(g, sd * 126 - 22, -176, 44, 12, 5); fs(g, '#ff3b2f', INK, 1.8); line(g, [sd * 126 - 16, -170, sd * 126 + 16, -170], '#ffc0b0', 2);
      ell(g, sd * 72, -130, 26, 26); fs(g, '#1b1c20', INK, 2.5); g.save(); g.shadowColor = car.neon; g.shadowBlur = 16; ell(g, sd * 72, -130, 19, 19); g.strokeStyle = car.neon; g.lineWidth = 6; g.stroke(); g.restore();
      ell(g, sd * 72, -130, 10, 10); fs(g, '#333', INK, 1.5); });
    CarSide.crown(g, 0, -138, 8, '#d9d9d9');
    // два капитанских кресла
    [-1, 1].forEach(sd => { rr(g, sd * 58 - 50, -292, 100, 104, 18); fs(g, lg(g, 0, -292, 0, -188, ['#2e3138', '#15171b']), INK, 2.5);
      g.save(); rr(g, sd * 58 - 50, -292, 100, 104, 18); g.clip(); g.strokeStyle = '#3d414a'; g.lineWidth = 1.5;
      for (let x = -80; x < 100; x += 14) { g.beginPath(); g.moveTo(sd * 58 + x - 50, -292); g.lineTo(sd * 58 + x + 50, -188); g.stroke(); g.beginPath(); g.moveTo(sd * 58 + x + 50, -292); g.lineTo(sd * 58 + x - 50, -188); g.stroke(); } g.restore();
      CarSide.crown(g, sd * 58, -268, 7, '#ededed');
      rr(g, sd * 112 - 8, -230, 16, 40, 6); fs(g, '#f1f1f1', INK, 2); });
    People.back(g, drv, -58, -292, 0.8);
    [-1, 1].forEach(sd => tube(g, [sd * 130, -186, sd * 134, -318], '#e9ecef', 7));
    roofSlab(g, -342, 164, car.roofColor, '#111', 20);
    for (let x = -130; x <= 130; x += 20) { ell(g, x, -318, 3, 1.6); g.fillStyle = car.neon; g.fill(); }
  }

  // ---------- Микрокар ----------
  function micro(g, car, drv) {
    tireRear(g, -104, 0, 54, 66, false); tireRear(g, 104, 0, 54, 66, false);
    // кузов
    g.beginPath(); g.moveTo(-128, -84); g.bezierCurveTo(-136, -200, -124, -290, -96, -318); g.quadraticCurveTo(0, -336, 96, -318); g.bezierCurveTo(124, -290, 136, -200, 128, -84); g.closePath();
    fs(g, bodyH(g, car.body, -136, 136), INK, 3);
    gloss(g, -100, -300, 40, 120, 0.12); gloss(g, -60, -326, 120, 6, 0.35);
    // заднее стекло
    rr(g, -84, -306, 168, 70, 16); fs(g, lg(g, 0, -306, 0, -236, ['#3a4658', '#0f131a']), INK, 2.5);
    g.save(); rr(g, -84, -306, 168, 70, 16); g.clip(); People.back(g, drv, -30, -238, 0.72); g.fillStyle = 'rgba(140,160,190,.25)'; g.fillRect(-84, -306, 168, 70); g.restore();
    // крышка багажника с ручкой
    rr(g, -92, -228, 184, 92, 12); fs(g, lg(g, 0, -228, 0, -136, ['#1b1c20', '#0c0d10']), '#000', 2);
    rr(g, -24, -170, 48, 12, 4); fs(g, '#050506', '#000', 1.5);
    // вертикальные LED фонари
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 104, -296); g.quadraticCurveTo(sd * 124, -250, sd * 118, -182); g.lineTo(sd * 108, -186); g.quadraticCurveTo(sd * 110, -250, sd * 96, -290); g.closePath();
      fs(g, lg(g, 0, -296, 0, -182, ['#ff6a3c', '#c41d12']), INK, 2); line(g, [sd * 108, -284, sd * 112, -196], '#ffd0a8', 2.5); });
    // большой матовый бампер
    g.beginPath(); g.moveTo(-152, -48); g.lineTo(-150, -130); g.quadraticCurveTo(-148, -146, -128, -146); g.lineTo(128, -146); g.quadraticCurveTo(148, -146, 150, -130); g.lineTo(152, -48); g.closePath();
    fs(g, lg(g, 0, -146, 0, -48, ['#3a3b40', '#232428', '#1a1b1e']), INK, 3);
    [-1, 1].forEach(sd => { rr(g, sd * 112 - 5, -112, 10, 26, 3); fs(g, '#d62b20', INK, 1.2); ell(g, sd * 60, -70, 4, 4); g.fillStyle = '#111'; g.fill(); });
    // номер ТРОЙКА
    rr(g, -46, -128, 92, 30, 4); fs(g, '#0d0d0f', '#ddd', 2);
    g.fillStyle = '#eee'; for (let i = -1; i <= 1; i++) { ell(g, i * 9, -118, 4.5, 5); g.fill(); } g.font = 'bold 10px serif'; g.textAlign = 'center'; g.fillText('TROЙKA', 0, -102);
  }

  // ---------- Ретро шампань ----------
  function retro(g, car, drv) {
    const B = car.body;
    tireRear(g, -108, 0, 50, 66, false); tireRear(g, 108, 0, 50, 66, false);
    // выпуклые крылья
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 70, -76); g.bezierCurveTo(sd * 74, -160, sd * 120, -190, sd * 150, -150); g.bezierCurveTo(sd * 160, -120, sd * 154, -90, sd * 140, -76); g.closePath();
      fs(g, K.rg(g, sd * 110, -150, 4, 90, [shade(B, 45), B, shade(B, -35)]), INK, 2.5);
      // круглые «С»‑фонари
      ell(g, sd * 116, -128, 18, 18); fs(g, '#d9dcdf', INK, 2); ell(g, sd * 116, -128, 12, 12); fs(g, '#fff', INK, 1.5);
      g.beginPath(); g.arc(sd * 116, -128, 9, 0.6, Math.PI * 2 - 0.6); g.strokeStyle = '#e0342a'; g.lineWidth = 3.5; g.stroke(); });
    // центр кузова и подножка с планками
    rr(g, -76, -170, 152, 90, 10); fs(g, bodyV(g, B, -170, -80), INK, 2.5);
    rr(g, -72, -82, 144, 26, 6); fs(g, '#1b1c20', INK, 2.5); for (let x = -52; x <= 52; x += 26) rr(g, x - 6, -78, 12, 18, 2), g.fillStyle = '#c9b48d', g.fill();
    // держатель гольф‑сумок
    rr(g, -100, -206, 200, 22, 8); fs(g, lg(g, 0, -206, 0, -184, ['#f1f2f4', '#a2a6ad']), INK, 2);
    [-1, 1].forEach(sd => { ell(g, sd * 52, -196, 22, 12); fs(g, '#cfd2d6', INK, 2); ell(g, sd * 52, -196, 12, 6); fs(g, '#555', INK, 1.5); line(g, [sd * 52, -184, sd * 52, -170], '#333', 3); });
    // коричневая спинка
    rr(g, -92, -276, 184, 70, 16); fs(g, bodyV(g, car.seats, -276, -206), INK, 2.5); line(g, [0, -272, 0, -210], shade(car.seats, -30), 2);
    People.back(g, drv, -36, -270, 0.82);
    // серебряные стойки + сложенный верх
    [-1, 1].forEach(sd => tube(g, [sd * 108, -190, sd * 110, -318], '#cfd3d8', 9));
    g.beginPath(); g.moveTo(-130, -328); g.quadraticCurveTo(0, -344, 130, -328); g.lineTo(118, -300); g.quadraticCurveTo(0, -310, -118, -300); g.closePath(); fs(g, '#26272b', INK, 3);
    g.beginPath(); g.moveTo(-60, -304); g.quadraticCurveTo(-40, -272, -10, -262); g.lineTo(20, -270); g.quadraticCurveTo(0, -290, 10, -306); g.closePath(); fs(g, '#1d1e22', INK, 2);
    line(g, [-120, -318, 120, -318], '#cfd3d8', 6);
  }

  const DRAW = {
    classic: (g, c, d) => classic(g, c, d, { lift: true }), bordeaux: (g, c, d) => classic(g, c, d, { rectLight: true }),
    graphite: (g, c, d) => classic(g, c, d, { rectLight: true }),
    shuttle: (g, c, d) => modern(g, c, d, {}), evo: (g, c, d) => modern(g, c, d, { cargo: true }), royal, micro, retro, van: (g, c, d) => Van.rear(g, c, d),
  };

  // s — поворот −1..1: сдвиг верха + видимая боковина + выглядывающее переднее колесо
  function frame(car, drv, s = 0, w = 384, h = 380) {
    const [c, g] = K.mk(w, h); g.scale(w / 384, h / 380); g.translate(192, 374);
    K.shadow(g, 0, -4, 172, 14);
    if (s) { const sd = -Math.sign(s), a = Math.abs(s);
      tireRear(g, sd * (90 + a * 30), -14, 40 + a * 8, 54);
      g.beginPath(); g.moveTo(sd * 140, -70); g.lineTo(sd * (140 + a * 26), -66); g.lineTo(sd * (138 + a * 28) + s * 12, -200); g.lineTo(sd * 134 + s * 10, -206); g.closePath();
      fs(g, shade(car.body, -45), INK, 2.5); }
    g.transform(1, 0, -s * 0.07, 1, 0, 0);
    (DRAW[car.id] || DRAW.classic)(g, car, drv);
    return c;
  }
  return { frame };
})();
