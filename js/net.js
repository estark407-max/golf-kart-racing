// ===== Сетевой режим (WebRTC через PeerJS) =====
const Net = {
  peer: null, conns: [], host: null, isHost: false, code: '', myId: '', players: [], settings: null,
  onLobby: null, onStart: null, onError: null, onStatus: null, active: false,

  loadLib() {
    if (window.Peer) return Promise.resolve();
    const urls = ['https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js', 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];
    return urls.reduce((p, u) => p.catch(() => new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); })), Promise.reject());
  },
  status(t) { this.onStatus && this.onStatus(t); },

  async createRoom(me) {
    await this.loadLib(); this.isHost = true; this.active = true;
    this.code = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    this.myId = 'host'; this.players = [{ id: 'host', ...me }];
    this.peer = new Peer('gkr-' + this.code);
    this.peer.on('open', () => { this.status('Комната создана'); this.pushLobby(); });
    this.peer.on('error', e => this.onError && this.onError(e.type === 'unavailable-id' ? 'Код занят, попробуйте ещё раз' : 'Ошибка сети: ' + e.type));
    this.peer.on('connection', c => {
      c.on('open', () => { this.conns.push(c); });
      c.on('data', d => this.hostRecv(c, d));
      c.on('close', () => { this.conns = this.conns.filter(x => x !== c); this.players = this.players.filter(p => p.id !== c.peer); this.pushLobby(); });
    });
  },

  async joinRoom(code, me) {
    await this.loadLib(); this.isHost = false; this.active = true; this.code = code.toUpperCase().trim();
    this.peer = new Peer();
    this.peer.on('error', e => this.onError && this.onError(e.type === 'peer-unavailable' ? 'Комната не найдена' : 'Ошибка сети: ' + e.type));
    this.peer.on('open', id => {
      this.myId = id; this.status('Подключаюсь…');
      const c = this.peer.connect('gkr-' + this.code, { reliable: true }); this.host = c;
      c.on('open', () => { this.status('Подключено'); c.send({ t: 'hello', ...me }); });
      c.on('data', d => this.guestRecv(d));
      c.on('close', () => this.onError && this.onError('Хост отключился'));
    });
  },

  updateMe(me) {
    if (!this.active) return;
    if (this.isHost) { Object.assign(this.players[0], me); this.pushLobby(); }
    else if (this.host && this.host.open) this.host.send({ t: 'hello', ...me });
  },
  setSettings(s) { this.settings = s; if (this.isHost) this.pushLobby(); },
  pushLobby() { const msg = { t: 'lobby', players: this.players, settings: this.settings, code: this.code }; this.bcast(msg); this.onLobby && this.onLobby(msg); },
  bcast(msg, except) { for (const c of this.conns) if (c !== except && c.open) c.send(msg); },

  hostRecv(c, d) {
    if (d.t === 'hello') { let p = this.players.find(x => x.id === c.peer); if (!p) { if (this.players.length >= 8) return; p = { id: c.peer }; this.players.push(p); }
      Object.assign(p, { name: d.name, car: d.car, driver: d.driver }); this.pushLobby(); return; }
    if (d.t === 'st') { Race.applyRemote(d.a); this.bcast(d, c); return; }
    if (d.t === 'th') { Race.remoteThrow(d.p); this.bcast(d, c); return; }
    if (d.t === 'hit') { Race.remoteHit(d.k, d.p); this.bcast(d, c); return; }
  },
  guestRecv(d) {
    if (d.t === 'lobby') { this.players = d.players; this.settings = d.settings; this.onLobby && this.onLobby(d); return; }
    if (d.t === 'start') { this.onStart && this.onStart(d.cfg); return; }
    if (!Race.st) return;
    if (d.t === 'st') Race.applyRemote(d.a);
    else if (d.t === 'th') Race.remoteThrow(d.p);
    else if (d.t === 'hit') Race.remoteHit(d.k, d.p);
  },

  // хост запускает гонку: состав = игроки + боты
  startRace(fillBots) {
    const s = this.settings; const karts = this.players.map(p => ({ id: p.id, name: p.name, car: p.car, driver: p.driver, type: 'remote' }));
    if (fillBots) addBots(karts, 6);
    const cfg = { track: s.track, mode: s.mode, laps: s.laps, seed: Math.floor(Math.random() * 1e9), karts };
    this.bcast({ t: 'start', cfg }); this.onStart && this.onStart(cfg);
  },
  send(msg) { if (!this.active) return; if (this.isHost) this.bcast(msg); else if (this.host && this.host.open) this.host.send(msg); },
  leave() { try { this.peer && this.peer.destroy(); } catch (e) {} Object.assign(this, { peer: null, conns: [], host: null, active: false, players: [] }); },
};

function addBots(karts, total) {
  const names = AI_NAMES.slice().sort(() => Math.random() - 0.5);
  let i = 0;
  while (karts.length < total) {
    const car = CARS[(karts.length * 3 + i) % CARS.length], drv = DRIVERS[(karts.length + i) % DRIVERS.length];
    karts.push({ id: 'bot' + i, name: names[i % names.length], car: car.id, driver: drv.id, type: 'ai', skill: 0.86 + Math.random() * 0.1 }); i++;
  }
}
