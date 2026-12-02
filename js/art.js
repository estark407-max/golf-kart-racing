// ===== Процедурная мультяшная графика =====
const Art = (() => {
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function shade(hex, amt) {
    let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16); let r = (n >> 16) + amt, gg = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); gg = Math.max(0, Math.min(255, gg)); b = Math.max(0, Math.min(255, b));
    return '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
  }
  function fillStroke(g, fill, stroke = '#111', lw = 3) { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
  function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2); }
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ---------- Водитель со спины ----------
  function driverBack(g, d, x, y, sc = 1) {
    g.save(); g.translate(x, y); g.scale(sc, sc);
    // плечи
    rr(g, -30, -6, 60, 34, 14); fillStroke(g, d.shirt);
    if (d.collar) { g.beginPath(); g.moveTo(-12, -6); g.lineTo(0, 2); g.lineTo(12, -6); fillStroke(g, shade(d.shirt, 25), '#111', 2); }
    if (d.logo) { g.fillStyle = '#ddd'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('3', 0, 16); }
    // шея
    rr(g, -8, -14, 16, 12, 4); fillStroke(g, shade(d.skin, -20), '#111', 2);
    // борода видна по бокам/снизу
    if (d.beard && d.beardLen > 0.6) { ell(g, 0, -6, 17, 12); fillStroke(g, d.beard, '#111', 2); }
    // голова
    ell(g, 0, -30, 17, 20); fillStroke(g, d.skin);
    if (d.beard) { g.beginPath(); g.moveTo(-16, -26); g.quadraticCurveTo(-14, -10, 0, -8); g.quadraticCurveTo(14, -10, 16, -26);
      g.lineTo(13, -20); g.quadraticCurveTo(0, -14, -13, -20); g.closePath(); g.fillStyle = d.beard; g.fill(); }
    // уши
    ell(g, -17, -29, 4, 6); fillStroke(g, d.skin, '#111', 2); ell(g, 17, -29, 4, 6); fillStroke(g, d.skin, '#111', 2);
    if (d.hair) { g.beginPath(); g.ellipse(0, -32, 17.5, 19, 0, Math.PI * 1.02, Math.PI * 1.98 + 0.5); g.lineTo(15, -22); g.quadraticCurveTo(0, -18, -15, -22);
      g.closePath(); g.fillStyle = d.hair; g.fill(); g.lineWidth = 2; g.strokeStyle = '#111'; g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -6, -42, 6, 3.5); g.fill(); } // блеск лысины
    if (d.ponytail) { g.beginPath(); g.moveTo(-4, -26); g.quadraticCurveTo(-10, -2, 4, 6); g.quadraticCurveTo(10, -6, 4, -26); fillStroke(g, d.hair, '#111', 2); }
    if (d.cap) { g.beginPath(); g.ellipse(0, -36, 18, 14, 0, Math.PI, 0); g.closePath(); fillStroke(g, d.cap); rr(g, -18, -38, 36, 6, 3); fillStroke(g, shade(d.cap, -30), '#111', 2); }
    if (d.glasses) { g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-17, -30); g.lineTo(17, -30); g.stroke(); }
    g.restore();
  }

  // ---------- Портрет водителя (анфас) ----------
  function driverFace(g, d, cx, cy, sc = 1) {
    g.save(); g.translate(cx, cy); g.scale(sc, sc);
    // тело
    g.beginPath(); g.moveTo(-70, 110); g.quadraticCurveTo(-66, 46, -22, 40); g.lineTo(22, 40); g.quadraticCurveTo(66, 46, 70, 110); g.closePath(); fillStroke(g, d.shirt);
    if (d.collar) { g.beginPath(); g.moveTo(-22, 40); g.lineTo(-4, 62); g.lineTo(-14, 70); g.lineTo(-28, 44); fillStroke(g, shade(d.shirt, 20), '#111', 2.5);
      g.beginPath(); g.moveTo(22, 40); g.lineTo(4, 62); g.lineTo(14, 70); g.lineTo(28, 44); fillStroke(g, shade(d.shirt, 20), '#111', 2.5); }
    if (d.logo) { // три лошадиные головы — стилизованно кружками
      g.fillStyle = '#e8e8e8'; for (let i = -1; i <= 1; i++) { ell(g, 34 + i * 9, 72, 5, 6); g.fill(); }
      g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('ТРОЙКА', 34, 89); }
    if (d.cap === undefined && d.id === 'mech') {}
    // шея
    rr(g, -14, 22, 28, 24, 6); fillStroke(g, shade(d.skin, -18), '#111', 2.5);
    // волосы‑хвост сзади
    if (d.ponytail) { g.beginPath(); g.moveTo(20, -30); g.quadraticCurveTo(62, -10, 44, 40); g.quadraticCurveTo(36, 0, 18, -10); fillStroke(g, d.hair); }
    // уши
    ell(g, -36, -6, 7, 11); fillStroke(g, d.skin, '#111', 2.5); ell(g, 36, -6, 7, 11); fillStroke(g, d.skin, '#111', 2.5);
    // голова
    g.beginPath(); g.ellipse(0, -10, 35, 42, 0, 0, Math.PI * 2); fillStroke(g, d.skin);
    if (!d.hair) { g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -12, -40, 12, 6); g.fill(); }
    // борода
    if (d.beard) {
      const L = d.beardLen; g.beginPath(); g.moveTo(-34, -6); g.quadraticCurveTo(-36, 30 + L * 30, 0, 36 + L * 70); g.quadraticCurveTo(36, 30 + L * 30, 34, -6);
      g.quadraticCurveTo(26, 14, 14, 12); g.quadraticCurveTo(0, 8, -14, 12); g.quadraticCurveTo(-26, 14, -34, -6); fillStroke(g, d.beard, '#111', 2.5);
      if (L > 0.6) { g.strokeStyle = shade(d.beard, 40); g.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 6, 24); g.quadraticCurveTo(i * 7, 60, i * 4, 88); g.stroke(); } }
      g.beginPath(); g.moveTo(-14, 14); g.quadraticCurveTo(0, 6, 14, 14); g.quadraticCurveTo(0, 22, -14, 14); g.fillStyle = shade(d.beard, -10); g.fill();
    }
    if (d.mustache) { g.beginPath(); g.moveTo(-16, 16); g.quadraticCurveTo(0, 6, 16, 16); g.quadraticCurveTo(0, 12, -16, 16); fillStroke(g, d.mustache, '#111', 2); }
    // рот
    g.strokeStyle = '#5a2a20'; g.lineWidth = 3; g.beginPath();
    if (d.eyes === 'big') { ell(g, 0, 20, 5, 3); g.fillStyle = '#5a2a20'; g.fill(); } else { g.moveTo(-9, 20); g.quadraticCurveTo(0, 25, 9, 20); g.stroke(); }
    // нос
    g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(-7, 8, 0, 9); g.strokeStyle = shade(d.skin, -60); g.lineWidth = 2.5; g.stroke();
    // глаза
    const er = d.eyes === 'big' ? 10 : 6.5;
    [-14, 14].forEach(x => { ell(g, x, -12, er, er * (d.eyes === 'big' ? 1 : 0.8)); fillStroke(g, '#fff', '#111', 2);
      ell(g, x, -12, er * 0.5, er * 0.5); g.fillStyle = d.eyes === 'big' ? '#5d8fc4' : '#5b3a26'; g.fill();
      ell(g, x, -12, er * 0.22, er * 0.22); g.fillStyle = '#111'; g.fill(); });
    // брови
    g.strokeStyle = d.brows; g.lineWidth = 4; g.lineCap = 'round';
    const by = d.eyes === 'big' ? -30 : -24;
    g.beginPath(); g.moveTo(-24, by + 2); g.quadraticCurveTo(-14, by - 4, -5, by + 1); g.stroke();
    g.beginPath(); g.moveTo(24, by + 2); g.quadraticCurveTo(14, by - 4, 5, by + 1); g.stroke();
    // причёска
    if (d.hair && !d.cap) {
      g.beginPath(); g.moveTo(-36, -8); g.quadraticCurveTo(-42, -56, 0, -56); g.quadraticCurveTo(40, -58, 36, -8);
      g.quadraticCurveTo(30, -36, 10, -38); g.quadraticCurveTo(-14, -30, -30, -36); g.quadraticCurveTo(-34, -24, -36, -8); fillStroke(g, d.hair);
    }
    if (d.cap) { g.beginPath(); g.moveTo(-37, -18); g.quadraticCurveTo(-38, -60, 0, -60); g.quadraticCurveTo(38, -60, 37, -18); g.closePath(); fillStroke(g, d.cap);
      g.beginPath(); g.moveTo(-38, -20); g.quadraticCurveTo(0, -34, 46, -18); g.quadraticCurveTo(0, -12, -38, -20); fillStroke(g, shade(d.cap, -35)); }
    if (d.glasses) { g.lineWidth = 3; g.strokeStyle = '#111'; rr(g, -27, -22, 24, 18, 6); g.stroke(); rr(g, 3, -22, 24, 18, 6); g.stroke(); g.beginPath(); g.moveTo(-3, -14); g.lineTo(3, -14); g.stroke(); }
    g.restore();
  }

  // ---------- Колесо (вид сзади) ----------
  function wheelRear(g, x, y, w, h, car) {
    rr(g, x - w / 2, y - h, w, h, w * 0.35); fillStroke(g, '#1b1b1d');
    g.strokeStyle = '#333'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x - w / 2 + 3, y - h * i / 5); g.lineTo(x + w / 2 - 3, y - h * i / 5); g.stroke(); }
  }

  // ---------- Машина сзади ----------
  function carRear(g, car, drv, s) {
    const k = s * 14;
    g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, 0, -6, 122, 13); g.fill();
    if (car.roof === 'cabin') return microRear(g, car, drv, s);
    // передние колёса выглядывают в повороте
    if (Math.abs(s) > 0.2) { const fx = 70 + Math.abs(k) * 1.3; wheelRear(g, -fx * Math.sign(-s) * -1 + k * 1.6, -20, 28, 36, car); }
    // боковина
    if (s !== 0) { const sd = -Math.sign(s); g.beginPath(); g.moveTo(sd * 94, -60); g.lineTo(sd * (94 + Math.abs(k) * 1.4), -58);
      g.lineTo(sd * (90 + Math.abs(k) * 1.6) + k, -124); g.lineTo(sd * 88 + k * 0.4, -126); g.closePath(); fillStroke(g, shade(car.body, -40)); }
    wheelRear(g, -82, -2, 42, 56, car); wheelRear(g, 82, -2, 42, 56, car);
    // подножка
    rr(g, -106, -66, 212, 22, 6); fillStroke(g, car.trim);
    g.strokeStyle = '#444'; g.lineWidth = 1.5; for (let i = -96; i < 100; i += 12) { g.beginPath(); g.moveTo(i, -62); g.lineTo(i + 6, -48); g.stroke(); }
    // кузов
    g.beginPath(); g.moveTo(-96, -64); g.lineTo(96, -64); g.quadraticCurveTo(100, -100, 90 + k * 0.4, -126);
    g.lineTo(-90 + k * 0.4, -126); g.quadraticCurveTo(-100, -100, -96, -64); g.closePath(); fillStroke(g, car.body);
    g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, -80 + k * 0.3, -120, 160, 8, 4); g.fill();
    // фонари
    if (car.tail === 'round') { [-72, 72].forEach(x => { ell(g, x + k * 0.2, -96, 11, 9); fillStroke(g, '#e23b2e'); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, x - 3 + k * 0.2, -99, 4, 3); g.fill(); }); }
    else { const big = car.tail === 'ledbig'; [-1, 1].forEach(sd => { rr(g, sd * 88 - (sd > 0 ? 14 : 0) + k * 0.3, big ? -124 : -112, 14, big ? 52 : 36, 5); fillStroke(g, '#ff3b2f');
      g.fillStyle = '#ffd0c8'; rr(g, sd * 88 - (sd > 0 ? 10 : -4) + k * 0.3, big ? -118 : -106, 4, big ? 40 : 24, 2); g.fill(); }); }
    // номер‑плашка без надписей
    rr(g, -24 + k * 0.2, -92, 48, 18, 3); fillStroke(g, '#f4f4f4', '#111', 2);
    // стойки крыши
    const postC = car.roof === 'arch' ? car.roofColor : (car.roof === 'hoops' ? '#c9ccd1' : '#1b1b1d');
    const pw = car.roof === 'arch' ? 16 : 7;
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 76 - pw / 2 + k * 0.4, -124); g.lineTo(sd * 80 - pw / 2 + k, -198); g.lineTo(sd * 80 + pw / 2 + k, -198); g.lineTo(sd * 76 + pw / 2 + k * 0.4, -124); g.closePath(); fillStroke(g, postC, '#111', 2.5); });
    // водитель (левый руль)
    // пассажирское место / спинка переднего ряда
    rr(g, 12 + k * 0.7, -156, 52, 28, 10); fillStroke(g, car.seats, '#111', 2.5);
    driverBack(g, drv, -34 + k * 0.8, -146, 1.3);
    // задняя часть: сиденье лицом назад / багажник
    if (car.trunk) { rr(g, -78 + k * 0.5, -150, 156, 70, 12); fillStroke(g, '#1d1e22'); rr(g, -70 + k * 0.5, -142, 140, 10, 5); g.fillStyle = '#333'; g.fill();
      g.fillStyle = '#fff'; rr(g, -8 + k * 0.5, -112, 16, 6, 3); g.fill(); }
    else if (car.rows >= 2) {
      rr(g, -76 + k * 0.5, -150, 152, 30, 9); fillStroke(g, car.seats);
      if (car.seats2) { g.fillStyle = car.seats2; rr(g, -8 + k * 0.5, -150, 16, 30, 4); g.fill(); }
      if (car.quilt) { g.save(); rr(g, -76 + k * 0.5, -150, 152, 30, 9); g.clip(); g.strokeStyle = shade(car.seats, -35); g.lineWidth = 1.5;
        for (let i = -90; i < 90; i += 10) { g.beginPath(); g.moveTo(i + k * 0.5, -150); g.lineTo(i + 30 + k * 0.5, -120); g.stroke(); g.beginPath(); g.moveTo(i + 30 + k * 0.5, -150); g.lineTo(i + k * 0.5, -120); g.stroke(); } g.restore(); }
      rr(g, -84 + k * 0.4, -124, 168, 18, 7); fillStroke(g, shade(car.seats, -15));
      if (car.neon) { [-1, 1].forEach(sd => { ell(g, sd * 60 + k * 0.4, -86, 14, 14); fillStroke(g, '#222'); g.strokeStyle = car.neon; g.lineWidth = 4; ell(g, sd * 60 + k * 0.4, -86, 10, 10); g.stroke(); }); }
      if (car.rearRack) { g.strokeStyle = '#1b1b1d'; g.lineWidth = 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-14 + k * 0.4, -60); g.lineTo(-14 + k * 0.5, -150); g.quadraticCurveTo(0 + k * 0.5, -160, 14 + k * 0.5, -150); g.lineTo(14 + k * 0.4, -60); g.stroke();
        [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 98, -64); g.lineTo(sd * 98 + k * 0.4, -130); g.lineTo(sd * 84 + k * 0.5, -136); g.stroke(); }); }
    } else { rr(g, -70 + k * 0.5, -132, 140, 18, 8); fillStroke(g, shade(car.body, -15)); }
    // крыша
    if (car.roof === 'hoops') { g.strokeStyle = '#d0d3d8'; g.lineWidth = 8; g.beginPath(); g.moveTo(-80 + k, -196); g.quadraticCurveTo(k, -226, 80 + k, -196); g.stroke();
      rr(g, -70 + k, -214, 140, 14, 6); fillStroke(g, car.roofColor); }
    else {
      g.beginPath(); g.moveTo(-112 + k, -200); g.lineTo(112 + k, -200); g.lineTo(104 + k, -216); g.lineTo(-104 + k, -216); g.closePath(); fillStroke(g, car.roofColor);
      rr(g, -112 + k, -204, 224, 10, 4); fillStroke(g, car.roofUnder, '#111', 2);
      if (car.roof === 'arch') { rr(g, -30 + k, -214, 60, 6, 3); g.fillStyle = '#e33'; g.fill(); }
    }
  }

  function microRear(g, car, drv, s) {
    const k = s * 12;
    wheelRear(g, -76, -2, 40, 52, car); wheelRear(g, 76, -2, 40, 52, car);
    // крылья‑арки
    rr(g, -104, -90, 208, 44, 16); fillStroke(g, '#2a2b2f');
    // кабина
    g.beginPath(); g.moveTo(-90, -70); g.lineTo(90, -70); g.quadraticCurveTo(96, -150, 76 + k, -196); g.quadraticCurveTo(k, -210, -76 + k, -196); g.quadraticCurveTo(-96, -150, -90, -70); g.closePath();
    fillStroke(g, car.body); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, -70 + k, -186, 30, 70, 12); g.fill();
    // заднее стекло
    rr(g, -60 + k * 0.9, -186, 120, 46, 12); fillStroke(g, '#14161b');
    driverBack(g, drv, -20 + k, -150, 0.8);
    g.fillStyle = 'rgba(120,140,170,.25)'; rr(g, -60 + k * 0.9, -186, 120, 46, 12); g.fill();
    // дверь багажника
    rr(g, -50 + k * 0.5, -134, 100, 46, 8); fillStroke(g, '#1a1b20', '#000', 2); rr(g, -14 + k * 0.5, -112, 28, 6, 3); g.fillStyle = '#000'; g.fill();
    [-1, 1].forEach(sd => { rr(g, sd * 80 - 6 + k * 0.4, -176, 12, 54, 5); fillStroke(g, '#ff3b2f'); g.fillStyle = '#ffb199'; rr(g, sd * 80 - 2 + k * 0.4, -168, 4, 38, 2); g.fill(); });
    rr(g, -28, -84, 56, 18, 3); fillStroke(g, '#f4f4f4', '#111', 2);
  }

  // ---------- Машина сбоку (меню) ----------
  function wheelSide(g, x, y, r, car) {
    ell(g, x, y, r, r); fillStroke(g, '#1b1b1d');
    ell(g, x, y, r * 0.62, r * 0.62); fillStroke(g, car.rim, '#111', 2);
    g.strokeStyle = shade(car.rim, -60); g.lineWidth = car.wheels === 'chrome' ? 2 : 4;
    const n = car.wheels === 'chrome' ? 16 : car.wheels === 'steel' ? 0 : 6;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.15, y + Math.sin(a) * r * 0.15); g.lineTo(x + Math.cos(a + 0.3) * r * 0.58, y + Math.sin(a + 0.3) * r * 0.58); g.stroke(); }
    if (car.wheels === 'steel') { ell(g, x, y, r * 0.3, r * 0.3); g.fillStyle = shade(car.rim, -40); g.fill(); }
    ell(g, x, y, r * 0.13, r * 0.13); g.fillStyle = car.hub || '#555'; g.fill();
  }

  function carSide(g, car, drv) {
    // координаты: 0..360 x 0..220, пол y=190
    const FY = 186, R = car.wheels === 'chrome' ? 30 : 26, X1 = 78, X2 = car.rows >= 3 ? 292 : 270;
    g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, 185, FY + 26, 150, 9); g.fill();
    if (car.roof === 'cabin') {
      g.beginPath(); g.moveTo(40, FY - 4); g.quadraticCurveTo(30, FY - 60, 70, FY - 76); g.lineTo(120, FY - 150); g.quadraticCurveTo(200, FY - 176, 270, FY - 150);
      g.quadraticCurveTo(300, FY - 100, 300, FY - 4); g.closePath(); fillStroke(g, car.body);
      g.beginPath(); g.moveTo(118, FY - 140); g.quadraticCurveTo(200, FY - 164, 262, FY - 140); g.lineTo(262, FY - 84); g.lineTo(100, FY - 84); g.closePath(); fillStroke(g, '#2a3442');
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(130, FY - 136); g.lineTo(170, FY - 146); g.lineTo(140, FY - 90); g.lineTo(112, FY - 90); g.fill();
      g.save(); g.beginPath(); g.moveTo(118, FY - 140); g.quadraticCurveTo(200, FY - 164, 262, FY - 140); g.lineTo(262, FY - 84); g.lineTo(100, FY - 84); g.closePath(); g.clip();
      driverFaceSide(g, drv, 190, FY - 96, 0.7); g.restore();
      g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(180, FY - 84); g.lineTo(180, FY - 8); g.stroke();
      rr(g, 30, FY - 40, 40, 30, 12); fillStroke(g, '#2a2b2f'); rr(g, 270, FY - 40, 40, 30, 12); fillStroke(g, '#2a2b2f');
      rr(g, 44, FY - 76, 30, 12, 5); fillStroke(g, '#f1f1f1');
      wheelSide(g, 82, FY, R, car); wheelSide(g, 272, FY, R, car); return;
    }
    // пол/рама
    rr(g, 40, FY - 18, X2 - 10, 14, 5); fillStroke(g, car.trim);
    // нос
    g.beginPath(); g.moveTo(36, FY - 10); g.quadraticCurveTo(22, FY - 70, 70, FY - 84); g.lineTo(112, FY - 84); g.quadraticCurveTo(124, FY - 50, 118, FY - 18); g.lineTo(40, FY - 14); g.closePath(); fillStroke(g, car.body);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(70, FY - 70, 26, 6, -0.2, 0, Math.PI * 2); g.fill();
    rr(g, 30, FY - 58, 18, 10, 4); fillStroke(g, '#fff6c8', '#111', 2);
    if (car.crown) { g.fillStyle = '#f5d76e'; g.beginPath(); g.moveTo(28, FY - 40); g.lineTo(32, FY - 50); g.lineTo(36, FY - 44); g.lineTo(40, FY - 52); g.lineTo(44, FY - 44); g.lineTo(48, FY - 50); g.lineTo(50, FY - 40); g.closePath(); g.fill(); g.stroke(); }
    // зад
    const RX = X2 + 34;
    g.beginPath(); g.moveTo(X2 - 50, FY - 18); g.lineTo(X2 - 50, FY - 80); g.lineTo(RX - 8, FY - 80); g.quadraticCurveTo(RX + 4, FY - 50, RX, FY - 14); g.closePath(); fillStroke(g, car.body);
    if (car.trunk) { rr(g, X2 - 20, FY - 120, 66, 70, 10); fillStroke(g, '#1d1e22'); }
    // сиденья
    const rowsX = car.rows === 1 ? [160] : car.rows === 2 ? [150, 232] : [140, 210, 262];
    rowsX.forEach((sx, i) => {
      rr(g, sx - 30, FY - 72, 64, 52, 6); fillStroke(g, car.trim);
      rr(g, sx - 34, FY - 86, 66, 16, 6); fillStroke(g, car.seats);
      const back = (i === rowsX.length - 1 && car.rows >= 3) ? -1 : 1;
      rr(g, sx + (back > 0 ? 18 : -34), FY - 132, 16, 48, 6); fillStroke(g, car.seats);
      if (car.quilt) { g.strokeStyle = shade(car.seats, -35); g.lineWidth = 1.2; for (let y = FY - 128; y < FY - 88; y += 8) { g.beginPath(); g.moveTo(sx + (back > 0 ? 18 : -34), y); g.lineTo(sx + (back > 0 ? 34 : -18), y + 6); g.stroke(); } }
      if (car.neon) { ell(g, sx, FY - 46, 13, 13); fillStroke(g, '#222'); g.strokeStyle = car.neon; g.lineWidth = 4; ell(g, sx, FY - 46, 9, 9); g.stroke(); }
    });
    // водитель
    driverFaceSide(g, drv, rowsX[0] + 4, FY - 104, 0.62);
    // руль
    g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(104, FY - 76); g.lineTo(118, FY - 112); g.stroke(); g.lineWidth = 6; g.beginPath(); g.ellipse(120, FY - 116, 6, 16, 0.5, 0, Math.PI * 2); g.stroke();
    // стойки и крыша
    const roofL = 96, roofR = car.rows >= 3 ? RX + 8 : RX;
    if (car.roof === 'hoops') {
      g.strokeStyle = '#cfd2d7'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(48, FY - 70); g.quadraticCurveTo(70, FY - 196, 170, FY - 186); g.lineTo(240, FY - 186); g.stroke();
      g.beginPath(); g.moveTo(226, FY - 84); g.lineTo(240, FY - 186); g.stroke();
      g.fillStyle = 'rgba(200,220,240,.35)'; g.beginPath(); g.moveTo(56, FY - 76); g.quadraticCurveTo(74, FY - 186, 160, FY - 180); g.lineTo(118, FY - 84); g.closePath(); g.fill();
    } else {
      const pc = car.roof === 'arch' ? car.roofColor : '#1b1b1d';
      g.strokeStyle = '#111'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(96, FY - 82); g.lineTo(118, FY - 184); g.stroke(); g.strokeStyle = pc; g.lineWidth = 5; g.stroke();
      g.fillStyle = 'rgba(190,215,240,.35)'; g.beginPath(); g.moveTo(98, FY - 86); g.lineTo(118, FY - 182); g.lineTo(124, FY - 182); g.lineTo(108, FY - 86); g.fill();
      if (car.roof === 'arch') {
        g.beginPath(); g.moveTo(roofR - 30, FY - 80); g.lineTo(roofR - 36, FY - 186); g.lineTo(roofR - 2, FY - 190); g.quadraticCurveTo(roofR + 12, FY - 130, roofR - 8, FY - 80); g.closePath(); fillStroke(g, car.roofColor);
      } else { g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.moveTo(roofR - 30, FY - 82); g.lineTo(roofR - 24, FY - 184); g.stroke(); }
      rr(g, roofL + 12, FY - 196, roofR - roofL - 4, 14, 6); fillStroke(g, car.roofColor);
      rr(g, roofL + 16, FY - 186, roofR - roofL - 12, 5, 2); g.fillStyle = car.roofUnder; g.fill();
    }
    wheelSide(g, X1, FY, R, car); wheelSide(g, X2, FY, R, car);
    // тень арки
    g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(X1, FY, R + 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }

  function driverFaceSide(g, d, x, y, sc) {
    g.save(); g.translate(x, y); g.scale(sc, sc);
    rr(g, -26, 0, 46, 60, 16); fillStroke(g, d.shirt);
    if (d.beard && d.beardLen > 0.6) { g.beginPath(); g.moveTo(-24, -10); g.quadraticCurveTo(-34, 50, -16, 60); g.quadraticCurveTo(-6, 30, -2, -4); fillStroke(g, d.beard); }
    ell(g, -4, -24, 24, 27); fillStroke(g, d.skin);
    ell(g, -26, -18, 7, 6); fillStroke(g, d.skin, '#111', 2); // нос
    if (d.beard) { g.beginPath(); g.moveTo(-26, -8); g.quadraticCurveTo(-26 - d.beardLen * 12, 14 + d.beardLen * 30, -6, 8 + d.beardLen * 20); g.quadraticCurveTo(10, -4, 12, -18); g.quadraticCurveTo(-6, -6, -26, -8); fillStroke(g, d.beard, '#111', 2); }
    if (d.mustache) { rr(g, -28, -10, 14, 5, 2); g.fillStyle = d.mustache; g.fill(); }
    ell(g, -16, -30, d.eyes === 'big' ? 6 : 4, d.eyes === 'big' ? 6 : 4); fillStroke(g, '#fff', '#111', 1.5); ell(g, -18, -30, 2.2, 2.2); g.fillStyle = '#111'; g.fill();
    ell(g, 8, -24, 5, 7); fillStroke(g, d.skin, '#111', 2);
    if (d.hair && !d.cap) { g.beginPath(); g.ellipse(-2, -32, 25, 20, 0, Math.PI, Math.PI * 2); g.lineTo(20, -18); g.quadraticCurveTo(8, -30, -14, -36); g.closePath(); fillStroke(g, d.hair, '#111', 2); }
    if (!d.hair) { g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 0, -44, 8, 4); g.fill(); }
    if (d.ponytail) { g.beginPath(); g.moveTo(18, -34); g.quadraticCurveTo(42, -20, 30, 6); g.quadraticCurveTo(26, -14, 14, -22); fillStroke(g, d.hair, '#111', 2); }
    if (d.cap) { g.beginPath(); g.ellipse(-2, -34, 26, 18, 0, Math.PI, Math.PI * 2); g.closePath(); fillStroke(g, d.cap); rr(g, -44, -38, 30, 6, 3); fillStroke(g, shade(d.cap, -30), '#111', 2); }
    if (d.glasses) { g.strokeStyle = '#111'; g.lineWidth = 3; rr(g, -26, -36, 18, 12, 4); g.stroke(); g.beginPath(); g.moveTo(-8, -30); g.lineTo(8, -28); g.stroke(); }
    g.restore();
  }

  // ---------- Препятствия и декор (рисуются на холсте, origin = низ‑центр) ----------
  const PROPS = {
    battery: { w: 150, h: 120, draw(g) {
      rr(g, -66, -100, 132, 96, 10); fillStroke(g, '#1f6fd1'); rr(g, -66, -100, 132, 26, 10); fillStroke(g, '#20252d');
      rr(g, -46, -114, 22, 16, 4); fillStroke(g, '#d33'); rr(g, 24, -114, 22, 16, 4); fillStroke(g, '#333');
      g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('+', -35, -78); g.fillText('−', 35, -78);
      g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(6, -66); g.lineTo(-16, -34); g.lineTo(0, -34); g.lineTo(-8, -10); g.lineTo(18, -44); g.lineTo(2, -44); g.closePath(); g.fill(); g.stroke(); } },
    pallet: { w: 190, h: 150, draw(g) {
      for (let i = 0; i < 3; i++) { rr(g, -88, -22 - i * 4, 176, 8, 2); fillStroke(g, '#c99a5b', '#5a3d1a', 2); }
      [-80, -8, 64].forEach(x => { rr(g, x, -18, 18, 16, 2); fillStroke(g, '#b5874c', '#5a3d1a', 2); });
      rr(g, -88, -8, 176, 8, 2); fillStroke(g, '#c99a5b', '#5a3d1a', 2);
      rr(g, -78, -96, 74, 62, 4); fillStroke(g, '#c8a06a', '#5a3d1a'); rr(g, 2, -84, 76, 50, 4); fillStroke(g, '#d4ad76', '#5a3d1a'); rr(g, -46, -142, 80, 48, 4); fillStroke(g, '#bf955e', '#5a3d1a');
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; [[-41, -96, -34], [40, -84, -34], [-6, -142, -94]].forEach(([x, a, b]) => { g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); }); } },
    scrubber: { w: 200, h: 240, draw(g) { scrubber(g); } },
    scrubberParked: { w: 200, h: 240, side: true, draw(g) { scrubber(g); } },
    rack: { w: 260, h: 420, side: true, draw(g) {
      g.strokeStyle = '#d34a2b'; g.lineWidth = 12; [-120, 120].forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -410); g.stroke(); });
      for (let y = -20; y > -420; y -= 130) { rr(g, -126, y - 10, 252, 14, 2); fillStroke(g, '#e8792f'); }
      [[-100, -34, 80, 60], [0, -34, 90, 70], [-90, -164, 100, 80], [20, -164, 70, 50], [-60, -294, 120, 70]].forEach(([x, y, w, h]) => { rr(g, x, y - h, w, h, 3); fillStroke(g, '#c9a46c', '#5a3d1a', 2); g.strokeStyle = '#a9844e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w / 2, y - h); g.lineTo(x + w / 2, y); g.stroke(); });
      rr(g, 60, -150, 50, 40, 3); fillStroke(g, '#f2f2f2', '#555', 2); } },
    boxes: { w: 180, h: 160, side: true, draw(g) { PROPS.pallet.draw(g); } },
    banner: { w: 300, h: 260, side: true, draw(g) {
      g.fillStyle = '#333'; g.fillRect(-120, -250, 10, 250); g.fillRect(110, -250, 10, 250);
      rr(g, -140, -250, 280, 110, 8); fillStroke(g, '#c8d92c');
      g.fillStyle = '#1d1d1d'; for (let i = -1; i <= 1; i++) { ell(g, i * 26, -214, 13, 16); g.fill(); g.fillStyle = '#c8d92c'; ell(g, i * 26 + 3, -218, 3, 3); g.fill(); g.fillStyle = '#1d1d1d'; }
      g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('ТРОЙКА', 0, -158); } },
    lamp: { w: 120, h: 440, side: true, draw(g) {
      g.fillStyle = '#3a3d44'; g.fillRect(-6, -420, 12, 420); g.fillRect(-6, -420, 60, 10);
      g.fillStyle = '#fff3b0'; ell(g, 50, -404, 16, 8); g.fill(); g.stroke(); } },
    tree: { w: 260, h: 380, side: true, draw(g) {
      rr(g, -14, -150, 28, 150, 6); fillStroke(g, '#7a5232');
      [[0, -250, 110], [-60, -200, 70], [60, -200, 70], [0, -320, 70]].forEach(([x, y, r]) => { ell(g, x, y, r, r * 0.9); fillStroke(g, '#3f8f3a'); });
      g.fillStyle = 'rgba(255,255,255,.15)'; ell(g, -30, -290, 30, 18); g.fill(); } },
    bush: { w: 200, h: 110, side: true, draw(g) { [[-50, -40, 50], [10, -50, 60], [60, -36, 44]].forEach(([x, y, r]) => { ell(g, x, y, r, r * 0.8); fillStroke(g, '#4c9a3d'); }); } },
    flag: { w: 120, h: 300, side: true, draw(g) {
      g.fillStyle = '#eee'; g.fillRect(-3, -290, 6, 290); g.strokeRect(-3, -290, 6, 290);
      g.beginPath(); g.moveTo(3, -290); g.lineTo(80, -262); g.lineTo(3, -234); g.closePath(); fillStroke(g, '#e74c3c');
      ell(g, 0, -4, 30, 8); g.fillStyle = '#222'; g.fill(); } },
    house: { w: 420, h: 520, side: true, draw(g) {
      rr(g, -200, -500, 400, 500, 4); fillStroke(g, '#c97c5d', '#3a2a22');
      for (let y = -470; y < -60; y += 90) for (let x = -170; x < 170; x += 90) { rr(g, x, y, 56, 60, 3); fillStroke(g, (x + y) % 3 ? '#ffe7a3' : '#3a4c63', '#2a2a2a', 3); }
      rr(g, -40, -90, 80, 90, 3); fillStroke(g, '#5b3d2c'); } },
    van: { w: 420, h: 260, side: true, draw(g) {
      g.beginPath(); g.moveTo(-190, -30); g.lineTo(-190, -200); g.quadraticCurveTo(-180, -236, -120, -236); g.lineTo(120, -236); g.lineTo(160, -150); g.lineTo(200, -130); g.lineTo(200, -30); g.closePath(); fillStroke(g, '#f4f4f4');
      g.beginPath(); g.moveTo(124, -226); g.lineTo(156, -156); g.lineTo(96, -156); g.lineTo(96, -226); g.closePath(); fillStroke(g, '#2a3442');
      rr(g, -170, -190, 240, 34, 14); fillStroke(g, '#2a3a9a', '#111', 2);
      g.fillStyle = '#fff'; g.font = 'bold 19px sans-serif'; g.textAlign = 'center'; g.fillText('ПОЛОМОЕЧНЫЕ МАШИНЫ', -50, -166);
      g.fillStyle = '#2a3a9a'; g.font = 'bold 16px sans-serif'; g.fillText('продажа · аренда · сервис', -50, -128);
      [-120, 130].forEach(x => { ell(g, x, -30, 34, 34); fillStroke(g, '#1b1b1d'); ell(g, x, -30, 18, 18); fillStroke(g, '#bbb', '#111', 2); }); } },
    neonPole: { w: 120, h: 460, side: true, draw(g) {
      g.fillStyle = '#222'; g.fillRect(-5, -440, 10, 440);
      g.shadowColor = '#ff2fa8'; g.shadowBlur = 20; g.strokeStyle = '#ff2fa8'; g.lineWidth = 8; rr(g, -40, -440, 80, 120, 14); g.stroke();
      g.shadowColor = '#2ff3ff'; g.strokeStyle = '#2ff3ff'; g.beginPath(); g.moveTo(-26, -360); g.lineTo(0, -410); g.lineTo(26, -360); g.stroke(); g.shadowBlur = 0; } },
    poop: { w: 90, h: 90, draw(g) {
      [[0, -14, 34, 16], [0, -34, 26, 13], [0, -52, 17, 10]].forEach(([x, y, rx, ry]) => { ell(g, x, y, rx, ry); fillStroke(g, '#7a4a1e', '#3a200a', 3); });
      g.beginPath(); g.moveTo(-6, -60); g.quadraticCurveTo(4, -78, 10, -66); g.lineWidth = 6; g.strokeStyle = '#7a4a1e'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -12, -38, 7, 4); g.fill();
      [-9, 9].forEach(x => { ell(g, x, -30, 6, 7); fillStroke(g, '#fff', '#111', 2); ell(g, x + 1, -29, 2.5, 3); g.fillStyle = '#111'; g.fill(); });
      g.beginPath(); g.arc(0, -20, 8, 0.2, Math.PI - 0.2); g.lineWidth = 3; g.strokeStyle = '#111'; g.stroke(); } },
  };
  function scrubber(g) {
    const { rr: R, ell: E, fs: F, lg: L, line: Ln, tube: T } = K;
    // скребок‑сквиджи сзади
    g.beginPath(); g.moveTo(-84, -6); g.quadraticCurveTo(0, 14, 84, -6); g.lineTo(80, -18); g.quadraticCurveTo(0, 0, -80, -18); g.closePath(); F(g, '#1b1c20');
    [-74, 74].forEach(x => { E(g, x, -12, 7, 7); F(g, '#666'); });
    // колёса
    [-64, 64].forEach(x => { R(g, x - 13, -46, 26, 40, 8); F(g, L(g, x - 13, 0, x + 13, 0, ['#111', '#333', '#111'])); });
    // корпус: синий низ, светло‑серый верх
    R(g, -66, -118, 132, 96, 16); F(g, L(g, 0, -118, 0, -22, ['#3f9be6', '#2a7dc9', '#1d5f9e']));
    R(g, -70, -132, 140, 26, 10); F(g, L(g, 0, -132, 0, -106, ['#f4f6f8', '#c9ced4']));
    Van.logo(g, 0, -78, 0.8);
    E(g, -44, -50, 8, 8); F(g, '#e0342a'); E(g, 44, -50, 8, 8); F(g, '#e0342a');
    // бак/шланг
    T(g, [52, -110, 62, -70, 56, -40], '#222', 4);
    // сиденье и руль
    R(g, -30, -176, 60, 46, 12); F(g, L(g, 0, -176, 0, -130, ['#3a3c42', '#1b1c20']));
    Ln(g, [0, -132, 0, -190], '#222', 6);
    g.save(); g.translate(0, -196); E(g, 0, 0, 22, 6); g.strokeStyle = '#111'; g.lineWidth = 6; g.stroke(); g.restore();
    // жёлтый маячок
    T(g, [34, -132, 36, -206], '#222', 4); E(g, 36, -214, 9, 9); F(g, K.rg(g, 34, -218, 1, 10, ['#fff7b0', '#ffc928', '#c78a00']));
    g.fillStyle = 'rgba(120,200,255,.45)'; E(g, 0, 0, 96, 9); g.fill();
  }

  // ---------- Кэш спрайтов ----------
  const cache = {};
  // кадры машины сзади: из фото‑спрайта (с наклоном при повороте) или нарисованные
  // Кадр машины: холст FW×FH, низ машины на y=FH-6. Все машины одной ширины CAR_W,
  // слишком высокие слегка ужимаются, чтобы влезть по высоте CAR_HMAX.
  const FW = 384, FH = 460, CAR_W = 280, CAR_HMAX = 450;
  function trim(img) {
    const [t, tg] = K.mk(img.width, img.height); tg.drawImage(img, 0, 0);
    const d = tg.getImageData(0, 0, img.width, img.height).data;
    let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 40) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return img;
    const [c, g] = K.mk(x1 - x0 + 1, y1 - y0 + 1); g.drawImage(img, -x0, -y0); return c;
  }
  function photoFrames(src) {
    const img = trim(src);
    const sc = Math.min(CAR_W / img.width, CAR_HMAX / img.height), dw = Math.round(img.width * sc), dh = Math.round(img.height * sc);
    const frames = [-1, -0.5, 0, 0.5, 1].map(s => {
      const [c, g] = K.mk(FW, FH); g.imageSmoothingEnabled = false;
      K.shadow(g, FW / 2, FH - 8, dw * 0.55, 12);
      g.translate(FW / 2, FH - 6); g.transform(1, 0, -s * 0.08, 1, 0, 0); g.rotate(s * 0.035);
      g.drawImage(img, -dw / 2, -dh, dw, dh);
      return c;
    });
    frames.top = (FH - 6 - dh) / FH; // доля пустого места над машиной — для подписи с именем
    return frames;
  }
  function kartFrames(car, drv) {
    const key = car.id + '|' + drv.id; if (cache[key]) return cache[key];
    const sp = Sprites.get(`car_${car.id}_rear`);
    const frames = photoFrames(sp || Sprites.pixelate(CarRear.frame(car, drv, 0), 150));
    return (cache[key] = frames);
  }
  // рабочий в оранжевом жилете: кадр 0/1 — шаг, 'hit' — сбит; L — смотрит влево
  function worker(g, phase, hit) {
    const LEG = '#2b3a55', SK = '#f1c7a3', VEST = '#ff7a1a', REF = '#e8edf2', INKC = '#111';
    g.lineCap = 'round'; g.strokeStyle = INKC;
    const legs = hit ? [[-30, -20], [30, -30]] : phase ? [[-6, 0], [8, 0]] : [[-24, 0], [22, 0]];
    legs.forEach(([fx, fy]) => { g.strokeStyle = INKC; g.lineWidth = 22; g.beginPath(); g.moveTo(0, -92); g.lineTo(fx, fy); g.stroke();
      g.strokeStyle = LEG; g.lineWidth = 16; g.beginPath(); g.moveTo(0, -92); g.lineTo(fx, fy); g.stroke(); rr(g, fx - 12, fy - 8, 24, 10, 4); fillStroke(g, '#1b1b1b', INKC, 2); });
    const arms = hit ? [[-46, -200], [46, -200]] : phase ? [[-30, -104], [30, -104]] : [[-42, -112], [42, -96]];
    arms.forEach(([hx, hy]) => { g.strokeStyle = INKC; g.lineWidth = 18; g.beginPath(); g.moveTo(Math.sign(hx) * 22, -152); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#4a4f58'; g.lineWidth = 12; g.beginPath(); g.moveTo(Math.sign(hx) * 22, -152); g.lineTo(hx, hy); g.stroke(); ell(g, hx, hy, 7, 7); fillStroke(g, SK, INKC, 2); });
    rr(g, -30, -164, 60, 80, 12); fillStroke(g, VEST, INKC, 3);
    g.fillStyle = REF; g.fillRect(-29, -138, 58, 8); g.fillRect(-29, -112, 58, 8); g.fillRect(-14, -163, 7, 26); g.fillRect(7, -163, 7, 26);
    ell(g, 0, -186, 21, 22); fillStroke(g, SK, INKC, 3);
    if (hit) { g.strokeStyle = INKC; g.lineWidth = 3; [[-9, -190], [9, -190]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.stroke(); });
      ell(g, 0, -176, 6, 5); g.fillStyle = INKC; g.fill(); }
    else { g.fillStyle = INKC; ell(g, -7, -189, 3, 3); g.fill(); ell(g, 9, -189, 3, 3); g.fill(); g.lineWidth = 2.5; g.beginPath(); g.arc(1, -180, 7, 0.2, Math.PI - 0.2); g.stroke(); }
    g.beginPath(); g.ellipse(0, -200, 24, 16, 0, Math.PI, Math.PI * 2); g.closePath(); fillStroke(g, '#ffd21f', INKC, 3);
    rr(g, -28, -202, 56, 6, 3); fillStroke(g, '#e8b800', INKC, 2);
  }
  function prop(name) {
    if (cache['p:' + name]) return cache['p:' + name];
    if (name.startsWith('worker')) { // worker0, worker1, workerHit, + 'L' — отражение
      const c = mk(130, 240), g = c.getContext('2d'); g.lineJoin = 'round'; g.translate(65, 236);
      if (name.endsWith('L')) g.scale(-1, 1);
      worker(g, name.includes('1') ? 1 : 0, name.includes('Hit'));
      return (cache['p:' + name] = Sprites.pixelate(c, 44)); }
    if (name === 'van') { const sp = Sprites.get('car_van_rear'); return (cache['p:van'] = sp ? Sprites.fit(sp, sp.width * 3, sp.height * 3, 0) : Van.image()); }
    if (name === 'scrubber' || name === 'scrubberParked') { const sp = Sprites.get('obs_scrubber'); if (sp) return (cache['p:' + name] = Sprites.fit(sp, sp.width * 3, sp.height * 3, 0)); }
    const p = PROPS[name]; const c = mk(p.w + 20, p.h + 20); const g = c.getContext('2d'); g.lineJoin = 'round'; g.translate(c.width / 2, c.height - 4); p.draw(g);
    return (cache['p:' + name] = c);
  }
  function sideImage(car, drv, w = 480, h = 300) {
    const sp = Sprites.get(`car_${car.id}_side`);
    return sp ? Sprites.fit(sp, w, h, 0.04) : CarSide.image(car, drv, w, h);
  }
  function portrait(drv, w = 260, h = 300) {
    const sp = Sprites.get(`drv_${drv.id}`);
    return sp ? Sprites.fit(sp, w, h, 0.02) : Sprites.pixelate(People.portrait(drv, w, h), 110);
  }
  // маленькая аватарка (голова) для таблички над машиной и списка мест
  // где голова на фото‑спрайте гонщика: [центр X, центр Y, размер квадрата] в пикселях спрайта
  const AV = { beard: [72, 37, 80], chief: [61, 25, 55], p3: [62, 45, 90], p4: [50, 57, 100], p5: [82, 40, 85], p6: [62, 42, 75] };
  function avatar(drv) {
    const key = 'av:' + drv.id; if (cache[key]) return cache[key];
    const [c, g] = K.mk(96, 96); g.imageSmoothingEnabled = false;
    g.beginPath(); g.arc(48, 48, 46, 0, Math.PI * 2); g.clip(); g.fillStyle = '#3a4152'; g.fillRect(0, 0, 96, 96);
    const sp = Sprites.get(`drv_${drv.id}`), a = AV[drv.id];
    if (sp && a) g.drawImage(sp, a[0] - a[2] / 2, a[1] - a[2] / 2, a[2], a[2], 0, 0, 96, 96);
    else g.drawImage(portrait(drv, 260, 300), 50, 10, 160, 160, 0, 0, 96, 96);
    return (cache[key] = c);
  }

  return { kartFrames, prop, sideImage, portrait, avatar, PROPS, shade, rr };
})();
