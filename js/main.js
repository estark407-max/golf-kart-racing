// ===== Меню, ввод, звук, игровой цикл =====
(() => {
  const $ = id => document.getElementById(id);
  const cv = $('game'), g = cv.getContext('2d');
  const isTouch = ('ontouchstart' in window) || matchMedia('(pointer: coarse)').matches;
  const store = { get(k, d) { try { const v = localStorage.getItem('gkr_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('gkr_' + k, JSON.stringify(v)); } catch (e) {} } };

  const sel = Object.assign({ driver: 'beard', car: 'shuttle', track: 'warehouse', mode: 'ring', laps: 3 }, store.get('sel', {}));
  if (!CARS.some(c => c.id === sel.car)) sel.car = 'evo'; // машина из старого сохранения, которой больше нет
  if (!DRIVERS.some(d => d.id === sel.driver)) sel.driver = 'beard';
  let name = store.get('name', '') || '';
  let mode = 'menu', paused = false, lastCfg = null, setupCtx = 'solo', tab = 'driver';
  $('nameInput').value = name;
  $('optAutoGas').checked = store.get('autogas', isTouch);
  $('optSound').checked = store.get('sound', true);

  const myName = () => (($('nameInput').value || '').trim() || DRIVERS.find(d => d.id === sel.driver).name).slice(0, 12);
  const save = () => { store.set('sel', sel); store.set('name', $('nameInput').value.trim()); };

  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

  // ---------- Главная картинка ----------
  function drawHero() {
    const c = $('mainHero'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    [['retro', 'p5', 470, 30], ['evo', 'chief', 250, 20], ['shuttle', 'beard', 20, 40]].forEach(([ci, di, px, py]) =>
      x.drawImage(Art.sideImage(CARS.find(q => q.id === ci), DRIVERS.find(q => q.id === di), 300, 192), px, py + 30));
  }

  // ---------- Экран выбора ----------
  function statBars(st) { const L = { speed: 'Скорость', accel: 'Разгон', handling: 'Управл.', mass: 'Масса' };
    return '<div class="stats">' + Object.keys(L).map(k => `<div class="stat"><span>${L[k]}</span><div class="bar"><i style="width:${st[k] * 10}%"></i></div></div>`).join('') + '</div>'; }
  function trackPreview(t) {
    const th = THEMES[t.theme], c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 90); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, 320, 90);
    x.fillStyle = th.ground[0]; x.fillRect(0, 90, 320, 90);
    x.fillStyle = th.rumble[0]; x.beginPath(); x.moveTo(150, 90); x.lineTo(170, 90); x.lineTo(300, 180); x.lineTo(20, 180); x.fill();
    x.fillStyle = th.road[0]; x.beginPath(); x.moveTo(153, 90); x.lineTo(167, 90); x.lineTo(285, 180); x.lineTo(35, 180); x.fill();
    const pr = (n, px, py, w) => { const im = Art.prop(n); x.drawImage(im, px - w / 2, py - w * im.height / im.width, w, w * im.height / im.width); };
    pr(th.side[0], 40, 120, 90); pr(th.side[2], 280, 125, 90); pr('scrubber', 140, 150, 34); pr('scrubber', 200, 135, 26); pr('scrubber', 120, 115, 16);
    return c;
  }
  function renderGrid() {
    const grid = $('grid'); grid.innerHTML = '';
    document.querySelectorAll('.tab').forEach(t => { t.classList.toggle('on', t.dataset.tab === tab);
      t.style.display = (setupCtx === 'netPick' && t.dataset.tab === 'track') || (setupCtx === 'netTrack' && t.dataset.tab !== 'track') ? 'none' : ''; });
    $('trackOpts').style.display = tab === 'track' ? 'flex' : 'none';
    $('segLaps').style.display = sel.mode === 'ring' ? 'flex' : 'none';
    document.querySelectorAll('#segMode button').forEach(b => b.classList.toggle('on', b.dataset.v === sel.mode));
    document.querySelectorAll('#segLaps button').forEach(b => b.classList.toggle('on', +b.dataset.v === sel.laps));
    const drv = DRIVERS.find(d => d.id === sel.driver);
    const list = tab === 'driver' ? DRIVERS : tab === 'car' ? CARS : TRACKS;
    list.forEach(it => {
      const card = document.createElement('div'); card.className = 'card' + (sel[tab] === it.id ? ' on' : '');
      const img = tab === 'driver' ? Art.portrait(it, 260, 300) : tab === 'car' ? Art.sideImage(it, drv, 480, 300) : trackPreview(it);
      if (tab === 'car') { const wrap = document.createElement('div'); wrap.className = 'carpics'; wrap.appendChild(img); const rear = Art.kartFrames(it, drv)[2]; const rc = document.createElement('canvas'); rc.width = 192; rc.height = 190; rc.getContext('2d').drawImage(rear, 0, 0, 192, 190); rc.className = 'rear'; wrap.appendChild(rc); card.appendChild(wrap); }
      else card.appendChild(img);
      card.insertAdjacentHTML('beforeend', `<b>${it.name}</b><small>${it.desc}</small>` + (tab === 'car' ? statBars(it.stats) : ''));
      card.onclick = () => { sel[tab] = it.id; save(); renderGrid(); };
      grid.appendChild(card);
    });
    const last = setupCtx !== 'solo' || tab === 'track';
    $('bSetupGo').textContent = setupCtx === 'solo' ? (tab === 'track' ? 'Старт! 🏁' : 'Далее →') : 'Готово ✓';
    $('bSetupGo').classList.toggle('main', true); void last;
  }
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => { tab = t.dataset.tab; renderGrid(); });
  document.querySelectorAll('#segMode button').forEach(b => b.onclick = () => { sel.mode = b.dataset.v; save(); renderGrid(); });
  document.querySelectorAll('#segLaps button').forEach(b => b.onclick = () => { sel.laps = +b.dataset.v; save(); renderGrid(); });
  function openSetup(ctx) { setupCtx = ctx; tab = ctx === 'netTrack' ? 'track' : 'driver'; show('scrSetup'); renderGrid(); $('grid').parentElement.scrollTop = 0; }

  $('bSetupBack').onclick = () => {
    if (setupCtx !== 'solo') return show('scrLobby');
    if (tab === 'track') { tab = 'car'; renderGrid(); } else if (tab === 'car') { tab = 'driver'; renderGrid(); } else show('scrMain');
  };
  $('bSetupGo').onclick = () => {
    if (setupCtx === 'solo') { if (tab === 'driver') { tab = 'car'; renderGrid(); } else if (tab === 'car') { tab = 'track'; renderGrid(); } else startSolo(); return; }
    if (setupCtx === 'netPick') Net.updateMe({ name: myName(), car: sel.car, driver: sel.driver });
    if (setupCtx === 'netTrack') Net.setSettings({ track: sel.track, mode: sel.mode, laps: sel.laps });
    show('scrLobby'); renderLobby();
  };

  // ---------- Главное меню ----------
  $('bSolo').onclick = () => { unlockAudio(); save(); openSetup('solo'); };
  $('bNet').onclick = () => { unlockAudio(); save(); $('netErr').textContent = ''; show('scrNet'); };
  $('bHelp').onclick = () => show('scrHelp');
  $('bHelpBack').onclick = () => show('scrMain');
  $('nameInput').oninput = save;
  $('optAutoGas').onchange = e => store.set('autogas', e.target.checked);
  $('optSound').onchange = e => { store.set('sound', e.target.checked); if (!e.target.checked) engineGain(0); };
  $('optTilt').onchange = async e => {
    if (e.target.checked && window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) {
      try { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') e.target.checked = false; } catch (er) { e.target.checked = false; } }
  };

  // ---------- Сеть ----------
  Net.onError = m => { $('netErr').textContent = m; $('lobbyErr').textContent = m; };
  Net.onStatus = m => { $('lobbyStatus').textContent = m; };
  Net.onLobby = () => { if (document.getElementById('scrLobby').classList.contains('on')) renderLobby(); };
  Net.onStart = cfg => startNet(cfg);
  const me = () => ({ name: myName(), car: sel.car, driver: sel.driver });
  $('bCreate').onclick = async () => { $('netErr').textContent = 'Создаю…';
    try { await Net.createRoom(me()); Net.setSettings({ track: sel.track, mode: sel.mode, laps: sel.laps }); $('netErr').textContent = ''; show('scrLobby'); renderLobby(); }
    catch (e) { $('netErr').textContent = e.message || 'Не удалось подключиться к серверу'; } };
  $('bJoin').onclick = async () => { const code = $('codeInput').value.trim(); if (code.length < 5) { $('netErr').textContent = 'Введите 5‑значный код'; return; }
    $('netErr').textContent = 'Подключаюсь…';
    try { await Net.joinRoom(code, me()); show('scrLobby'); renderLobby(); } catch (e) { $('netErr').textContent = e.message || 'Не удалось подключиться к серверу'; } };
  $('bNetBack').onclick = () => show('scrMain');
  $('bLobbyPick').onclick = () => openSetup('netPick');
  $('bLobbyTrack').onclick = () => openSetup('netTrack');
  $('bLobbyLeave').onclick = () => { Net.leave(); show('scrMain'); };
  $('bLobbyStart').onclick = () => { if (Net.players.length < 1) return; Net.startRace($('optBots').checked); };
  function renderLobby() {
    $('lobbyCode').textContent = Net.code || '—';
    $('lobbyList').innerHTML = Net.players.map(p => `<div><span>${p.id === Net.myId ? '⭐ ' : ''}${esc(p.name || '…')}${p.id === 'host' ? ' (хост)' : ''}</span><span style="color:#9aa3b2">${(CARS.find(c => c.id === p.car) || {}).name || ''}</span></div>`).join('') || '<div>Ожидание…</div>';
    const s = Net.settings; const t = s && TRACKS.find(q => q.id === s.track);
    $('lobbyTrack').textContent = t ? `Трасса: ${t.name} · ${s.mode === 'ring' ? s.laps + ' круга' : 'Спринт'}` : '';
    $('bLobbyTrack').style.display = $('bLobbyStart').style.display = $('botsWrap').style.display = Net.isHost ? '' : 'none';
    if (!Net.isHost) $('lobbyStatus').textContent = 'Ждём, когда хост запустит гонку…';
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Запуск гонки ----------
  function startSolo() {
    const karts = [{ id: 'me', name: myName(), car: sel.car, driver: sel.driver, type: 'player' }]; addBots(karts, 6);
    // игрок стартует сзади — интереснее
    karts.push(karts.shift());
    const cfg = { track: TRACKS.find(t => t.id === sel.track), mode: sel.mode, laps: sel.laps, seed: Math.floor(Math.random() * 1e9), karts, localId: 'me', authority: true };
    lastCfg = cfg; launch(cfg, false);
  }
  function startNet(c) {
    const karts = c.karts.map(k => ({ ...k, type: k.id === Net.myId ? 'player' : k.type }));
    const cfg = { ...c, track: TRACKS.find(t => t.id === c.track), karts, localId: Net.myId, authority: Net.isHost };
    lastCfg = cfg; launch(cfg, true);
  }
  function launch(cfg, net) {
    Race.onLocalState = net ? a => Net.send({ t: 'st', a }) : null;
    Race.onThrow = net ? p => Net.send({ t: 'th', p: { id: p.id, owner: p.owner, dist: p.dist, x: p.x, speed: p.speed, life: p.life, target: p.target } }) : null;
    Race.onHit = net ? (k, p) => Net.send({ t: 'hit', k, p }) : null;
    Race.onFinish = showResults; Race.onSfx = sfx; Race.onQuality = showQuality;
    Race.input.autoGas = $('optAutoGas').checked;
    Race.start(cfg); mode = 'race'; paused = false; lastCount = 99;
    show(''); $('touch').classList.toggle('on', isTouch); $('pauseBtn').classList.add('on');
    $('tGas').style.display = Race.input.autoGas ? 'none' : '';
    $('tBrake').style.right = Race.input.autoGas ? '' : 'calc(max(14px, env(safe-area-inset-right)) + 104px)';
    if (isTouch) { try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {} }
  }
  let qualityT = 0;
  function showQuality() {
    const el = $('qualityMeme'); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(qualityT); qualityT = setTimeout(() => el.classList.remove('on'), 1800);
  }
  function showResults(st) {
    mode = 'results'; $('touch').classList.remove('on'); $('pauseBtn').classList.remove('on'); $('qualityMeme').classList.remove('on'); engineGain(0);
    const mine = st.find(r => r.me);
    $('resTitle').textContent = (mine.place === 1 ? '🏆 Победа!' : `Вы ${mine.place}‑й`) + (Race.st && Race.st.player.score ? ` · ${Race.st.player.score} очков` : '');
    $('resTable').innerHTML = st.map(r => `<tr class="${r.me ? 'me' : ''}"><td><b>${r.place}</b></td><td>${esc(r.name)}</td><td style="color:#9aa3b2">${r.car}</td><td>${r.time ? Render.fmt(r.time) : '—'}</td></tr>`).join('');
    $('bAgain').textContent = Net.active ? 'В лобби' : 'Ещё раз';
    show('scrResults');
  }
  $('bAgain').onclick = () => { if (Net.active) { Race.st = null; mode = 'menu'; show('scrLobby'); renderLobby(); } else { lastCfg.seed = Math.floor(Math.random() * 1e9); launch(lastCfg, false); } };
  $('bResMenu').onclick = toMenu;
  function toMenu() { Race.st = null; mode = 'menu'; Net.leave(); engineGain(0); $('touch').classList.remove('on'); $('pauseBtn').classList.remove('on'); $('qualityMeme').classList.remove('on'); show('scrMain'); drawHero(); }
  $('pauseBtn').onclick = () => togglePause();
  $('bResume').onclick = () => togglePause();
  $('bQuit').onclick = toMenu;
  function togglePause() { if (mode !== 'race') return; paused = !paused; show(paused ? 'scrPause' : ''); if (paused) engineGain(0); }

  // ---------- Ввод ----------
  const I = Race.input;
  const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake' };
  addEventListener('keydown', e => { if (mode !== 'race') return; if (keys[e.code]) { I[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space') { I.throw = true; e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') togglePause(); });
  addEventListener('keyup', e => { if (keys[e.code]) I[keys[e.code]] = false; });
  function bindBtn(id, on, off) { const el = $(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('down'); try { el.setPointerCapture(e.pointerId); } catch (er) {} on(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, () => { el.classList.remove('down'); off(); })); }
  bindBtn('tLeft', () => I.left = true, () => I.left = false);
  bindBtn('tRight', () => I.right = true, () => I.right = false);
  bindBtn('tGas', () => I.gas = true, () => I.gas = false);
  bindBtn('tBrake', () => I.brake = true, () => I.brake = false);
  bindBtn('tThrow', () => I.throw = true, () => {});
  addEventListener('deviceorientation', e => {
    if (!$('optTilt').checked || mode !== 'race') { I.steer = 0; return; }
    const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    let v = ang === 90 ? e.beta : (ang === -90 || ang === 270) ? -e.beta : e.gamma;
    v = (v || 0) / 22; I.steer = Math.abs(v) < 0.08 ? 0 : clamp(v, -1, 1);
  });

  // ---------- Звук ----------
  let AC = null, eng = null, engG = null;
  function unlockAudio() { if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)();
    eng = AC.createOscillator(); eng.type = 'sawtooth'; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
    engG = AC.createGain(); engG.gain.value = 0; eng.connect(f); f.connect(engG); engG.connect(AC.destination); eng.start(); } catch (e) { AC = null; } }
  function engineGain(v) { if (engG) engG.gain.setTargetAtTime(v, AC.currentTime, 0.05); }
  function tone(freq, dur, type = 'square', vol = 0.12, slide = 0) { if (!AC || !$('optSound').checked) return;
    const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.value = freq; if (slide) o.frequency.linearRampToValueAtTime(freq + slide, AC.currentTime + dur);
    gn.gain.value = vol; gn.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur); o.connect(gn); gn.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur); }
  function noise(dur, vol = 0.25, freq = 800) { if (!AC || !$('optSound').checked) return;
    const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain(); f.type = 'lowpass'; f.frequency.value = freq; gn.gain.value = vol; s.buffer = b; s.connect(f); f.connect(gn); gn.connect(AC.destination); s.start(); }
  function sfx(n) {
    if (n === 'throw') tone(300, 0.25, 'triangle', 0.15, 500);
    else if (n === 'splat') { noise(0.4, 0.35, 500); tone(120, 0.3, 'sine', 0.2, -60); }
    else if (n === 'crash') { noise(0.35, 0.4, 1500); tone(90, 0.2, 'square', 0.1, -40); }
    else if (n === 'bump') noise(0.12, 0.2, 600);
    else if (n === 'ped') { noise(0.15, 0.3, 1200); tone(700, 0.15, 'square', 0.1, -450); }
    else if (n === 'bonus') [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.15, 'square', 0.1), i * 90));
    else if (n === 'finish') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'square', 0.1), i * 140));
  }
  let lastCount = 99;

  // ---------- Цикл ----------
  function resize() { const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.25 : 1.5);
    const w = innerWidth, h = innerHeight; const k = Math.min(dpr, 1600 / w); cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
  addEventListener('resize', resize); resize();
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (mode === 'race' || mode === 'results') {
      if (!paused && Race.st) { Race.input.autoGas = $('optAutoGas').checked; Race.update(dt);
        const t = Race.st.time, n = Math.ceil(-t); if (t < 0 && n <= 3 && n !== lastCount) { lastCount = n; tone(440, 0.18, 'square', 0.12); } if (t >= 0 && lastCount !== 0) { lastCount = 0; tone(880, 0.4, 'square', 0.12); }
        if ($('optSound').checked && mode === 'race') { const P = Race.st.player; engineGain(0.035 + P.speed / P.maxS * 0.03); if (eng) eng.frequency.setTargetAtTime(55 + P.speed / P.maxS * 150, AC.currentTime, 0.05); } }
      if (Race.st) Render.draw(g, cv.width, cv.height);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop); Sprites.ready.then(drawHero);
  window.__game = { sel, startSolo };
})();
