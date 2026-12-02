// ===== Фургон iClean (вид сзади‑сбоку, как на фото), с номером =====
const Van = (() => {
  const { rr, ell, fs, lg, shade, poly, line } = K;
  const INK = '#15161a', BLUE = '#2b3990', WHITE = '#f5f6f7';

  function logo(g, x, y, s) { // синий овал «iclean»
    ell(g, x, y, 34 * s, 17 * s); fs(g, BLUE, '#fff', 2 * s);
    g.fillStyle = '#fff'; g.font = `bold ${17 * s}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('iclean', x + 2 * s, y + 1 * s);
    ell(g, x - 19 * s, y - 9 * s, 2.6 * s, 2.6 * s); g.fillStyle = '#5ec8f2'; g.fill(); g.textBaseline = 'alphabetic';
  }
  function qr(g, x, y, s) { // упрощённый QR
    g.fillStyle = '#fff'; g.fillRect(x, y, s, s); const n = 13, c = s / n; let sd = 457; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = BLUE; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (r() < 0.45) g.fillRect(x + i * c, y + j * c, c, c);
    [[0, 0], [n - 4, 0], [0, n - 4]].forEach(([i, j]) => { g.fillStyle = BLUE; g.fillRect(x + i * c, y + j * c, 4 * c, 4 * c); g.fillStyle = '#fff'; g.fillRect(x + (i + 0.7) * c, y + (j + 0.7) * c, 2.6 * c, 2.6 * c); g.fillStyle = BLUE; g.fillRect(x + (i + 1.3) * c, y + (j + 1.3) * c, 1.4 * c, 1.4 * c); });
  }
  function pill(g, x, y, w, h, text, size) { rr(g, x, y, w, h, h / 2); fs(g, BLUE, null); g.fillStyle = '#fff'; g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.fillText(text, x + w / 2, y + h * 0.72); }
  function services(g, x, y, size) { g.fillStyle = BLUE; g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.fillText('Продажа | Аренда | Сервис', x, y); }

  function draw(g) {
    K.shadow(g, -30, -6, 280, 18);
    // ---- бок (уходит влево) ----
    g.save(); g.transform(-0.92, 0.075, 0, 0.94, 30, -420);
    // кузов сбоку: грузовой отсек + кабина
    g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(0, 0, 14, 0); g.lineTo(250, 0); g.quadraticCurveTo(290, 4, 300, 40); g.lineTo(330, 130); g.lineTo(350, 150);
    g.lineTo(356, 340); g.lineTo(0, 350); g.closePath(); fs(g, lg(g, 0, 0, 0, 350, ['#ffffff', '#eceef0', '#c9ccd0']), INK, 3);
    // окно кабины, лобовое
    poly(g, [262, 34, 292, 40, 318, 128, 262, 132]); fs(g, lg(g, 0, 30, 0, 130, ['#4a5566', '#1c222b']), INK, 2.5);
    poly(g, [298, 40, 312, 44, 342, 136, 324, 132]); fs(g, '#2a3340', INK, 2);
    line(g, [254, 30, 254, 300], '#9aa0a6', 2.5); // шов двери
    rr(g, 230, 150, 16, 6, 3); fs(g, '#333', INK, 1.5); // ручка
    // зеркало
    rr(g, 322, 110, 22, 30, 6); fs(g, '#1b1c20', INK, 2);
    // наклейка на борту
    g.save(); g.translate(250, 0); g.scale(-1, 1); // зеркалим обратно, чтобы текст читался
    rr(g, 12, 30, 226, 210, 22); fs(g, WHITE, '#d0d4da', 2);
    logo(g, 46, 64, 0.8);
    g.fillStyle = BLUE; g.font = 'bold 19px sans-serif'; g.textAlign = 'left'; g.fillText('+7 499 490-28-14', 78, 71);
    qr(g, 22, 120, 40);
    pill(g, 70, 112, 162, 34, 'Поломоечные машины', 15);
    services(g, 128, 188, 14);
    g.restore();
    // чёрный молдинг и порог
    rr(g, 0, 262, 300, 16, 6); fs(g, '#1d1e22', INK, 2);
    rr(g, 0, 318, 356, 24, 6); fs(g, '#25262a', INK, 2);
    ell(g, 246, 214, 9, 12); fs(g, '#e9ebee', INK, 1.5); // лючок бака
    g.restore();
    // ---- колёса ----
    [[-50, 0, 46], [-268, -14, 40]].forEach(([x, y, r]) => { ell(g, x, y - r, r * 0.62, r); g.fillStyle = '#0d0d10'; g.fill();
      ell(g, x, y - r, r * 0.55, r * 0.92); fs(g, '#18191c', '#000', 2); ell(g, x - 2, y - r, r * 0.38, r * 0.62); fs(g, lg(g, 0, y - 2 * r, 0, y, ['#e6e8eb', '#9097a0']), INK, 1.5);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; line(g, [x - 2, y - r, x - 2 + Math.cos(a) * r * 0.3, y - r + Math.sin(a) * r * 0.5], '#7d838b', 2); } });
    // ---- зад ----
    g.beginPath(); g.moveTo(30, -50); g.lineTo(30, -400); g.quadraticCurveTo(30, -420, 50, -420); g.lineTo(240, -420); g.quadraticCurveTo(262, -420, 264, -396); g.lineTo(268, -50); g.closePath();
    fs(g, lg(g, 30, 0, 268, 0, ['#e3e5e8', '#ffffff', '#eef0f2']), INK, 3);
    rr(g, 112, -416, 60, 9, 3); fs(g, '#d62b20', INK, 1.5); // стоп‑сигнал
    line(g, [196, -404, 196, -98], '#8f959c', 3); // стык дверей
    // фонари
    [[34, 54], [250, 266]].forEach(([a, b]) => { rr(g, a, -300, b - a, 126, 6); fs(g, lg(g, 0, -300, 0, -174, ['#e23a2c', '#a81a12', '#f2f2f2', '#c61f15']), INK, 2); });
    // наклейка левой двери
    rr(g, 58, -392, 132, 196, 10); fs(g, WHITE, '#d0d4da', 1.5);
    g.fillStyle = BLUE; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('Поломоечные', 124, -358); g.fillText('машины', 124, -334);
    pill(g, 64, -318, 120, 28, '+7 499 490-28-14', 14);
    services(g, 124, -272, 10.5);
    // правая дверь: QR и логотип
    qr(g, 204, -388, 44); logo(g, 226, -310, 0.62);
    // ручка
    rr(g, 160, -232, 30, 8, 4); fs(g, '#1b1c20', INK, 1.5);
    // номер Е457АТ 977 RUS
    rr(g, 52, -150, 136, 32, 4); fs(g, '#fafafa', '#111', 2.5);
    g.fillStyle = '#111'; g.font = 'bold 21px sans-serif'; g.textAlign = 'left'; g.fillText('Е457АТ', 58, -126);
    line(g, [148, -148, 148, -120], '#111', 1.5);
    g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('977', 167, -132); g.font = 'bold 7px sans-serif'; g.fillText('RUS', 162, -122);
    [['#fff', 0], ['#2a52be', 1], ['#d52b1e', 2]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(174, -128 + i * 2.4, 9, 2.4); });
    rr(g, 82, -160, 24, 8, 2); fs(g, '#222', INK, 1); rr(g, 136, -160, 24, 8, 2); fs(g, '#222', INK, 1); // кронштейны
    // бампер + фаркоп
    g.beginPath(); g.moveTo(20, -112); g.lineTo(276, -112); g.lineTo(272, -50); g.quadraticCurveTo(150, -40, 24, -50); g.closePath(); fs(g, lg(g, 0, -112, 0, -48, ['#2c2d31', '#151619']), INK, 2.5);
    line(g, [160, -50, 166, -26], '#333', 6); ell(g, 168, -22, 7, 7); fs(g, '#555', INK, 2);
  }

  function numberPlate(g, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(g, 0, 0, 136, 32, 4); fs(g, '#fafafa', '#111', 2.5);
    g.fillStyle = '#111'; g.font = 'bold 21px sans-serif'; g.textAlign = 'left'; g.fillText('Е457АТ', 6, 24);
    line(g, [96, 2, 96, 30], '#111', 1.5);
    g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('977', 115, 18); g.font = 'bold 7px sans-serif'; g.fillText('RUS', 110, 28);
    [['#fff', 0], ['#2a52be', 1], ['#d52b1e', 2]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(122, 22 + i * 2.4, 9, 2.4); });
    g.restore();
  }

  // ---------- Сбоку (меню): 480×300, земля y=270, нос слева ----------
  function side(g, car, drv) {
    const GY = 270, r = 34, F = 104, Rr = 372, wy = GY - r;
    K.shadow(g, 240, GY + 4, 215, 10);
    // кузов
    g.beginPath(); g.moveTo(30, wy + 2); g.lineTo(26, 186); g.quadraticCurveTo(30, 160, 70, 150); g.lineTo(104, 144);
    g.lineTo(150, 82); g.quadraticCurveTo(160, 70, 182, 68); g.lineTo(440, 66); g.quadraticCurveTo(456, 66, 458, 84); g.lineTo(462, wy + 2); g.closePath();
    fs(g, lg(g, 0, 66, 0, wy, ['#ffffff', '#eef0f2', '#c9ccd0']), INK, 3);
    K.gloss(g, 190, 72, 240, 5, 0.6);
    // стёкла кабины
    g.beginPath(); g.moveTo(112, 144); g.lineTo(154, 86); g.lineTo(168, 84); g.lineTo(150, 144); g.closePath(); fs(g, lg(g, 0, 84, 0, 144, ['#4a5566', '#1c222b']), INK, 2.5);
    g.beginPath(); g.moveTo(160, 144); g.lineTo(176, 84); g.lineTo(236, 82); g.lineTo(236, 144); g.closePath(); fs(g, lg(g, 0, 82, 0, 144, ['#4a5566', '#1c222b']), INK, 2.5);
    g.save(); g.beginPath(); g.moveTo(160, 144); g.lineTo(176, 84); g.lineTo(236, 82); g.lineTo(236, 144); g.closePath(); g.clip();
    People.seated(g, drv, 214, 176, 0.62); g.fillStyle = 'rgba(140,165,200,.25)'; g.fillRect(150, 80, 100, 70); g.restore();
    line(g, [244, 76, 246, wy - 14], '#9aa0a6', 2.5); line(g, [158, 146, 162, wy - 12], '#9aa0a6', 2);
    rr(g, 216, 154, 18, 6, 3); fs(g, '#333', INK, 1.2);
    rr(g, 128, 112, 16, 22, 5); fs(g, '#1b1c20', INK, 1.5); // зеркало
    // фара, решётка, бамперы
    rr(g, 28, 156, 30, 14, 5); fs(g, '#fff4cc', INK, 2); rr(g, 22, 196, 40, 40, 8); fs(g, '#1d1e22', INK, 2);
    rr(g, 446, 92, 14, 60, 4); fs(g, '#d62b20', INK, 1.5); // фонарь
    rr(g, 436, 200, 32, 36, 6); fs(g, '#1d1e22', INK, 2);
    // чёрный молдинг
    rr(g, 66, 196, 380, 12, 5); fs(g, '#1d1e22', INK, 2);
    // наклейка на борту
    rr(g, 256, 84, 180, 104, 14); fs(g, WHITE, '#d0d4da', 1.5);
    logo(g, 288, 104, 0.62);
    g.fillStyle = BLUE; g.font = 'bold 15px sans-serif'; g.textAlign = 'left'; g.fillText('+7 499 490-28-14', 312, 110);
    qr(g, 264, 124, 30);
    pill(g, 300, 124, 130, 24, 'Поломоечные машины', 12);
    services(g, 346, 172, 11);
    ell(g, 412, 196, 6, 7); fs(g, '#e9ebee', INK, 1.2);
    // колёса
    [F, Rr].forEach(x => { K.ell(g, x, wy, r + 7, r + 7); g.fillStyle = '#0d0d10'; g.fill(); K.wheel(g, x, wy, r, 'van'); });
  }

  // ---------- Сзади (гонка): начало — низ‑центр, ширина ~±150 ----------
  function rear(g, car, drv) {
    K.tireRear(g, -112, 0, 52, 62); K.tireRear(g, 112, 0, 52, 62);
    // кузов
    g.beginPath(); g.moveTo(-140, -56); g.lineTo(-140, -352); g.quadraticCurveTo(-140, -372, -118, -372); g.lineTo(118, -372); g.quadraticCurveTo(140, -372, 140, -352); g.lineTo(144, -56); g.closePath();
    fs(g, lg(g, -140, 0, 140, 0, ['#c9ccd0', '#ffffff', '#f2f3f5', '#d5d8dc']), INK, 3);
    rr(g, -30, -368, 60, 8, 3); fs(g, '#d62b20', INK, 1.5); // стоп‑сигнал
    line(g, [36, -358, 36, -104], '#8f959c', 3); // стык дверей
    // фонари
    [-1, 1].forEach(sd => { rr(g, sd * 130 - 10, -262, 20, 110, 6); fs(g, lg(g, 0, -262, 0, -152, ['#e23a2c', '#a81a12', '#f2f2f2', '#c61f15']), INK, 2); });
    // левая дверь: надпись
    rr(g, -112, -346, 140, 176, 10); fs(g, WHITE, '#d0d4da', 1.5);
    g.fillStyle = BLUE; g.font = 'bold 19px sans-serif'; g.textAlign = 'center'; g.fillText('Поломоечные', -42, -314); g.fillText('машины', -42, -292);
    pill(g, -108, -278, 132, 28, '+7 499 490-28-14', 14);
    services(g, -42, -232, 10.5);
    // правая дверь: QR и логотип
    qr(g, 52, -344, 52); logo(g, 80, -262, 0.72);
    rr(g, 2, -212, 30, 8, 4); fs(g, '#1b1c20', INK, 1.5); // ручка
    numberPlate(g, -100, -150);
    // бампер + фаркоп
    g.beginPath(); g.moveTo(-150, -112); g.lineTo(150, -112); g.lineTo(146, -52); g.quadraticCurveTo(0, -42, -146, -52); g.closePath(); fs(g, lg(g, 0, -112, 0, -48, ['#2c2d31', '#151619']), INK, 2.5);
    line(g, [10, -52, 16, -28], '#333', 6); ell(g, 18, -24, 7, 7); fs(g, '#555', INK, 2);
    // зеркала по бокам
    [-1, 1].forEach(sd => { rr(g, sd * 160 - 10, -260, 20, 34, 6); fs(g, '#1b1c20', INK, 2); });
  }

  function image(w = 600, h = 470) { const [c, g] = K.mk(w, h); g.scale(w / 600, h / 470); g.translate(330, 460); draw(g); return c; }
  return { draw, image, logo, side, rear };
})();
