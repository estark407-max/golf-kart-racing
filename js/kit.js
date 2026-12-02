// ===== Общие инструменты рисования =====
const K = {
  rr(g, x, y, w, h, r) {
    if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  },
  ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); },
  shade(hex, amt) {
    let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16); const f = v => Math.max(0, Math.min(255, v + amt));
    return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
  },
  fs(g, fill, stroke = '#15161a', lw = 2.5) { g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } },
  lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => gr.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)); return gr; },
  rg(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s)); return gr; },
  poly(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); },
  line(g, pts, col, lw, cap = 'round') { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); },
  tube(g, pts, col, lw) { K.line(g, pts, '#111', lw + 3); K.line(g, pts, col, lw); K.line(g, pts, 'rgba(255,255,255,.35)', Math.max(1, lw / 4)); },
  gloss(g, x, y, w, h, a = 0.35) { g.fillStyle = `rgba(255,255,255,${a})`; K.rr(g, x, y, w, h, h / 2); g.fill(); },

  // колесо сбоку: стили — sport, steel, offroad, chrome, micro, retro, van
  wheel(g, x, y, r, style) {
    // шина
    K.ell(g, x, y, r, r); K.fs(g, K.rg(g, x - r * 0.2, y - r * 0.2, r * 0.3, r, ['#3a3b40', '#151518']), '#0b0b0c', 2.5);
    if (style === 'offroad') { g.strokeStyle = '#0b0b0c'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2;
      g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
    const rim = { sport: 0.68, steel: 0.55, offroad: 0.56, chrome: 0.74, micro: 0.66, retro: 0.68, van: 0.62 }[style] || 0.6;
    const R = r * rim;
    const cols = { sport: ['#2b2c30', '#c9ccd2'], steel: ['#b9bec6', '#6b7079'], offroad: ['#1f2023', '#9aa0a8'], chrome: ['#141416', '#e9ecef'],
      micro: ['#18191c', '#d9dce0'], retro: ['#1c1d20', '#55585e'], van: ['#c9ccd1', '#8d9199'] }[style] || ['#999', '#666'];
    K.ell(g, x, y, R, R); K.fs(g, K.lg(g, x, y - R, x, y + R, [K.shade(cols[0], 30), cols[0]]), '#111', 2);
    g.lineCap = 'round';
    if (style === 'sport' || style === 'micro') { // 5 двойных спиц
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2;
        for (const d of [-0.13, 0.13]) { g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.25, y + Math.sin(a) * R * 0.25); g.lineTo(x + Math.cos(a + d) * R * 0.92, y + Math.sin(a + d) * R * 0.92);
          g.strokeStyle = cols[1]; g.lineWidth = R * 0.13; g.stroke(); } } }
    else if (style === 'chrome') { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2;
      g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2); g.quadraticCurveTo(x + Math.cos(a + 0.25) * R * 0.6, y + Math.sin(a + 0.25) * R * 0.6, x + Math.cos(a + 0.35) * R * 0.95, y + Math.sin(a + 0.35) * R * 0.95);
      g.strokeStyle = i % 2 ? cols[1] : '#9aa0a8'; g.lineWidth = R * 0.07; g.stroke(); }
      K.ell(g, x, y, R * 0.95, R * 0.95); g.strokeStyle = '#e9ecef'; g.lineWidth = 2; g.stroke(); }
    else if (style === 'steel' || style === 'van') { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
      K.ell(g, x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.11, R * 0.11); g.fillStyle = cols[1]; g.fill(); }
      K.ell(g, x, y, R * 0.8, R * 0.8); g.strokeStyle = cols[1]; g.lineWidth = 2; g.stroke(); }
    else if (style === 'offroad') { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.ell(g, x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.6, R * 0.14, R * 0.14); g.fillStyle = '#000'; g.fill(); }
      K.ell(g, x, y, R * 0.42, R * 0.42); K.fs(g, cols[1], '#111', 1.5); }
    else if (style === 'retro') { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.25, y + Math.sin(a) * R * 0.25);
      g.lineTo(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92); g.strokeStyle = cols[1]; g.lineWidth = R * 0.2; g.stroke(); } }
    K.ell(g, x, y, R * 0.2, R * 0.2); K.fs(g, style === 'micro' ? '#2f6fd6' : '#3b3d42', '#111', 1.5);
    g.fillStyle = 'rgba(255,255,255,.18)'; K.ell(g, x - R * 0.35, y - R * 0.4, R * 0.35, R * 0.18, -0.6); g.fill();
  },
  // шина сзади (прямоугольник с протектором)
  tireRear(g, x, y, w, h, tread = true) {
    K.rr(g, x - w / 2, y - h, w, h, w * 0.3); K.fs(g, K.lg(g, x - w / 2, 0, x + w / 2, 0, ['#111', '#34353a', '#111']), '#060607', 2.5);
    if (tread) { g.strokeStyle = '#0a0a0b'; g.lineWidth = 2.5; for (let i = 1; i < 7; i++) { const yy = y - h * i / 7; g.beginPath(); g.moveTo(x - w / 2 + 4, yy); g.lineTo(x, yy + 3); g.lineTo(x + w / 2 - 4, yy); g.stroke(); } }
  },
  shadow(g, x, y, rx, ry) { K.ell(g, x, y, rx, ry); g.fillStyle = 'rgba(0,0,0,.33)'; g.fill(); },
  mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round'; return [c, g]; },
};
