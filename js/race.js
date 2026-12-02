// ===== Гоночный движок: трасса, физика, ИИ, снаряды =====
const R = {
  SEG: 200, RUMBLE: 3, ROADW: 2000, CAMH: 1000, DRAW: 220,
  DEPTH: 1 / Math.tan((100 / 2) * Math.PI / 180),
};
R.PLAYERZ = R.CAMH * R.DEPTH;

const OBST = { battery: { w: 380, n: 'Аккумулятор' }, pallet: { w: 560, n: 'Паллет' }, scrubber: { w: 520, n: 'Поломойка' } };
// Рабочие в оранжевых жилетах, перебегающие дорогу: очки за каждого сбитого, бонусный выстрел за каждые PED.bonus очков
const PED = { hw: 0.08, pts: 250, bonus: 1000, maxAmmo: 6, respawn: 6 };
const SIDEW = { rack: 1500, boxes: 650, banner: 1300, scrubberParked: 520, lamp: 380, tree: 1300, bush: 700, flag: 380, house: 2600, van: 1500, neonPole: 420 };

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;

const Race = {
  st: null, input: { left: false, right: false, gas: false, brake: false, steer: 0, throw: false, autoGas: false },
  onLocalState: null, onThrow: null, onHit: null, onFinish: null, onSfx: null, onQuality: null,

  // ---------- Постройка трассы ----------
  build(track, mode, seed) {
    const segs = []; const rnd = rng(seed);
    const lastY = () => segs.length ? segs[segs.length - 1].p2.world.y : 0;
    const addSeg = (curve, y) => { const n = segs.length;
      segs.push({ index: n, curve, sprites: [], obst: [], color: Math.floor(n / R.RUMBLE) % 2,
        p1: { world: { y: lastY(), z: n * R.SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (n + 1) * R.SEG }, camera: {}, screen: {} } }); };
    const eIn = (a, b, p) => a + (b - a) * p * p, eIO = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5);
    const addRoad = (en, ho, le, curve, h) => { const sy = lastY(), ey = sy + h * R.SEG, t = en + ho + le;
      for (let n = 0; n < en; n++) addSeg(eIn(0, curve, n / en), eIO(sy, ey, n / t));
      for (let n = 0; n < ho; n++) addSeg(curve, eIO(sy, ey, (en + n) / t));
      for (let n = 0; n < le; n++) addSeg(eIO(curve, 0, n / le), eIO(sy, ey, (en + ho + n) / t)); };

    const ring = mode === 'ring';
    addRoad(10, 30, 10, 0, 0);
    if (ring) track.layout.forEach(l => addRoad(...l));
    else { // спринт: раскладка трижды, перетасованная
      for (let k = 0; k < 3; k++) { const L = track.layout.slice(1).sort(() => rnd() - 0.5); L.forEach(l => addRoad(l[0], l[1], l[2], l[3] * (k % 2 ? -1 : 1), l[4])); }
      addRoad(20, 60, 20, 0, 0); }
    if (ring) { addRoad(20, 20, 20, 0, -lastY() / R.SEG); }
    const len = segs.length;

    // старт/финиш
    const startSeg = ring ? 0 : 20; const finishSeg = ring ? 0 : len - 70;
    for (let i = 0; i < 2; i++) { segs[(startSeg + i) % len].start = true; segs[(finishSeg + i) % len].start = true; }

    // декор по сторонам
    const th = THEMES[track.theme];
    for (let i = 4; i < len; i += 3 + Math.floor(rnd() * 5)) {
      const side = rnd() < 0.5 ? -1 : 1; const kind = th.side[Math.floor(rnd() * th.side.length)];
      segs[i].sprites.push({ kind, offset: side * (1.25 + rnd() * 0.9) });
      if (rnd() < 0.35) segs[i].sprites.push({ kind: th.side[Math.floor(rnd() * th.side.length)], offset: -side * (1.3 + rnd() * 0.8) });
    }
    if (!ring) segs[finishSeg].sprites.push({ kind: 'banner', offset: -1.3 }, { kind: 'banner', offset: 1.3 });
    segs[startSeg].sprites.push({ kind: 'banner', offset: -1.3 }, { kind: 'banner', offset: 1.3 });

    // препятствия
    const types = ['scrubber']; // на дороге — только поломоечные машины
    const gapMin = ring ? 28 : 16, gapVar = ring ? 30 : 18;
    for (let i = startSeg + 40; i < (ring ? len - 20 : finishSeg - 10); i += gapMin + Math.floor(rnd() * gapVar)) {
      const n = (!ring && rnd() < 0.35) ? 2 : 1; const used = [];
      for (let j = 0; j < n; j++) { let x; do { x = (rnd() * 1.5 - 0.75); } while (used.some(u => Math.abs(u - x) < 0.5)); used.push(x);
        const type = types[Math.floor(rnd() * types.length)]; segs[i].obst.push({ type, x, hw: OBST[type].w / R.ROADW / 2 }); }
    }
    // рабочие: каждый ходит поперёк дороги туда‑обратно
    const peds = [];
    for (let i = startSeg + 30; i < (ring ? len - 15 : finishSeg - 8); i += 11 + Math.floor(rnd() * 13))
      peds.push({ z: i * R.SEG + R.SEG / 2, x: rnd() * 2.4 - 1.2, dir: rnd() < 0.5 ? -1 : 1, v: 0.35 + rnd() * 0.4, wait: 0, step: rnd() * 5, dead: 0, fly: 0, fdir: 1 });
    return { segs, len: len * R.SEG, ring, startSeg, finishSeg, theme: th, peds };
  },

  // ---------- Старт ----------
  start(cfg) {
    const T = this.build(cfg.track, cfg.mode, cfg.seed);
    const karts = cfg.karts.map((k, i) => {
      const car = CARS.find(c => c.id === k.car), drv = DRIVERS.find(d => d.id === k.driver);
      const row = Math.floor(i / 2), col = i % 2 ? 0.45 : -0.45;
      return { ...k, carD: car, drvD: drv, dist: -(row * 3 + 3) * R.SEG, x: col, speed: 0, steerVis: 0, slow: 0, wobble: 0,
        ammo: 2, ammoT: 0, cool: 0, score: 0, nextBonus: PED.bonus, fin: 0, finT: 0, skill: k.skill || 0.9, lane: col, laneT: 0,
        maxS: 9200 + car.stats.speed * 480, frames: Art.kartFrames(car, drv), net: null };
    });
    this.st = { cfg, T, karts, player: karts.find(k => k.id === cfg.localId), proj: [], fx: [], time: -3.5, raceT: 0,
      peds: T.peds.map(p => ({ ...p })), pop: [], bonusT: 0,
      bgOff: 0, shake: 0, splat: 0, done: false, finishedOrder: [], laps: cfg.laps || 3, endTimer: -1, pid: 0 };
    this.st.finishDist = T.ring ? this.st.laps * T.len : (T.finishSeg - T.startSeg) * R.SEG;
  },

  kz(k) { const T = this.st.T; const z = (T.ring ? 0 : T.startSeg * R.SEG) + k.dist; return T.ring ? ((z % T.len) + T.len) % T.len : clamp(z, 0, T.len - 1); },
  seg(z) { const T = this.st.T; const i = Math.floor(z / R.SEG); return T.segs[((i % T.segs.length) + T.segs.length) % T.segs.length]; },

  // ---------- Обновление ----------
  update(dt) {
    const S = this.st; if (!S) return;
    S.time += dt; if (S.time > 0 && !S.player.fin) S.raceT = S.time;
    const go = S.time >= 0, auth = S.cfg.authority;
    for (const k of S.karts) {
      if (k.type === 'remote' || (k.type === 'ai' && !auth)) { this.netLerp(k, dt); continue; }
      let inp;
      if (k.type === 'player') { const I = this.input; inp = { steer: I.steer || ((I.right ? 1 : 0) - (I.left ? 1 : 0)), gas: I.gas || I.autoGas, brake: I.brake };
        if (I.throw) { I.throw = false; this.throwFrom(k); } }
      else inp = this.ai(k, dt);
      if (!go) inp = { steer: 0, gas: false, brake: false };
      if (k.fin) inp = { steer: (0 - k.x) * 2, gas: false, brake: false };
      this.physics(k, inp, dt);
    }
    this.collideKarts();
    this.updateProj(dt);
    this.updatePeds(dt);
    // фон
    const ps = this.seg(this.kz(S.player));
    S.bgOff += ps.curve * (S.player.speed / S.player.maxS) * dt * 0.06;
    S.shake = Math.max(0, S.shake - dt * 3); S.splat = Math.max(0, S.splat - dt * 0.5);
    S.fx = S.fx.filter(f => (f.t += dt) < f.life);
    // финиш
    for (const k of S.karts) if (!k.fin && k.dist >= S.finishDist && (k.type === 'player' || (k.type === 'ai' && auth))) this.finishKart(k, S.time);
    if (S.player.fin && S.endTimer < 0) S.endTimer = 0;
    if (S.endTimer >= 0 && !S.done) { S.endTimer += dt; const allFin = S.karts.every(k => k.fin || k.type === 'ai' && !auth);
      if (S.endTimer > 9 || (allFin && S.endTimer > 1.5)) { S.done = true; this.onFinish && this.onFinish(this.standings()); } }
    // сеть
    if (this.onLocalState) { S.netT = (S.netT || 0) + dt; if (S.netT > 1 / 15) { S.netT = 0; this.onLocalState(S.karts.filter(k => k.type === 'player' || (k.type === 'ai' && auth)).map(k => this.packKart(k))); } }
  },

  finishKart(k, t) { k.fin = 1; k.finT = t; this.st.finishedOrder.push(k.id); if (k.type === 'player') this.sfx('finish'); },

  physics(k, inp, dt) {
    const st = k.carD.stats, maxS = k.maxS, seg = this.seg(this.kz(k));
    const sp = k.speed / maxS;
    const dx = dt * 2.1 * sp * (0.72 + st.handling * 0.06);
    k.x += dx * clamp(inp.steer, -1, 1);
    if (k.type === 'player') k.x -= dx * sp * seg.curve * 0.32;
    const accel = maxS * (0.11 + st.accel * 0.02);
    if (inp.gas) k.speed += accel * dt * (1 - sp * 0.35);
    else if (inp.brake) k.speed -= maxS * 1.1 * dt;
    else k.speed -= maxS * 0.22 * dt;
    if (inp.brake && inp.gas) k.speed -= maxS * 0.9 * dt;
    let cap = maxS;
    if (k.slow > 0) { k.slow -= dt; cap = maxS * 0.42; }
    if (Math.abs(k.x) > 1.05) { cap = Math.min(cap, maxS * 0.32); if (k.speed > cap) k.speed -= maxS * 1.2 * dt; }
    else if (k.speed > cap) k.speed -= maxS * 1.4 * dt;
    k.speed = clamp(k.speed, 0, maxS * 1.05);
    k.wobble = Math.max(0, k.wobble - dt);
    k.steerVis = lerp(k.steerVis, clamp(inp.steer, -1, 1), Math.min(1, dt * 8));
    // боковой декор
    if (Math.abs(k.x) > 1.15) for (const s of seg.sprites) { const w = (SIDEW[s.kind] || 800) / R.ROADW;
      const l = s.offset > 0 ? s.offset : s.offset - w, r = l + w;
      if (k.x + 0.12 > l && k.x - 0.12 < r) { k.speed = Math.min(k.speed, maxS * 0.15); k.x -= Math.sign(k.x) * 0.1; k.wobble = 0.4; if (k.type === 'player') { this.st.shake = 1; this.sfx('bump'); } break; } }
    // препятствия
    const z = this.kz(k);
    for (const sg of [seg, this.seg(z + R.SEG)]) for (const o of sg.obst) {
      if (Math.abs(k.x - o.x) < o.hw + 0.12 && k.wobble <= 0) {
        k.speed *= clamp(0.18 + st.mass * 0.035, 0.2, 0.55); k.x += (k.x > o.x ? 1 : -1) * 0.12; k.wobble = 0.8;
        if (k.type === 'player') { this.st.shake = 1.4; this.sfx('crash'); this.burst(o.type); }
      } }
    k.x = clamp(k.x, -2.6, 2.6);
    k.dist += k.speed * dt;
    // боезапас
    k.ammoT += dt; if (k.ammoT > 5 && k.ammo < 3) { k.ammo++; k.ammoT = 0; } if (k.ammo >= 3) k.ammoT = 0;
    k.cool = Math.max(0, k.cool - dt);
  },

  ai(k, dt) {
    const S = this.st, z = this.kz(k); let target = k.lane;
    k.laneT -= dt; if (k.laneT <= 0) { k.lane = (Math.random() * 1.3 - 0.65); k.laneT = 2 + Math.random() * 4; }
    for (let i = 1; i < 14; i++) { const sg = this.seg(z + i * R.SEG);
      for (const o of sg.obst) if (Math.abs(target - o.x) < o.hw + 0.22) { target = o.x + (o.x > 0 ? -1 : 1) * (o.hw + 0.3); if (Math.abs(target) > 0.9) target = o.x - Math.sign(target) * (o.hw + 0.3); } }
    const steer = clamp((target - k.x) * 3, -1, 1);
    let want = k.maxS * k.skill;
    const gap = k.dist - S.player.dist;
    if (gap < -2500) want *= 1.07; if (gap > 3500) want *= 0.92;
    if (S.cfg.mode === 'sprint') want *= 0.97;
    // кидаем
    if (k.ammo > 0 && k.cool <= 0 && S.time > 2) for (const o of S.karts) { if (o === k) continue; const d = o.dist - k.dist;
      if (d > 300 && d < 3200 && Math.abs(o.x - k.x) < 0.4 && Math.random() < dt * 0.9) { this.throwFrom(k); break; } }
    return { steer, gas: k.speed < want, brake: k.speed > want * 1.08 };
  },

  collideKarts() {
    const K = this.st.karts;
    for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
      const a = K[i], b = K[j], dd = a.dist - b.dist;
      if (Math.abs(dd) < R.SEG * 0.9 && Math.abs(a.x - b.x) < 0.27) {
        const back = dd < 0 ? a : b, front = dd < 0 ? b : a;
        if (back.type === 'remote' || (back.type === 'ai' && !this.st.cfg.authority)) continue;
        if (back.speed > front.speed) { back.speed = front.speed * 0.92; back.x += (back.x >= front.x ? 1 : -1) * 0.03; if (back.type === 'player') this.sfx('bump'); }
      } }
  },

  // ---------- Рабочие на дороге ----------
  updatePeds(dt) {
    const S = this.st, T = S.T, auth = S.cfg.authority;
    S.pop = S.pop.filter(p => (p.t += dt) < 1.2); S.bonusT = Math.max(0, S.bonusT - dt);
    for (const p of S.peds) {
      if (p.dead > 0) { p.fly += dt; p.dead -= dt;
        if (p.dead <= 0) { p.dir = Math.random() < 0.5 ? -1 : 1; p.x = -p.dir * 1.45; p.wait = 0.5; p.fly = 0; } // вышел снова с обочины
        continue; }
      p.step += dt;
      if (p.wait > 0) p.wait -= dt;
      else { p.x += p.dir * p.v * dt; if (Math.abs(p.x) > 1.45) { p.x = Math.sign(p.x) * 1.45; p.dir = -p.dir; p.wait = 0.6 + Math.random() * 1.8; } }
      for (const k of S.karts) {
        if (!(k.type === 'player' || (k.type === 'ai' && auth)) || k.fin) continue;
        let d = p.z - this.kz(k); if (T.ring) { d = ((d % T.len) + T.len) % T.len; if (d > T.len / 2) d -= T.len; }
        if (d > -80 && d < R.SEG * 1.1 && Math.abs(k.x - p.x) < PED.hw + 0.13 && k.speed > k.maxS * 0.15) {
          p.dead = PED.respawn; p.fly = 0; p.fdir = k.x > p.x ? -1 : 1; k.speed *= 0.9;
          if (k.type === 'player') this.pedScore(k);
          break; }
      }
    }
  },
  pedScore(k) {
    const S = this.st; k.score += PED.pts; S.pop.push({ t: 0, txt: '+' + PED.pts }); this.sfx('ped');
    while (k.score >= k.nextBonus) { k.nextBonus += PED.bonus; k.ammo = Math.min(PED.maxAmmo, k.ammo + 1); S.bonusT = 1.6; this.sfx('bonus'); }
    for (let i = 0; i < 10; i++) S.fx.push({ x: (Math.random() - 0.5) * 0.4, y: 0.25, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 1.2 - 0.3, t: 0, life: 0.7, col: i % 2 ? '#ff7a1a' : '#e8edf2' });
  },

  // ---------- Снаряды ----------
  throwFrom(k) {
    const S = this.st; if (S.time < 0 || k.ammo <= 0 || k.cool > 0 || k.fin) return;
    k.ammo--; k.cool = 0.6;
    let tgt = null, best = 1e9; for (const o of S.karts) { if (o === k) continue; const d = o.dist - k.dist; if (d > 0 && d < 5000 && d < best) { best = d; tgt = o; } }
    const p = { id: k.id + ':' + (S.pid++), owner: k.id, dist: k.dist + 120, x: k.x, speed: k.speed + 6500, t: 0, life: 1.7, target: tgt ? tgt.id : null };
    S.proj.push(p); if (k.type === 'player') this.sfx('throw');
    this.onThrow && this.onThrow(p);
  },
  remoteThrow(p) { if (!this.st.proj.find(q => q.id === p.id)) this.st.proj.push({ ...p, t: 0 }); },
  updateProj(dt) {
    const S = this.st;
    for (const p of S.proj) {
      p.t += dt; p.dist += p.speed * dt;
      const tg = p.target && S.karts.find(k => k.id === p.target); if (tg) p.x += clamp(tg.x - p.x, -1, 1) * Math.min(1, dt * 2.2);
      for (const k of S.karts) { if (k.id === p.owner || p.dead) continue;
        if (Math.abs(k.dist - p.dist) < 220 && Math.abs(k.x - p.x) < 0.24) { p.dead = true;
          // свои снаряды запоминаем: подтверждение попадания по сети придёт после удаления
          if (p.owner === S.player.id) (S.myDeadProj = S.myDeadProj || {})[p.id] = true;
          if (k.type === 'player' || (k.type === 'ai' && S.cfg.authority)) this.applyHit(k, p.id); } }
    }
    S.proj = S.proj.filter(p => !p.dead && p.t < p.life);
  },
  applyHit(k, pid) {
    const m = k.carD.stats.mass; k.slow = 2.6 - m * 0.12; k.speed *= 0.55; k.wobble = 0.5;
    if (k.type === 'player') { this.st.splat = 1; this.st.shake = 0.8; this.sfx('splat'); }
    this.qualityCheck(pid);
    this.onHit && this.onHit(k.id, pid);
  },
  remoteHit(kid, pid) { const S = this.st; const p = S.proj.find(q => q.id === pid); if (p) p.dead = true; const k = S.karts.find(q => q.id === kid); if (k) k.slow = Math.max(k.slow, 2); this.qualityCheck(pid); },
  // мем «Качественно» — только когда снаряд локального игрока попал в цель
  qualityCheck(pid) { const S = this.st; if (!S) return; const p = S.proj.find(q => q.id === pid);
    if ((p && p.owner === S.player.id) || (S.myDeadProj && S.myDeadProj[pid])) this.onQuality && this.onQuality(); },

  burst(type) { const S = this.st; const col = type === 'battery' ? '#2f86d8' : type === 'pallet' ? '#c99a5b' : '#e9eef3';
    for (let i = 0; i < 14; i++) S.fx.push({ x: (Math.random() - 0.5) * 0.4, y: 0.2, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 1.2 - 0.3, t: 0, life: 0.8, col }); },
  sfx(n) { this.onSfx && this.onSfx(n); },

  // ---------- Сеть ----------
  packKart(k) { return { id: k.id, d: Math.round(k.dist), x: +k.x.toFixed(3), s: Math.round(k.speed), v: +k.steerVis.toFixed(2), sl: k.slow > 0 ? 1 : 0, f: k.fin, ft: k.finT }; },
  applyRemote(arr) { const S = this.st; if (!S) return;
    for (const r of arr) { const k = S.karts.find(q => q.id === r.id); if (!k || k.type === 'player') continue; if (k.type === 'ai' && S.cfg.authority) continue;
      k.net = r; if (r.f && !k.fin) { k.fin = 1; k.finT = r.ft; S.finishedOrder.push(k.id); } k.slow = r.sl ? Math.max(k.slow, 0.1) : 0; } },
  netLerp(k, dt) { const r = k.net; if (!r) return;
    k.speed = r.s; r.d += r.s * dt; // экстраполяция
    k.dist = Math.abs(r.d - k.dist) > 3000 ? r.d : lerp(k.dist, r.d, Math.min(1, dt * 10));
    k.x = lerp(k.x, r.x, Math.min(1, dt * 10)); k.steerVis = r.v; k.slow = Math.max(0, k.slow - dt); },

  standings() {
    const S = this.st;
    return S.karts.slice().sort((a, b) => { if (a.fin && b.fin) return a.finT - b.finT; if (a.fin) return -1; if (b.fin) return 1; return b.dist - a.dist; })
      .map((k, i) => ({ place: i + 1, id: k.id, name: k.name, car: k.carD.name, color: k.carD.body, drv: k.drvD, me: k === S.player, time: k.fin ? k.finT : null, type: k.type }));
  },
  lapOf(k) { const S = this.st; return S.T.ring ? clamp(Math.floor(Math.max(0, k.dist) / S.T.len) + 1, 1, S.laps) : 1; },
};
