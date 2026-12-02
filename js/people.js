// ===== Детальные гонщики: портрет, профиль (сидя), со спины =====
const People = (() => {
  const { rr, ell, fs, lg, rg, shade, line } = K;
  const INK = '#1b1410';

  function skinFill(g, d, x, y, r) { return rg(g, x - r * 0.25, y - r * 0.35, r * 0.1, r * 1.2, [shade(d.skin, 14), d.skin, shade(d.skin, -28)]); }

  // ---------- Портрет 260×300 ----------
  function face(g, d) {
    const F = FACES[d.id] || FACES.generic; F(g, d);
  }

  function torso(g, d, opts = {}) {
    // плечи/грудь
    g.beginPath(); g.moveTo(22, 300); g.bezierCurveTo(20, 230, 50, 208, 96, 198); g.lineTo(164, 198); g.bezierCurveTo(210, 208, 240, 230, 238, 300); g.closePath();
    fs(g, lg(g, 0, 198, 0, 300, [shade(d.shirt, 18), d.shirt, shade(d.shirt, -25)]), INK, 3);
    // складки
    g.strokeStyle = shade(d.shirt, -35); g.lineWidth = 2;
    [[70, 240, 82, 290], [190, 240, 178, 290], [110, 262, 116, 298]].forEach(([a, b, c, e]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 6, (b + e) / 2, c, e); g.stroke(); });
    // шея
    g.beginPath(); g.moveTo(104, 170); g.lineTo(104, 206); g.quadraticCurveTo(130, 222, 156, 206); g.lineTo(156, 170); g.closePath(); fs(g, shade(d.skin, -22), INK, 2.5);
    if (opts.polo) {
      g.beginPath(); g.moveTo(96, 198); g.lineTo(120, 236); g.lineTo(104, 246); g.lineTo(84, 204); g.closePath(); fs(g, shade(d.shirt, 22), INK, 2.5);
      g.beginPath(); g.moveTo(164, 198); g.lineTo(140, 236); g.lineTo(156, 246); g.lineTo(176, 204); g.closePath(); fs(g, shade(d.shirt, 22), INK, 2.5);
      rr(g, 122, 222, 16, 50, 3); fs(g, shade(d.shirt, -12), INK, 2);
      [234, 254].forEach(y => { ell(g, 130, y, 3.2, 3.2); fs(g, '#e8eef7', INK, 1); });
    } else { g.beginPath(); g.moveTo(100, 200); g.quadraticCurveTo(130, 228, 160, 200); g.lineWidth = 5; g.strokeStyle = shade(d.shirt, 20); g.stroke(); }
  }

  function ears(g, d, y = 128, dx = 52) {
    [-1, 1].forEach(s => { ell(g, 130 + s * dx, y, 10, 17); fs(g, d.skin, INK, 2.5);
      g.beginPath(); g.arc(130 + s * dx, y, 6, s > 0 ? -1.2 : 1.9, s > 0 ? 1.2 : 4.4); g.strokeStyle = shade(d.skin, -45); g.lineWidth = 2; g.stroke(); });
  }
  function eye(g, x, y, rx, ry, iris, look = 0, lid = 0) {
    ell(g, x, y, rx, ry); fs(g, '#fbfbf8', INK, 2.2);
    g.save(); ell(g, x, y, rx, ry); g.clip();
    const ir = Math.min(rx, ry) * 0.62; ell(g, x + look, y, ir, ir); fs(g, rg(g, x + look, y, 1, ir, [shade(iris, 30), iris, shade(iris, -40)]), shade(iris, -60), 1.5);
    ell(g, x + look, y, ir * 0.42, ir * 0.42); g.fillStyle = '#0c0c0c'; g.fill();
    ell(g, x + look - ir * 0.35, y - ir * 0.35, ir * 0.22, ir * 0.22); g.fillStyle = '#fff'; g.fill();
    if (lid) { g.fillStyle = 'rgba(160,110,90,.35)'; g.fillRect(x - rx, y - ry, rx * 2, ry * lid); }
    g.restore();
  }
  function hairStrands(g, col, pts, n, len, spread) {
    g.strokeStyle = col; g.lineWidth = 1.6;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); const x = pts[0] + (pts[2] - pts[0]) * t, y = pts[1] + (pts[3] - pts[1]) * t;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (t - 0.5) * spread, y + len * 0.5, x + (t - 0.5) * spread * 1.6, y + len); g.stroke(); }
  }

  const FACES = {
    // Борода: лысый, огромные серо‑голубые глаза, брови вверх, длинная седая борода, синее поло, бутылка
    beard(g, d) {
      torso(g, d, { polo: true });
      // провод наушника
      line(g, [80, 140, 76, 190, 92, 240, 88, 300], '#2a2a2a', 2.5);
      ears(g, d, 136, 56);
      // голова — высокий купол
      g.beginPath(); g.moveTo(74, 150); g.bezierCurveTo(66, 70, 96, 22, 130, 22); g.bezierCurveTo(164, 22, 194, 70, 186, 150);
      g.bezierCurveTo(182, 182, 160, 198, 130, 198); g.bezierCurveTo(100, 198, 78, 182, 74, 150); g.closePath(); fs(g, skinFill(g, d, 130, 90, 90), INK, 3);
      // блик лысины и короткий пушок по бокам
      g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 112, 46, 20, 9, -0.3); g.fill(); ell(g, 140, 40, 6, 3); g.fill();
      g.strokeStyle = 'rgba(150,120,100,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { [76, 184].forEach(x0 => { const x = x0 + (x0 < 130 ? i * 0.6 : -i * 0.6), y = 104 + i * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x0 < 130 ? 3 : -3), y - 2); g.stroke(); }); }
      // морщины лба (брови подняты)
      g.strokeStyle = shade(d.skin, -45); g.lineWidth = 1.8; [62, 72, 81].forEach((y, i) => { g.beginPath(); g.moveTo(104 + i * 2, y); g.quadraticCurveTo(130, y - 5, 156 - i * 2, y); g.stroke(); });
      // брови — высоко, тонкие
      g.strokeStyle = d.brows; g.lineWidth = 4; g.beginPath(); g.moveTo(92, 98); g.quadraticCurveTo(106, 84, 122, 92); g.stroke(); g.beginPath(); g.moveTo(168, 98); g.quadraticCurveTo(154, 84, 138, 92); g.stroke();
      // глаза‑блюдца
      eye(g, 108, 116, 15, 15, '#8aa6bf'); eye(g, 152, 116, 15, 15, '#8aa6bf');
      g.strokeStyle = shade(d.skin, -40); g.lineWidth = 1.5; [108, 152].forEach(x => { g.beginPath(); g.arc(x, 118, 19, 0.4, Math.PI - 0.4); g.stroke(); });
      // нос
      g.beginPath(); g.moveTo(126, 120); g.quadraticCurveTo(122, 142, 118, 150); g.quadraticCurveTo(130, 160, 142, 150); g.quadraticCurveTo(138, 142, 134, 120);
      g.fillStyle = shade(d.skin, -12); g.fill(); g.strokeStyle = shade(d.skin, -60); g.lineWidth = 2; g.stroke();
      ell(g, 124, 151, 3.5, 2.2); g.fillStyle = '#7a4a3a'; g.fill(); ell(g, 136, 151, 3.5, 2.2); g.fill();
      // длинная борода: седые бока, тёмный центр
      g.beginPath(); g.moveTo(78, 140); g.bezierCurveTo(74, 196, 92, 238, 112, 268); g.quadraticCurveTo(126, 300, 132, 300); g.quadraticCurveTo(140, 296, 150, 266);
      g.bezierCurveTo(170, 236, 188, 196, 182, 140); g.bezierCurveTo(176, 156, 166, 160, 156, 160); g.quadraticCurveTo(130, 150, 104, 160); g.bezierCurveTo(94, 160, 84, 156, 78, 140); g.closePath();
      fs(g, lg(g, 80, 0, 180, 0, ['#9c9088', '#6e5b4c', '#5a4636', '#6e5b4c', '#a39890']), INK, 3);
      hairStrands(g, 'rgba(225,220,215,.6)', [90, 170, 170, 170], 16, 100, 40);
      hairStrands(g, 'rgba(60,40,28,.7)', [110, 180, 150, 180], 8, 90, 20);
      // усы
      g.beginPath(); g.moveTo(108, 168); g.quadraticCurveTo(118, 156, 130, 162); g.quadraticCurveTo(142, 156, 152, 168); g.quadraticCurveTo(140, 176, 130, 172); g.quadraticCurveTo(120, 176, 108, 168);
      fs(g, '#6d5a4b', INK, 2);
      // надутые губы
      ell(g, 130, 178, 8, 5); fs(g, '#b56f62', INK, 1.8);
      // рука с бутылкой
      g.save(); g.translate(60, 204); g.scale(0.9, 0.9); g.rotate(-0.12);
      rr(g, -14, -82, 28, 30, 6); fs(g, lg(g, -14, 0, 14, 0, ['#4a2a0e', '#a8641e', '#5a320f']), INK, 2.5); // горлышко
      rr(g, -9, -100, 18, 24, 5); fs(g, '#8a4f17', INK, 2.5);
      rr(g, -24, -56, 48, 110, 12); fs(g, lg(g, -24, 0, 24, 0, ['#3a1f08', '#7a4512', '#c27a2c', '#4a280b']), INK, 2.5);
      rr(g, -22, -30, 44, 60, 4); g.fillStyle = '#231a16'; g.fill();
      g.fillStyle = '#ee7b2a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('АПА', 0, -4);
      g.strokeStyle = '#ee7b2a'; g.lineWidth = 2; [10, 16, 22].forEach(y => { g.beginPath(); g.moveTo(-18, y); g.quadraticCurveTo(0, y - 4, 18, y); g.stroke(); });
      // пальцы
      [-14, 0, 14, 28].forEach((y, i) => { rr(g, -30 + i * 2, y - 8, 26, 14, 7); fs(g, K.shade(d.skin, -5), INK, 2); });
      g.restore();
    },
    // Шеф: стрижка с объёмом, аккуратная тёмная борода, чёрная футболка с логотипом
    chief(g, d) {
      torso(g, d);
      // логотип: три головы лошадей + надпись
      g.save(); g.translate(176, 246);
      for (let i = 0; i < 3; i++) { const x = (i - 1) * 11; ell(g, x, 0, 6, 7); g.fillStyle = '#ececec'; g.fill();
        g.beginPath(); g.moveTo(x - 4, -5); g.lineTo(x - 2, -11); g.lineTo(x, -6); g.fill(); ell(g, x + 1, 1, 2.6, 4); g.fillStyle = '#141414'; g.fill(); }
      g.fillStyle = '#ececec'; g.font = 'bold 11px serif'; g.textAlign = 'center'; g.fillText('TROЙKA', 0, 20); g.restore();
      ears(g, d, 128, 54);
      // голова — овал
      g.beginPath(); g.moveTo(78, 120); g.bezierCurveTo(76, 56, 104, 40, 130, 40); g.bezierCurveTo(156, 40, 184, 56, 182, 120);
      g.bezierCurveTo(182, 168, 160, 196, 130, 198); g.bezierCurveTo(100, 196, 78, 168, 78, 120); g.closePath(); fs(g, skinFill(g, d, 130, 110, 80), INK, 3);
      // причёска: короткие бока, объём сверху, зачёс вверх‑назад
      g.beginPath(); g.moveTo(78, 118); g.bezierCurveTo(72, 64, 92, 26, 132, 22); g.bezierCurveTo(170, 20, 192, 54, 182, 118);
      g.quadraticCurveTo(180, 92, 172, 80); g.bezierCurveTo(156, 70, 140, 76, 124, 68); g.bezierCurveTo(108, 74, 96, 72, 88, 80); g.quadraticCurveTo(80, 92, 78, 118); g.closePath();
      fs(g, lg(g, 0, 20, 0, 118, [shade(d.hair, 25), d.hair, shade(d.hair, -20)]), INK, 3);
      g.strokeStyle = shade(d.hair, 40); g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(96 + i * 12, 70 - (i % 3)); g.quadraticCurveTo(104 + i * 12, 40, 124 + i * 8, 30); g.stroke(); }
      g.fillStyle = 'rgba(60,40,25,.35)'; [[80, 92, 10, 26], [170, 92, 10, 26]].forEach(([x, y, w, h]) => { rr(g, x, y, w, h, 4); g.fill(); }); // фейд
      // брови — прямые густые
      g.strokeStyle = d.brows; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(96, 104); g.quadraticCurveTo(110, 98, 122, 102); g.stroke(); g.beginPath(); g.moveTo(164, 104); g.quadraticCurveTo(150, 98, 138, 102); g.stroke();
      // глаза — спокойные миндалевидные
      [108, 152].forEach(x => { g.save(); g.beginPath(); g.moveTo(x - 13, 120); g.quadraticCurveTo(x, 110, x + 13, 120); g.quadraticCurveTo(x, 127, x - 13, 120); g.closePath(); fs(g, '#fbfbf8', INK, 2); g.clip();
        ell(g, x + 1, 119, 6.5, 6.5); g.fillStyle = '#5b3a22'; g.fill(); ell(g, x + 1, 119, 3, 3); g.fillStyle = '#111'; g.fill(); ell(g, x - 1, 117, 1.6, 1.6); g.fillStyle = '#fff'; g.fill(); g.restore();
        g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 13, 120); g.quadraticCurveTo(x, 109, x + 13, 120); g.stroke(); });
      // нос
      g.beginPath(); g.moveTo(128, 118); g.lineTo(124, 146); g.quadraticCurveTo(130, 152, 138, 146); g.strokeStyle = shade(d.skin, -60); g.lineWidth = 2.2; g.stroke();
      // борода: по линии челюсти, аккуратная
      g.beginPath(); g.moveTo(80, 128); g.bezierCurveTo(80, 176, 104, 212, 130, 214); g.bezierCurveTo(156, 212, 180, 176, 180, 128);
      g.bezierCurveTo(172, 150, 166, 156, 160, 158); g.quadraticCurveTo(146, 150, 130, 152); g.quadraticCurveTo(114, 150, 100, 158); g.bezierCurveTo(94, 156, 88, 150, 80, 128); g.closePath();
      fs(g, lg(g, 0, 130, 0, 214, [shade(d.beard, 15), d.beard, shade(d.beard, -15)]), INK, 2.5);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2; for (let i = 0; i < 30; i++) { const a = Math.PI * (0.1 + i / 30 * 0.8), x = 130 + Math.cos(a) * 44, y = 160 + Math.sin(a) * 44; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke(); }
      // усы + губы с лёгкой улыбкой
      g.beginPath(); g.moveTo(110, 164); g.quadraticCurveTo(130, 150, 150, 164); g.quadraticCurveTo(130, 160, 110, 164); fs(g, d.beard, INK, 2);
      g.beginPath(); g.moveTo(114, 170); g.quadraticCurveTo(130, 180, 146, 170); g.quadraticCurveTo(130, 186, 114, 170); fs(g, '#c47b6e', INK, 1.8);
    },
    generic(g, d) { // механик / ракета
      torso(g, d, { polo: !!d.collar });
      if (d.ponytail) { g.beginPath(); g.moveTo(170, 70); g.bezierCurveTo(230, 90, 226, 190, 196, 230); g.bezierCurveTo(200, 170, 186, 110, 160, 90); fs(g, d.hair, INK, 3); }
      ears(g, d, 128, 54);
      g.beginPath(); g.moveTo(78, 120); g.bezierCurveTo(76, 56, 104, 40, 130, 40); g.bezierCurveTo(156, 40, 184, 56, 182, 120);
      g.bezierCurveTo(182, 170, 160, 196, 130, 196); g.bezierCurveTo(100, 196, 78, 170, 78, 120); g.closePath(); fs(g, skinFill(g, d, 130, 110, 80), INK, 3);
      eye(g, 108, 120, 11, 9, d.id === 'rocket' ? '#4f8a4a' : '#5b3a22'); eye(g, 152, 120, 11, 9, d.id === 'rocket' ? '#4f8a4a' : '#5b3a22');
      g.strokeStyle = d.brows; g.lineWidth = 5; g.beginPath(); g.moveTo(96, 102); g.lineTo(120, 100); g.stroke(); g.beginPath(); g.moveTo(164, 102); g.lineTo(140, 100); g.stroke();
      g.beginPath(); g.moveTo(128, 122); g.lineTo(123, 148); g.quadraticCurveTo(130, 153, 138, 148); g.strokeStyle = shade(d.skin, -60); g.lineWidth = 2.2; g.stroke();
      if (d.mustache) { g.beginPath(); g.moveTo(106, 166); g.quadraticCurveTo(130, 148, 154, 166); g.quadraticCurveTo(130, 160, 106, 166); fs(g, d.mustache, INK, 2); }
      g.beginPath(); g.moveTo(114, 172); g.quadraticCurveTo(130, 184, 146, 172); g.strokeStyle = '#8a3b30'; g.lineWidth = 3; g.stroke();
      if (d.hair && !d.cap) { g.beginPath(); g.moveTo(78, 124); g.bezierCurveTo(70, 50, 100, 30, 132, 30); g.bezierCurveTo(168, 30, 192, 56, 182, 124); g.quadraticCurveTo(176, 80, 150, 76); g.quadraticCurveTo(110, 90, 90, 80); g.quadraticCurveTo(80, 96, 78, 124); fs(g, d.hair, INK, 3); }
      if (d.cap) { g.beginPath(); g.moveTo(76, 104); g.bezierCurveTo(74, 40, 104, 28, 130, 28); g.bezierCurveTo(158, 28, 186, 40, 184, 104); g.closePath(); fs(g, lg(g, 0, 28, 0, 104, [shade(d.cap, 20), d.cap]), INK, 3);
        g.beginPath(); g.moveTo(74, 100); g.quadraticCurveTo(130, 84, 200, 104); g.quadraticCurveTo(130, 112, 74, 100); fs(g, shade(d.cap, -35), INK, 3); ell(g, 130, 66, 14, 10); fs(g, '#fff', INK, 2); }
      if (d.glasses) { g.strokeStyle = '#111'; g.lineWidth = 4; rr(g, 92, 106, 32, 26, 8); g.stroke(); rr(g, 136, 106, 32, 26, 8); g.stroke(); g.beginPath(); g.moveTo(124, 116); g.lineTo(136, 116); g.stroke(); }
    },
  };

  // ---------- Сидящий в профиль (смотрит влево). (x,y) — точка сиденья ----------
  function seated(g, d, x, y, s = 1, opt = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const pants = d.pants || '#2c3a55';
    // нога: бедро вперёд, голень вниз
    g.beginPath(); g.moveTo(10, -14); g.lineTo(-44, -18); g.quadraticCurveTo(-56, -14, -54, 0); g.lineTo(-56, 40); g.lineTo(-40, 40); g.lineTo(-38, 4); g.lineTo(10, 6); g.closePath(); fs(g, pants, INK, 2.5);
    rr(g, -66, 36, 30, 11, 5); fs(g, '#222', INK, 2);
    // корпус
    g.beginPath(); g.moveTo(14, 2); g.lineTo(-10, 2); g.quadraticCurveTo(-18, -40, -8, -64); g.quadraticCurveTo(8, -72, 22, -62); g.quadraticCurveTo(28, -30, 14, 2); g.closePath();
    fs(g, lg(g, -18, 0, 28, 0, [shade(d.shirt, 15), d.shirt, shade(d.shirt, -25)]), INK, 2.5);
    // шея + голова
    rr(g, -4, -78, 14, 16, 4); fs(g, shade(d.skin, -20), INK, 2);
    headSide(g, d, 2, -98, 1);
    // рука к рулю
    if (!opt.noArm) { g.beginPath(); g.moveTo(6, -58); g.quadraticCurveTo(-14, -40, -34, -44); g.lineTo(-48, -52); g.lineTo(-44, -42); g.lineTo(-30, -34); g.quadraticCurveTo(-8, -28, 14, -50); g.closePath(); fs(g, d.shirt, INK, 2.2);
      ell(g, -50, -50, 6, 5); fs(g, d.skin, INK, 1.8); }
    g.restore();
  }

  function headSide(g, d, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (d.ponytail) { g.beginPath(); g.moveTo(14, -12); g.bezierCurveTo(40, -6, 38, 22, 26, 34); g.bezierCurveTo(28, 14, 20, 2, 10, -2); fs(g, d.hair, INK, 2); }
    if (d.id === 'beard') { // длинная борода на грудь
      g.beginPath(); g.moveTo(-16, 4); g.bezierCurveTo(-26, 30, -20, 56, -6, 64); g.bezierCurveTo(4, 50, 8, 26, 12, 8); g.closePath(); fs(g, lg(g, -24, 0, 12, 0, ['#a39890', '#6e5b4c']), INK, 2); }
    // голова
    g.beginPath(); g.moveTo(-18, -6); g.bezierCurveTo(-22, -40, 0, -46, 10, -44); g.bezierCurveTo(26, -40, 26, -10, 20, 8); g.bezierCurveTo(14, 20, -6, 22, -14, 14);
    g.lineTo(-20, 6); g.lineTo(-24, 0); g.lineTo(-20, -4); g.closePath(); fs(g, skinFill(g, d, 0, -20, 30), INK, 2.2);
    // нос
    g.beginPath(); g.moveTo(-18, -12); g.quadraticCurveTo(-28, -4, -21, -1); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    // ухо
    ell(g, 8, -12, 5, 8); fs(g, d.skin, INK, 1.8);
    // глаз
    const big = d.eyes === 'big'; ell(g, -11, -18, big ? 5 : 3.5, big ? 5 : 2.8); fs(g, '#fff', INK, 1.4); ell(g, -13, -18, big ? 2.4 : 1.8, big ? 2.4 : 1.8); g.fillStyle = '#222'; g.fill();
    g.strokeStyle = d.brows; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-17, big ? -28 : -24); g.lineTo(-5, big ? -29 : -25); g.stroke();
    if (d.beard) { g.beginPath(); g.moveTo(-20, -4); g.quadraticCurveTo(-24, 14, -6, 18); g.quadraticCurveTo(8, 16, 12, -2); g.quadraticCurveTo(0, -4, -2, -8); g.quadraticCurveTo(-10, -6, -20, -4); fs(g, d.id === 'beard' ? '#7a6758' : d.beard, INK, 1.8); }
    if (d.mustache) { rr(g, -22, -5, 12, 4, 2); g.fillStyle = d.mustache; g.fill(); }
    if (!d.hair) { g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 2, -38, 8, 3.5, 0.2); g.fill(); }
    if (d.hair && !d.cap) { g.beginPath(); g.moveTo(-14, -30); g.bezierCurveTo(-14, -52, 14, -54, 24, -36); g.quadraticCurveTo(26, -20, 20, -10); g.lineTo(14, -16); g.quadraticCurveTo(14, -28, 2, -32); g.quadraticCurveTo(-6, -30, -14, -30); fs(g, d.hair, INK, 2); }
    if (d.cap) { g.beginPath(); g.moveTo(-18, -26); g.bezierCurveTo(-16, -52, 20, -52, 24, -26); g.closePath(); fs(g, d.cap, INK, 2); rr(g, -34, -30, 22, 5, 2); fs(g, shade(d.cap, -35), INK, 1.5); }
    if (d.glasses) { rr(g, -18, -23, 12, 9, 3); g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke(); line(g, [-6, -19, 8, -16], '#111', 2); }
    if (d.id === 'beard') line(g, [8, -6, 10, 20, 4, 40], '#2a2a2a', 1.5); // наушник
    g.restore();
  }

  // ---------- Со спины (для гонки). (x,y) — центр плеч ----------
  function back(g, d, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    // плечи
    g.beginPath(); g.moveTo(-38, 30); g.bezierCurveTo(-40, 4, -26, -6, -12, -8); g.lineTo(12, -8); g.bezierCurveTo(26, -6, 40, 4, 38, 30); g.closePath();
    fs(g, lg(g, -40, 0, 40, 0, [shade(d.shirt, -20), d.shirt, shade(d.shirt, 10), shade(d.shirt, -25)]), INK, 2.5);
    if (d.id === 'beard') { g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(0, 2, 14, -8); g.lineTo(12, -2); g.quadraticCurveTo(0, 6, -12, -2); g.closePath(); fs(g, shade(d.shirt, 20), INK, 1.5); }
    // шея
    rr(g, -9, -18, 18, 14, 5); fs(g, shade(d.skin, -25), INK, 2);
    // борода выглядывает по бокам у Бороды
    if (d.id === 'beard') { [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 14, -22); g.quadraticCurveTo(sd * 24, -4, sd * 14, 12); g.quadraticCurveTo(sd * 10, -2, sd * 8, -14); fs(g, '#8d7f73', INK, 1.8); }); }
    if (d.ponytail) { g.beginPath(); g.moveTo(-5, -30); g.bezierCurveTo(-12, -6, 4, 4, 8, 14); g.bezierCurveTo(12, 0, 8, -16, 5, -30); fs(g, d.hair, INK, 2); }
    // уши
    [-1, 1].forEach(sd => { ell(g, sd * 18, -34, 4.5, 7.5); fs(g, d.skin, INK, 1.8); });
    // затылок
    g.beginPath(); g.ellipse(0, -36, 18, 22, 0, 0, Math.PI * 2); fs(g, skinFill(g, d, 0, -40, 22), INK, 2.5);
    if (!d.hair) { // лысина: блик + светлый пушок на затылке
      g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -6, -50, 8, 4, -0.3); g.fill();
      g.beginPath(); g.ellipse(0, -30, 17, 12, 0, 0.1, Math.PI - 0.1); g.fillStyle = 'rgba(160,140,125,.45)'; g.fill();
      line(g, [17, -32, 22, -10, 18, 10], '#2a2a2a', 1.6); // провод наушника
    } else if (!d.cap) {
      g.beginPath(); g.ellipse(0, -40, 18.5, 19, 0, Math.PI * 0.95, Math.PI * 2.05); g.lineTo(16, -28); g.quadraticCurveTo(0, -22, -16, -28); g.closePath();
      fs(g, lg(g, 0, -60, 0, -24, [shade(d.hair, 20), d.hair, shade(d.hair, -25)]), INK, 2);
      if (d.id === 'chief') { g.fillStyle = 'rgba(70,45,28,.5)'; g.beginPath(); g.ellipse(0, -28, 16, 8, 0, 0, Math.PI); g.fill(); }
    }
    if (d.cap) { g.beginPath(); g.ellipse(0, -42, 19, 16, 0, Math.PI, 0); g.closePath(); fs(g, d.cap, INK, 2); rr(g, -10, -34, 20, 6, 3); fs(g, '#ddd', INK, 1.5); }
    if (d.glasses) line(g, [-18, -38, 18, -38], '#111', 2.5);
    g.restore();
  }

  function portrait(d, w = 260, h = 300) { const [c, g] = K.mk(w, h); g.scale(w / 260, h / 300); face(g, d); return c; }
  return { face, seated, headSide, back, portrait };
})();
