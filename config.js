// =====================================================================
//  НАСТРОЙКИ ИГРЫ: названия машин и имена гонщиков
//  Меняйте только текст в кавычках, потом сохраните файл и обновите
//  страницу игры (F5).
//
//  Фото гонщиков кладите в папку  img\src\  и впишите имя файла в photo.
//  После этого попросите Claude сделать из фото спрайт.
// =====================================================================

const CONFIG = {

  // Названия машин (слева — служебное имя, его не трогать)
  cars: {
    shuttle:  'Ебучий клабкар',
    classic:  'Ивэй',
    bordeaux: 'Вечный ИзиГо',
    graphite: 'Клабкар БУ',
    micro:    'Эли Зеро',
    evo:      'Эволюшн',
    retro:    'Гария',
    van:      'Берлингос',
    sedan:    'Ебучий пассат',
  },

  // Гонщики: name — имя в игре, photo — файл фото в img\src\
  drivers: {
    beard:  { name: 'Апа Миша',    photo: '18.jpg' },
    chief:  { name: 'Срас',        photo: '19.jpg' },
    p3:     { name: 'МишаБазовый', photo: 'player3.jpg' },
    p4:     { name: 'Миша Монгол', photo: 'player4.jpg' },
    p5:     { name: 'Злой Егр',    photo: 'player5.jpg' },
    p6:     { name: 'Крэмушек',    photo: 'player6.jpg' },
  },

  // Имена ботов‑соперников
  bots: ['Вжух', 'Турбо Петя', 'Гонзо', 'Шина', 'Аккум', 'Паллет', 'Клюшка', 'Лунка'],
};

// ---- ниже ничего менять не нужно ----
CARS.forEach(c => { if (CONFIG.cars[c.id]) c.name = CONFIG.cars[c.id]; });
DRIVERS.forEach(d => { const o = CONFIG.drivers[d.id]; if (o && o.name) d.name = o.name; });
if (CONFIG.bots && CONFIG.bots.length) { AI_NAMES.length = 0; AI_NAMES.push(...CONFIG.bots); }
