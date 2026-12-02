#!/usr/bin/env python3
"""WebSocket-релей для сетевой режима «Гольфкар Гран-При».

Топология «звезда»: сообщения гостя идут хосту, сообщения хоста — всем
гостям (кроме указанного в поле 'from'). Хост в браузере остаётся
авторитетом гонки; сервер только маршрутизирует и управляет комнатами.
Комнаты живут в памяти; уход хоста закрывает комнату.

Запуск: python3 relay.py  (слушает 127.0.0.1:8766, наружу — через nginx /gkr-ws)
"""
import asyncio
import json
import random

import websockets

CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
MAX_PLAYERS = 8
HOST_MSGS = {'lobby', 'start', 'st', 'th', 'hit'}
GUEST_MSGS = {'st', 'th', 'hit'}

rooms = {}  # code -> {'host': ws, 'guests': {id: ws}, 'seq': int}


def new_code():
    while True:
        code = ''.join(random.choice(CODE_ALPHABET) for _ in range(5))
        if code not in rooms:
            return code


async def safe_send(ws, text):
    try:
        await ws.send(text)
    except websockets.ConnectionClosed:
        pass


async def handler(ws, path=None):
    info = None  # {'code', 'id', 'host'}
    try:
        async for raw in ws:
            try:
                d = json.loads(raw)
            except (ValueError, TypeError):
                continue
            if not isinstance(d, dict):
                continue
            t = d.get('t')

            if info is None:
                if t == 'create':
                    code = new_code()
                    rooms[code] = {'host': ws, 'guests': {}, 'seq': 0}
                    info = {'code': code, 'id': 'host', 'host': True}
                    await safe_send(ws, json.dumps({'t': 'created', 'code': code}))
                elif t == 'join':
                    code = str(d.get('code', '')).upper().strip()
                    room = rooms.get(code)
                    if room is None:
                        await safe_send(ws, json.dumps({'t': 'error', 'msg': 'Комната не найдена'}))
                    elif len(room['guests']) >= MAX_PLAYERS - 1:
                        await safe_send(ws, json.dumps({'t': 'error', 'msg': 'Комната заполнена'}))
                    else:
                        room['seq'] += 1
                        gid = 'g%d' % room['seq']
                        room['guests'][gid] = ws
                        info = {'code': code, 'id': gid, 'host': False}
                        await safe_send(ws, json.dumps({'t': 'joined', 'id': gid}))
                continue

            room = rooms.get(info['code'])
            if room is None:
                continue
            if info['host']:
                if t in HOST_MSGS:
                    skip = d.get('from')
                    for gid, gws in list(room['guests'].items()):
                        if gid != skip:
                            await safe_send(gws, raw)
            else:
                if t == 'hello':
                    d['id'] = info['id']
                    await safe_send(room['host'], json.dumps(d))
                elif t in GUEST_MSGS:
                    d['from'] = info['id']
                    await safe_send(room['host'], json.dumps(d))
    except websockets.ConnectionClosed:
        pass
    finally:
        if info is not None:
            room = rooms.get(info['code'])
            if room is not None:
                if info['host']:
                    del rooms[info['code']]
                    for gws in list(room['guests'].values()):
                        await safe_send(gws, json.dumps({'t': 'host-left'}))
                else:
                    room['guests'].pop(info['id'], None)
                    await safe_send(room['host'], json.dumps({'t': 'peer-leave', 'id': info['id']}))


async def main():
    async with websockets.serve(handler, '127.0.0.1', 8766,
                                max_size=2 ** 20, ping_interval=20, ping_timeout=20):
        await asyncio.Future()


if __name__ == '__main__':
    asyncio.run(main())
