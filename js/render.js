// ===== Псевдо‑3D рендер и HUD =====
const Render = (() => {
  const bgCache = {};
  function bgLayer(type, th) {
    if (bgCache[type]) return bgCache[type];
    const c = document.createElement('canvas'); c.width = 1600; c.height = 400; const g = c.getContext('2d'); const rnd = rng(7);
    if (type === 'hills') {
      g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 9; i++) { const x = rnd() * 1600, y = 40 + rnd() * 120; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * 30, y + (j % 2) * 8, 40, 22, 0, 0, 7); g.fill(); } }
      g.fillStyle = '#7cbf63'; g.beginPath(); g.moveTo(0, 400); for (let x = 0; x <= 1600; x += 20) g.lineTo(x, 300 - Math.sin(x / 1600 * Math.PI * 6) * 50 - Math.sin(x / 1600 * Math.PI * 14) * 18); g.lineTo(1600, 400); g.fill();
      g.fillStyle = '#4f9a45'; g.beginPath(); g.moveTo(0, 400); for (let x = 0; x <= 1600; x += 20) g.lineTo(x, 350 - Math.sin(x / 1600 * Math.PI * 10 + 1) * 30); g.lineTo(1600, 400); g.fill();
    } else if (type === 'warehouse') {
      g.fillStyle = '#5d636e'; g.fillRect(0, 140, 1600, 260);
      g.strokeStyle = '#4c515b'; g.lineWidth = 2; for (let y = 150; y < 400; y += 18) for (let x = (y / 18 % 2) * 20; x < 1600; x += 40) g.strokeRect(x, y, 40, 18);
      for (let i = 0; i < 8; i++) { const x = i * 200 + 30; g.fillStyle = '#b84a2a'; g.fillRect(x, 170, 8, 230); g.fillRect(x + 140, 170, 8, 230);
        for (let y = 200; y < 400; y += 60) { g.fillRect(x, y, 148, 6); g.fillStyle = '#a88a5c'; g.fillRect(x + 10, y - 34, 50, 34); g.fillRect(x + 76, y - 26, 56, 26); g.fillStyle = '#b84a2a'; } }
      g.fillStyle = '#fff6cf'; for (let i = 0; i < 10; i++) { g.fillRect(i * 160 + 40, 40, 80, 10); }
      g.fillStyle = '#c8d92c'; g.fillRect(620, 180, 150, 60); g.fillStyle = '#222'; g.font = 'bold 26px sans-serif'; g.fillText('ТРОЙКА', 640, 222);
    } else {
      const night = type === 'citynight';
      if (night) { g.fillStyle = '#fff'; for (let i = 0; i < 120; i++) g.fillRect(rnd() * 1600, rnd() * 200, 2, 2); }
      for (let L = 0; L < 2; L++) for (let x = 0; x < 1600;) { const w = 60 + rnd() * 90, h = 100 + rnd() * 200 - L * 60;
        g.fillStyle = night ? (L ? '#151735' : '#0e1028') : (L ? '#b0646a' : '#8c4a5e'); g.fillRect(x, 400 - h, w, h);
        g.fillStyle = night ? (rnd() < 0.5 ? '#ff2fa8' : '#ffe680') : 'rgba(255,230,160,.7)';
        for (let yy = 400 - h + 12; yy < 390; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 18) if (rnd() < (night ? 0.4 : 0.3)) g.fillRect(xx, yy, 9, 12);
        x += w + 4; }
    }
    return (bgCache[type] = c);
  }

  function project(p, cx, cy, cz, W, H) {
    p.camera.x = -cx; p.camera.y = p.world.y - cy; p.camera.z = p.world.z - cz;
    p.screen.scale = R.DEPTH / p.camera.z;
    p.screen.x = Math.round(W / 2 + p.screen.scale * p.camera.x * W / 2);
    p.screen.y = Math.round(H / 2 - p.screen.scale * p.camera.y * H / 2);
    p.screen.w = Math.round(p.screen.scale * R.ROADW * W / 2);
  }
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }

  function drawSeg(g, W, s, p1, p2, th, fog) {
    const c = s.color, lanes = 3;
    g.fillStyle = th.ground[c]; g.fillRect(0, p2.y, W, p1.y - p2.y);
    const r1 = p1.w / 7, r2 = p2.w / 7;
    poly(g, p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, th.rumble[c]);
    poly(g, p1.x + p1.w + r1, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x + p2.w + r2, p2.y, th.rumble[c]);
    if (s.start) { const n = 8; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n;
        poly(g, p1.x + p1.w * a, p1.y, p1.x + p1.w * b, p1.y, p2.x + p2.w * b, p2.y, p2.x + p2.w * a, p2.y, (i + s.index) % 2 ? '#111' : '#fff'); } }
    else {
      poly(g, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y, th.road[c]);
      if (c === 0) { const l1 = p1.w / 40, l2 = p2.w / 40; for (let i = 1; i < lanes; i++) { const a = -1 + 2 * i / lanes;
        poly(g, p1.x + p1.w * a - l1 / 2, p1.y, p1.x + p1.w * a + l1 / 2, p1.y, p2.x + p2.w * a + l2 / 2, p2.y, p2.x + p2.w * a - l2 / 2, p2.y, th.lane); } }
    }
    if (fog > 0) { g.globalAlpha = fog; g.fillStyle = th.fog; g.fillRect(0, p2.y, W, p1.y - p2.y); g.globalAlpha = 1; }
  }

  function sprite(g, W, img, worldW, scale, x, y, ox, oy, clipY, alpha) {
    const dw = worldW * scale * W / 2, dh = dw * img.height / img.width;
    if (dw < 1 || dw > W * 3) return;
    const dx = x + dw * ox, dy = y + dh * oy;
    const clipH = clipY ? Math.max(0, dy + dh - clipY) : 0;
    if (clipH >= dh) return;
    if (alpha !== undefined) g.globalAlpha = alpha;
    g.drawImage(img, 0, 0, img.width, img.height - img.height * clipH / dh, dx, dy, dw, dh - clipH);
    g.globalAlpha = 1;
  }

  function frameOf(k) { return k.frames[Math.round(clamp(k.steerVis, -1, 1) * 2) + 2]; }

  function draw(g, W, H) {
    const S = Race.st; if (!S) return; const T = S.T, th = T.theme, P = S.player;
    const pz = Race.kz(P);
    let camZ = pz - R.PLAYERZ; if (T.ring) camZ = ((camZ % T.len) + T.len) % T.len; else camZ = Math.max(0, camZ);
    const base = Race.seg(camZ), basePct = (camZ % R.SEG) / R.SEG;
    const ps = Race.seg(pz), pPct = (pz % R.SEG) / R.SEG;
    const pY = lerp(ps.p1.world.y, ps.p2.world.y, pPct);
    const shx = S.shake ? (Math.random() - 0.5) * 14 * S.shake : 0, shy = S.shake ? (Math.random() - 0.5) * 10 * S.shake : 0;
    g.save(); g.translate(shx, shy);
    // небо
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.sky[1]); g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
    const bg = bgLayer(th.bg, th); const bh = H * 0.5, bw = bg.width * bh / bg.height;
    let ox = ((-S.bgOff * bw) % bw + bw) % bw; const by = H * 0.5 - bh + 8 + clamp(pY / 60, -40, 40);
    for (let x = ox - bw; x < W; x += bw) g.drawImage(bg, x, by, bw, bh);
    g.fillStyle = th.ground[0]; g.fillRect(-20, by + bh - 2, W + 40, H);

    // дорога
    const segs = T.segs, N = segs.length; let maxy = H, x = 0, dx = -(base.curve * basePct);
    const camX = P.x * R.ROADW, camY = pY + R.CAMH;
    // ширина кадра машины игрока на экране и та же ширина в мире — соперники рисуются в том же масштабе
    const KW = Math.min(W * 0.34, H * 0.47), KWW = KW * 2 * R.CAMH / W;
    const vis = [];
    for (let n = 0; n < R.DRAW; n++) {
      const idx = base.index + n; if (!T.ring && idx >= N) break;
      const s = segs[idx % N], loop = idx >= N ? T.len : 0;
      project(s.p1, camX - x, camY, camZ - loop, W, H); project(s.p2, camX - x - dx, camY, camZ - loop, W, H);
      x += dx; dx += s.curve; s.clip = maxy; s.vis = n; vis.push(s);
      if (s.p1.camera.z <= R.DEPTH || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
      drawSeg(g, W, s, s.p1.screen, s.p2.screen, th, Math.pow(n / R.DRAW, 2) * 0.85);
      maxy = s.p1.screen.y;
    }
    // спрайты: декор, препятствия, карты, снаряды
    const bucket = new Map();
    const put = (z, o) => { const s = Race.seg(z); if (!bucket.has(s.index)) bucket.set(s.index, []); bucket.get(s.index).push(o); };
    for (const k of S.karts) if (k !== P) put(Race.kz(k), { k, z: Race.kz(k) });
    for (const w of S.peds) if (w.dead <= 0 || w.fly < 0.9) put(w.z, { w, z: w.z });
    for (const p of S.proj) { const z = (T.ring ? 0 : T.startSeg * R.SEG) + p.dist; put(T.ring ? ((z % T.len) + T.len) % T.len : z, { p, z }); }
    for (let i = vis.length - 1; i > 0; i--) {
      const s = vis[i], sc = s.p1.screen.scale; if (s.p1.camera.z <= R.DEPTH) continue;
      for (const sp of s.sprites) { const img = Art.prop(sp.kind);
        sprite(g, W, img, SIDEW[sp.kind] || 800, sc, s.p1.screen.x + sc * sp.offset * R.ROADW * W / 2, s.p1.screen.y, sp.offset < 0 ? -1 : 0, -1, s.clip); }
      for (const o of s.obst) sprite(g, W, Art.prop(o.type), OBST[o.type].w * 1.15, sc, s.p1.screen.x + sc * o.x * R.ROADW * W / 2, s.p1.screen.y, -0.5, -1, s.clip);
      const items = bucket.get(s.index); if (!items) continue;
      for (const it of items) {
        const pct = (it.z % R.SEG) / R.SEG, scl = lerp(s.p1.screen.scale, s.p2.screen.scale, pct);
        const sx = lerp(s.p1.screen.x, s.p2.screen.x, pct), sy = lerp(s.p1.screen.y, s.p2.screen.y, pct);
        if (it.k) { const k = it.k; const X = sx + scl * k.x * R.ROADW * W / 2;
          sprite(g, W, frameOf(k), KWW, scl, X, sy, -0.5, -1, s.clip);
          const nw = KWW * 0.79 * scl * W / 2, fh = KWW * scl * W / 2 * k.frames[0].height / k.frames[0].width * (1 - (k.frames.top || 0)); if (nw > 18) { g.font = `bold ${clamp(nw / 9, 9, 16)}px sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.55)';
            const ty = sy - fh + 6; if (ty < s.clip) { const tw = g.measureText(k.name).width + 10, av = clamp(nw / 3.2, 20, 44); g.fillRect(X - tw / 2, ty - 14, tw, 18); g.drawImage(Art.avatar(k.drvD), X - tw / 2 - av - 2, ty - av + 3, av, av); g.fillStyle = k.type === 'remote' ? '#7dff9a' : '#fff'; g.fillText(k.name, X, ty); } }
          if (k.slow > 0) sprite(g, W, Art.prop('poop'), 180, scl, X, sy - fh * 0.88, -0.5, -1, s.clip);
        } else if (it.w) { const w = it.w, base = sx + scl * w.x * R.ROADW * W / 2;
          if (w.dead > 0) { const f = w.fly / 0.9, h = Math.sin(f * Math.PI) * 900 * scl * H / 2;
            sprite(g, W, Art.prop('workerHit' + (w.fdir < 0 ? 'L' : '')), 300, scl, base + w.fdir * f * 700 * scl * W / 2, sy - h, -0.5, -1, s.clip, 1 - f * 0.6); }
          else sprite(g, W, Art.prop('worker' + (w.wait > 0 ? 0 : Math.floor(w.step * 7) % 2) + (w.dir < 0 ? 'L' : '')), 300, scl, base, sy, -0.5, -1, s.clip);
        } else { const p = it.p; const h = Math.sin(p.t / p.life * Math.PI) * 500 + 120;
          sprite(g, W, Art.prop('poop'), 230, scl, sx + scl * p.x * R.ROADW * W / 2, sy - h * scl * H / 2, -0.5, -1, s.clip); }
      }
    }
    // игрок
    const kw = KW, kh = kw * P.frames[0].height / P.frames[0].width;
    const bounce = Math.sin(S.time * 30) * (P.speed / P.maxS) * 1.5 + (P.wobble > 0 ? Math.sin(S.time * 60) * 4 : 0);
    const pxs = W / 2 - kw / 2, pys = H - kh - H * 0.02 + bounce;
    g.drawImage(frameOf(P), pxs, pys, kw, kh);
    if (P.slow > 0) g.drawImage(Art.prop('poop'), W / 2 - kw * 0.1, pys + kh * 0.02, kw * 0.2, kw * 0.2);
    if (Math.abs(P.x) > 1.05 && P.speed > 500) { g.fillStyle = 'rgba(150,120,80,.5)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(pxs + Math.random() * kw, pys + kh - Math.random() * 20, 6 + Math.random() * 10, 0, 7); g.fill(); } }
    for (const f of S.fx) { const t = f.t; g.fillStyle = f.col; g.fillRect(W / 2 + (f.x + f.vx * t) * kw, pys + kh * 0.3 + (f.vy * t + 2 * t * t) * kh, 10, 8); }
    g.restore();

    // клякса на экране
    if (S.splat > 0) { g.globalAlpha = Math.min(0.85, S.splat * 1.4); const sr = rng(3);
      for (let i = 0; i < 7; i++) { const cx = sr() * W, cy = sr() * H * 0.7, r = 40 + sr() * 80; g.fillStyle = '#6b3f18'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
        for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(cx + Math.cos(j) * r, cy + Math.sin(j * 1.7) * r, r * 0.3, 0, 7); g.fill(); } }
      g.globalAlpha = 1; }
    hud(g, W, H);
  }

  function fmt(t) { t = Math.max(0, t); const m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); }

  function hud(g, W, H) {
    const S = Race.st, P = S.player, u = clamp(Math.min(W, H) / 420, 0.75, 1.6);
    const st = Race.standings();
    g.textAlign = 'left'; g.font = `bold ${13 * u}px sans-serif`;
    const rowH = 25 * u, bw = 165 * u;
    g.fillStyle = 'rgba(0,0,0,.45)'; Art.rr(g, 8, 8, bw, rowH * st.length + 8, 8); g.fill();
    st.forEach((r, i) => { const y = 12 + i * rowH;
      if (r.me) { g.fillStyle = 'rgba(255,215,64,.35)'; g.fillRect(10, y, bw - 4, rowH); }
      g.fillStyle = '#ffd740'; g.fillText(r.place, 16, y + rowH * 0.75);
      g.drawImage(Art.avatar(r.drv), 28 * u, y + 1, rowH - 2, rowH - 2);
      g.font = `bold ${14 * u}px sans-serif`;
      g.fillStyle = r.type === 'remote' ? '#7dff9a' : '#fff'; g.fillText(r.name.slice(0, 12) + (r.time ? ' ✓' : ''), 28 * u + rowH + 4, y + rowH * 0.7); });
    // место + круг
    const myPlace = st.find(r => r.me).place;
    g.textAlign = 'right'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 5 * u;
    g.font = `900 ${44 * u}px sans-serif`; g.strokeText(myPlace + '/' + st.length, W - 12, 50 * u); g.fillText(myPlace + '/' + st.length, W - 12, 50 * u);
    g.font = `bold ${16 * u}px sans-serif`;
    const info = S.T.ring ? `Круг ${Race.lapOf(P)}/${S.laps}` : `Спринт ${Math.floor(clamp(P.dist / S.finishDist, 0, 1) * 100)}%`;
    g.strokeText(info, W - 12, 74 * u); g.fillText(info, W - 12, 74 * u);
    g.strokeText(fmt(S.raceT), W - 12, 96 * u); g.fillText(fmt(S.raceT), W - 12, 96 * u);
    // спидометр и снаряды
    const kmh = Math.round(P.speed / P.maxS * (30 + P.carD.stats.speed * 4));
    g.textAlign = 'center'; g.font = `900 ${26 * u}px sans-serif`; const sx = W / 2, sy = H - 8 * u;
    g.strokeText(kmh + ' км/ч', sx, sy); g.fillStyle = '#ffd740'; g.fillText(kmh + ' км/ч', sx, sy);
    for (let i = 0; i < Math.max(3, P.ammo); i++) { g.globalAlpha = i < P.ammo ? 1 : 0.25; g.drawImage(Art.prop('poop'), W - 40 * u - i * 34 * u, 104 * u, 32 * u, 32 * u); }
    g.globalAlpha = 1;
    // очки за сбитых рабочих
    g.textAlign = 'right'; g.font = `900 ${22 * u}px sans-serif`; g.lineWidth = 5 * u; g.strokeStyle = '#000';
    const sc = `Очки: ${P.score}`; g.strokeText(sc, W - 12, 160 * u); g.fillStyle = '#ff9a3c'; g.fillText(sc, W - 12, 160 * u);
    g.font = `bold ${12 * u}px sans-serif`; g.lineWidth = 3 * u; const nx = `до доп. выстрела: ${P.nextBonus - P.score}`;
    g.strokeText(nx, W - 12, 178 * u); g.fillStyle = '#fff'; g.fillText(nx, W - 12, 178 * u);
    for (const p of S.pop) { const a = 1 - p.t / 1.2; g.globalAlpha = a; g.textAlign = 'center'; g.font = `900 ${34 * u}px sans-serif`; g.lineWidth = 6 * u;
      g.strokeText(p.txt, W / 2, H * 0.5 - p.t * 80 * u); g.fillStyle = '#ff9a3c'; g.fillText(p.txt, W / 2, H * 0.5 - p.t * 80 * u); }
    g.globalAlpha = 1;
    if (S.bonusT > 0) { g.textAlign = 'center'; g.font = `900 ${40 * u}px sans-serif`; g.lineWidth = 7 * u; g.strokeText('+1 ВЫСТРЕЛ 💩', W / 2, H * 0.3); g.fillStyle = '#7dff3a'; g.fillText('+1 ВЫСТРЕЛ 💩', W / 2, H * 0.3); }
    if (!S.T.ring) { const bwid = W * 0.4; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(W / 2 - bwid / 2, 10, bwid, 8 * u);
      for (const k of S.karts) { const p = clamp(k.dist / S.finishDist, 0, 1); g.fillStyle = k === P ? '#ffd740' : k.carD.body; g.fillRect(W / 2 - bwid / 2 + p * bwid - 3, 8, 6, 12 * u); } }
    // отсчёт
    if (S.time < 1) { const n = Math.ceil(-S.time); const txt = S.time < 0 ? (n > 3 ? '' : String(n)) : 'ПОЕХАЛИ!';
      if (txt) { g.font = `900 ${90 * u}px sans-serif`; g.lineWidth = 10 * u; g.strokeText(txt, W / 2, H * 0.42); g.fillStyle = S.time < 0 ? '#fff' : '#7dff3a'; g.fillText(txt, W / 2, H * 0.42); } }
    if (P.fin && !S.done) { g.font = `900 ${54 * u}px sans-serif`; g.lineWidth = 8 * u; g.strokeText('ФИНИШ!', W / 2, H * 0.35); g.fillStyle = '#ffd740'; g.fillText('ФИНИШ!', W / 2, H * 0.35); }
  }
  return { draw, fmt };
})();
