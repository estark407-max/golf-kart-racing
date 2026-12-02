// ===== Спрайты из фотографий (img/*.png, сделаны tools/make-sprites.html) =====
const Sprites = (() => {
  const imgs = {};
  const names = [];
  CARS.forEach(c => names.push(`car_${c.id}_side`, `car_${c.id}_rear`));
  DRIVERS.forEach(d => names.push(`drv_${d.id}`));
  names.push('obs_scrubber');

  const ready = Promise.all(names.map(n => new Promise(res => {
    const i = new Image(); i.onload = () => { imgs[n] = i; res(); }; i.onerror = () => res(); i.src = `img/${n}.png`;
  })));

  // увеличить маленький спрайт «пикселями» в холст w×h, прижать к низу и центру
  function fit(img, w, h, pad = 0.04, align = 'bottom') {
    const [c, g] = K.mk(w, h); g.imageSmoothingEnabled = false;
    const s = Math.min(w * (1 - pad * 2) / img.width, h * (1 - pad * 2) / img.height);
    const dw = Math.round(img.width * s), dh = Math.round(img.height * s);
    const y = align === 'bottom' ? h - dh - Math.round(h * pad) : Math.round((h - dh) / 2);
    g.drawImage(img, Math.round((w - dw) / 2), y, dw, dh);
    return c;
  }
  // «огрубить» любой холст: уменьшить до ширины px и растянуть обратно без сглаживания
  function pixelate(src, px) {
    const h = Math.round(src.height * px / src.width);
    const [s, sg] = K.mk(px, h); sg.imageSmoothingEnabled = true; sg.drawImage(src, 0, 0, px, h);
    const [c, g] = K.mk(src.width, src.height); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, src.width, src.height);
    return c;
  }
  return { ready, get: n => imgs[n] || null, fit, pixelate };
})();
