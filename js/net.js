// ===== Сетевой режим (WebSocket-релей) =====
// Релей: server/relay.py на VPS, наружу через nginx (location /gkr-ws).
// Если адрес сервера сменится — поправить NET_URL здесь.
const NET_URL = 'wss://46.29.167.224/gkr-ws';

const Net = {
  ws: null, isHost: false, code: '', myId: '', players: [], settings: null,
  onLobby: null, onStart: null, onError: null, onStatus: null, active: false,
  _wait: null,

  status(t) { this.onStatus && this.onStatus(t); },
  _open() {
    return new Promise((res, rej) => {
      let ws; try { ws = new WebSocket(NET_URL); } catch (e) { rej(new Error('Не удалось подключиться к серверу')); return; }
      const to = setTimeout(() => { try { ws.close(); } catch (e) {} rej(new Error('Сервер не отвечает')); }, 10000);
      ws.onopen = () => { clearTimeout(to); res(ws); };
      ws.onerror = () => { clearTimeout(to); rej(new Error('Нет связи с сервером')); };
    });
  },
  _bind(ws) {
    ws.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch (er) { return; } this._recv(d); };
    ws.onclose = () => {
      if (this._wait) { const w = this._wait; this._wait = null; w.rej(new Error('Соединение закрыто')); }
      if (this.active) { this.active = false; this.onError && this.onError('Связь с сервером потеряна'); }
    };
  },
  _request(msg) {
    return new Promise((res, rej) => {
      const to = setTimeout(() => { if (this._wait) { this._wait = null; rej(new Error('Сервер не отвечает')); } }, 10000);
      this._wait = { res: d => { clearTimeout(to); res(d); }, rej: e => { clearTimeout(to); rej(e); } };
      this._send(msg);
    });
  },
  _send(d) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(d)); },

  async createRoom(me) {
    const ws = await this._open();
    this.ws = ws; this.isHost = true; this.active = true; this.myId = 'host';
    this.players = [{ id: 'host', ...me }];
    this._bind(ws);
    try { const d = await this._request({ t: 'create' }); this.code = d.code; }
    catch (e) { this.leave(); throw e; }
    this.status('Комната создана'); this.pushLobby();
  },

  async joinRoom(code, me) {
    const ws = await this._open();
    this.ws = ws; this.isHost = false; this.active = true; this.code = code.toUpperCase().trim();
    this._bind(ws);
    try { const d = await this._request({ t: 'join', code: this.code }); this.myId = d.id; }
    catch (e) { this.leave(); throw e; }
    this.status('Подключено');
    this._send({ t: 'hello', ...me });
  },

  _recv(d) {
    if (this._wait && (d.t === 'created' || d.t === 'joined' || d.t === 'error')) {
      const w = this._wait; this._wait = null;
      if (d.t === 'error') w.rej(new Error(d.msg)); else w.res(d);
      return;
    }
    if (this.isHost) {
      if (d.t === 'hello') {
        let p = this.players.find(x => x.id === d.id);
        if (!p) { if (this.players.length >= 8) return; p = { id: d.id }; this.players.push(p); }
        Object.assign(p, { name: d.name, car: d.car, driver: d.driver });
        this.pushLobby(); return;
      }
      if (d.t === 'peer-leave') {
        this.players = this.players.filter(p => p.id !== d.id);
        if (Race.st) { const k = Race.st.karts.find(q => q.id === d.id); if (k) k.net = { id: k.id, d: k.dist, x: k.x, s: 0, v: 0, sl: 0, f: k.fin, ft: k.finT }; }
        this.pushLobby(); return;
      }
      if (d.t === 'st') { Race.applyRemote(d.a); this._send(d); return; }
      if (d.t === 'th') { Race.remoteThrow(d.p); this._send(d); return; }
      if (d.t === 'hit') { Race.remoteHit(d.k, d.p); this._send(d); return; }
    } else {
      if (d.t === 'lobby') { this.players = d.players; this.settings = d.settings; this.onLobby && this.onLobby(d); return; }
      if (d.t === 'start') { this.onStart && this.onStart(d.cfg); return; }
      if (d.t === 'host-left') { this.active = false; this.onError && this.onError('Хост отключился'); try { this.ws && this.ws.close(); } catch (e) {} return; }
      if (!Race.st) return;
      if (d.t === 'st') Race.applyRemote(d.a);
      else if (d.t === 'th') Race.remoteThrow(d.p);
      else if (d.t === 'hit') Race.remoteHit(d.k, d.p);
    }
  },

  updateMe(me) {
    if (!this.active) return;
    if (this.isHost) { Object.assign(this.players[0], me); this.pushLobby(); }
    else this._send({ t: 'hello', ...me });
  },
  setSettings(s) { this.settings = s; if (this.isHost) this.pushLobby(); },
  pushLobby() { const msg = { t: 'lobby', players: this.players, settings: this.settings, code: this.code }; this._send(msg); this.onLobby && this.onLobby(msg); },

  // хост запускает гонку: состав = игроки + боты
  startRace(fillBots) {
    const s = this.settings; const karts = this.players.map(p => ({ id: p.id, name: p.name, car: p.car, driver: p.driver, type: 'remote' }));
    if (fillBots) addBots(karts, 6);
    const cfg = { track: s.track, mode: s.mode, laps: s.laps, seed: Math.floor(Math.random() * 1e9), karts };
    this._send({ t: 'start', cfg }); this.onStart && this.onStart(cfg);
  },
  send(msg) { if (this.active) this._send(msg); },
  leave() {
    const ws = this.ws; this.ws = null; this.active = false;
    if (ws) { ws.onclose = null; try { ws.close(); } catch (e) {} }
    Object.assign(this, { isHost: false, code: '', myId: '', players: [], settings: null, _wait: null });
  },
};

function addBots(karts, total) {
  const names = AI_NAMES.slice().sort(() => Math.random() - 0.5);
  let i = 0;
  while (karts.length < total) {
    const car = CARS[(karts.length * 3 + i) % CARS.length], drv = DRIVERS[(karts.length + i) % DRIVERS.length];
    karts.push({ id: 'bot' + i, name: names[i % names.length], car: car.id, driver: drv.id, type: 'ai', skill: 0.86 + Math.random() * 0.1 }); i++;
  }
}
