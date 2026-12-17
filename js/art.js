/* Product mockups, drawn as SVG so they can react to the options a customer picks.
   Every mockup carries a made-up sample design; the real store should use OD&P's own product photos. */
window.ODArt = (function () {
  'use strict';
  let uid = 0, BR = '';
  const n = v => (+v).toFixed(1);
  const SERIF_F = "'DM Serif Display',Georgia,serif", SANS_F = 'Archivo,Arial,sans-serif';
  const SERIF = 'font-family="' + SERIF_F + '"';
  const SANS = 'font-family="' + SANS_F + '"';
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const UP = d => (BR ? BR.toUpperCase() : d);

  /* A visitor can type a business name and see it on the mockups. Text is measured in a hidden SVG
     so a long name is scaled down to the room each design has. */
  const NS = 'http://www.w3.org/2000/svg', widths = new Map();
  let probe;
  function width(str, o) {
    const key = [str, o.size, o.weight || 400, o.serif ? 1 : 0, o.stretch || '', o.ls || 0, o.italic ? 1 : 0, o.ws || 0].join('|');
    if (widths.has(key)) return widths.get(key);
    if (!probe) {
      const box = document.createElementNS(NS, 'svg');
      box.setAttribute('aria-hidden', 'true'); box.setAttribute('width', '10'); box.setAttribute('height', '10');
      box.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none';
      probe = document.createElementNS(NS, 'text'); box.appendChild(probe); document.body.appendChild(box);
    }
    probe.setAttribute('font-family', o.serif ? SERIF_F : SANS_F);
    probe.setAttribute('font-size', o.size); probe.setAttribute('font-weight', o.weight || 400);
    probe.setAttribute('letter-spacing', o.ls || 0); probe.setAttribute('word-spacing', o.ws || 0);
    probe.style.fontStretch = o.stretch || 'normal'; probe.style.fontStyle = o.italic ? 'italic' : 'normal';
    probe.textContent = str;
    let w = 0; try { w = probe.getComputedTextLength(); } catch (e) { /* not laid out */ }
    widths.set(key, w); return w;
  }
  const fitK = (strs, o, max) => Math.min(1, ...strs.map(t => { const w = width(t, o); return w > max ? max / w : 1; }));
  /* one line of text; with a brand set it is shrunk to o.max. k overrides the scale (for lines that must match). */
  function T(str, x, y, o, k) {
    const z = k != null ? k : (BR && o.max ? fitK([str], o, o.max) : 1);
    const st = (o.stretch ? 'font-stretch:' + o.stretch + ';' : '') + (o.italic ? 'font-style:italic;' : '');
    return `<text x="${n(x)}" y="${n(y)}" ${o.serif ? SERIF : SANS} font-size="${(o.size * z).toFixed(2)}"${o.weight ? ` font-weight="${o.weight}"` : ''}${o.ls ? ` letter-spacing="${(o.ls * z).toFixed(2)}"` : ''}${o.ws ? ` word-spacing="${(o.ws * z).toFixed(2)}"` : ''} fill="${o.fill}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${st ? ` style="${st}"` : ''}${o.more || ''}>${esc(str)}</text>`;
  }
  /* split a longer name into two balanced lines */
  function two(str) {
    const w = str.split(' ');
    if (w.length < 2 || str.length <= 9) return [str];
    let best = 1, diff = 1e9;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' ').length, d = Math.abs(a - (str.length - a - 1)); if (d < diff) { diff = d; best = i; } }
    return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
  }
  const svg = (body, vb, par) => `<svg class="art" viewBox="${vb || '0 0 400 300'}"${par ? ' preserveAspectRatio="' + par + '"' : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  const shadow = (id, dy, blur, op) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="${dy || 5}" stdDeviation="${blur || 5}" flood-color="#1b1320" flood-opacity="${op || 0.22}"/></filter>`;

  /* ---------- sample business card designs, each drawn in a 230 x 138 box ---------- */
  const CARD = {
    senja: () => `<rect width="230" height="138" fill="#f6efe2"/>
      <circle cx="38" cy="42" r="14" fill="#e8622c"/><rect x="20" y="62" width="36" height="3" fill="#1f3b2d"/>
      ${T(BR || 'Senja Kopi', 68, 51, { serif: 1, size: 25, fill: '#1f3b2d', max: 146 })}
      <text x="20" y="101" ${SANS} font-size="11" font-weight="700" fill="#1f3b2d">Aina Rahman</text>
      <text x="20" y="115" ${SANS} font-size="8.5" fill="#5b6a60">Pengurus Kedai</text>
      <text x="210" y="115" ${SANS} font-size="8.5" fill="#5b6a60" text-anchor="end">Chukai, Kemaman</text>`,
    senjaBack: () => `<rect width="230" height="138" fill="#1f3b2d"/>
      <circle cx="115" cy="54" r="19" fill="#e8622c"/><rect x="88" y="80" width="54" height="3" fill="#f6efe2"/>
      ${T(UP('SENJA KOPI'), 115, 106, { size: 11, weight: 700, ls: 4.5, fill: '#f6efe2', anchor: 'middle', max: 192 })}`,
    stripes: () => `<rect width="230" height="138" fill="#cfe94f"/>` +
      [70, 104, 58, 92, 118, 66, 100, 80, 112].map((h, i) => `<rect x="${18 + i * 22}" y="0" width="12" height="${h}" fill="#fff"/>`).join('') +
      T(UP('LADANG HIJAU'), 18, 126, { size: 9, weight: 700, ls: 1.5, fill: '#2a3a08', max: 194 }),
    teratai: () => `<rect width="230" height="138" fill="#26302a"/>
      <g fill="none" stroke="#d9b15a" stroke-width="1.6"><path d="M115 60c-9-10-9-22 0-32 9 10 9 22 0 32z"/><path d="M115 60c-14-3-22-12-22-24 12 1 20 9 22 24z"/><path d="M115 60c14-3 22-12 22-24-12 1-20 9-22 24z"/></g>
      ${T(UP('TERATAI'), 115, 92, { serif: 1, size: 23, ls: 4, fill: '#d9b15a', anchor: 'middle', max: 194 })}
      <text x="115" y="108" ${SANS} font-size="7" letter-spacing="3" fill="#d9b15a" text-anchor="middle">${BR ? 'KEMAMAN · TERENGGANU' : 'SPA DAN URUTAN'}</text>`,
    hafiz: () => `<rect width="230" height="138" fill="#fff"/>` +
      [0, 1, 2, 3, 4].map(i => `<path d="M${118 + i * 24} 0h15l-34 60h-15z" fill="#0e989e"/>`).join('') +
      `<text x="20" y="92" ${SANS} font-size="15" font-weight="800" fill="#1b1320">Hafiz Zulkifli</text>
      ${T(UP('JURUGAMBAR MAJLIS'), 20, 107, { size: 7.5, weight: 600, ls: 2, fill: '#1b1320', max: 190 })}
      <text x="20" y="123" ${SANS} font-size="8" fill="#6b6470">Kuala Terengganu</text>`,
    bayu: () => {
      const ln = BR ? two(BR.toUpperCase()) : ['BAYU'], o = { size: ln.length > 1 ? 44 : 72, weight: 900, stretch: '75%', ls: BR ? 0 : -2, ws: BR ? 8 : 0, fill: '#fff' };
      const k = BR ? fitK(ln, o, 202) : 1;
      return `<rect width="230" height="138" fill="#f0642d"/>${ln.length > 1 ? T(ln[0], 14, 90 - 43 * k, o, k) + T(ln[1], 14, 90, o, k) : T(ln[0], 14, 84, o, k)}
      <text x="17" y="112" ${SANS} font-size="10" font-weight="700" letter-spacing="3" fill="#fff">${BR ? 'KEMAMAN · TERENGGANU' : 'BENGKEL MOTOR'}</text>`;
    },
    seri: () => {
      const ln = BR ? two(BR.toUpperCase()) : ['SERI+', 'ROTAN'], o = { size: 34, weight: 300, ls: 1, fill: '#fff5e8', anchor: 'end' };
      const k = BR ? fitK(ln, o, 192) : 1;
      return `<rect width="230" height="138" fill="#c9793f"/>${ln.length > 1 ? T(ln[0], 212, 94 - 36 * k, o, k) + T(ln[1], 212, 94, o, k) : T(ln[0], 212, 86, o, k)}
      <text x="212" y="118" ${SANS} font-size="7.5" letter-spacing="2.5" fill="#fff5e8" text-anchor="end">${BR ? 'CHUKAI · KEMAMAN' : 'PERABOT BUATAN TANGAN'}</text>`;
    },
    blank: () => `<rect width="230" height="138" fill="#fbf9f4"/>`,
    thanks: () => `<rect width="230" height="138" fill="#fbe3ea"/>
      <text x="115" y="66" ${SERIF} font-size="34" font-style="italic" fill="#b3134b" text-anchor="middle">Terima kasih!</text>
      <text x="115" y="88" ${SANS} font-size="8.5" fill="#7a2c48" text-anchor="middle">kerana menyokong bisnes kecil kami</text>
      <rect x="95" y="104" width="40" height="2" fill="#b3134b"/>
      ${T(UP('DAPUR SERI'), 115, 122, { size: 7.5, weight: 700, ls: 2.5, fill: '#b3134b', anchor: 'middle', max: 190 })}`,
    thanksBack: () => `<rect width="230" height="138" fill="#b3134b"/>` +
      Array.from({ length: 40 }, (_, i) => `<circle cx="${14 + (i % 10) * 22.5}" cy="${17 + Math.floor(i / 10) * 35}" r="3" fill="#fbe3ea" opacity=".55"/>`).join('')
  };

  function oneCard(design, x, y, rot, rx, opts) {
    const id = 'c' + (++uid), o = opts || {};
    const w = o.w || 230, h = o.h || 138;
    const sx = w / 230, sy = h / 138;
    const gloss = o.gloss ? `<path d="M${w * 0.5} 0h${w * 0.2}L${w * 0.34} ${h}h-${w * 0.2}z" fill="#fff" opacity=".2"/>` : '';
    const stack = o.stack ? `<rect x="2.4" y="4.6" width="${w}" height="${h}" rx="${rx}" fill="#cfc8bd"/><rect x="1.2" y="2.3" width="${w}" height="${h}" rx="${rx}" fill="#e4ded4"/>` : '';
    return `<defs><clipPath id="${id}"><rect width="${w}" height="${h}" rx="${rx}"/></clipPath></defs>
      <g transform="translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})"><g filter="url(#${o.f})">${stack}<g clip-path="url(#${id})"><g transform="scale(${n(sx)} ${n(sy)})">${CARD[design]()}</g>${gloss}</g></g></g>`;
  }

  function namecard(o) {
    const f = 'f' + (++uid), rx = o.corner === 'round' ? 15 : 3;
    const back = o.side === 'one' ? 'blank' : 'senjaBack';
    return svg(`<defs>${shadow(f, 6, 6, 0.24)}</defs>
      ${oneCard(back, 132, 44, -11, rx, { f, gloss: o.fin === 'gloss' })}
      ${oneCard('senja', 40, 118, 6, rx, { f, stack: true, gloss: o.fin === 'gloss' })}`);
  }

  function thanks(o) {
    const f = 'f' + (++uid), big = o.size === 'a6';
    const w = big ? 262 : 230, h = big ? 185 : 138;
    return svg(`<defs>${shadow(f, 6, 6, 0.24)}</defs>
      ${oneCard(o.side === 'two' ? 'thanksBack' : 'blank', big ? 112 : 136, big ? 24 : 42, -10, 3, { f, w, h, gloss: o.fin === 'gloss' })}
      ${oneCard('thanks', big ? 30 : 38, big ? 86 : 116, 5, 3, { f, w, h, stack: true, gloss: o.fin === 'gloss' })}`);
  }

  /* ---------- stickers ---------- */
  function outline(kind, cx, cy, s) {
    if (kind === 'square') return `<rect x="${n(cx - s / 2)}" y="${n(cy - s / 2)}" width="${n(s)}" height="${n(s)}" rx="${n(s * 0.1)}"/>`;
    if (kind === 'rect') return `<rect x="${n(cx - s * 0.64)}" y="${n(cy - s * 0.41)}" width="${n(s * 1.28)}" height="${n(s * 0.82)}" rx="${n(s * 0.09)}"/>`;
    if (kind === 'diecut') {
      let d = ''; const k = 14;
      for (let i = 0; i < k * 2; i++) { const a = i * Math.PI / k - Math.PI / 2, r = i % 2 ? s * 0.455 : s * 0.52; d += (i ? 'L' : 'M') + n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r); }
      return `<path d="${d}Z" stroke-linejoin="round"/>`;
    }
    return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(s / 2)}"/>`;
  }
  const LABELS = [
    { bg: '#b3261e', fg: '#fff3df', top: 'DAPUR SERI', mid: 'Sambal', bot: 'BILIS PEDAS' },
    { bg: '#f1c232', fg: '#3a2a05', top: 'MADU ASLI', mid: 'Kelulut', bot: 'HUTAN DUNGUN' },
    { bg: '#1f3b2d', fg: '#f6efe2', top: 'SENJA KOPI', mid: 'Kopi O', bot: 'SANGAI SENDIRI' }
  ];
  const lab = i => (BR && i % 3 === 0 ? { bg: '#b3261e', fg: '#fff3df', top: 'TERIMA KASIH', mid: BR, bot: 'SOKONG LOKAL' } : LABELS[i % 3]);
  function sticker(kind, cx, cy, s, rot, design, mat, f) {
    const id = 'k' + (++uid), d = lab(design), clear = mat === 'clear', shape = outline(kind, cx, cy, s);
    const edge = clear
      ? `<g fill="#fff" fill-opacity=".28" stroke="#8f8799" stroke-width="1" stroke-dasharray="4 3">${outline(kind, cx, cy, s * 1.1)}</g>`
      : `<g fill="#fff">${outline(kind, cx, cy, s * 1.1)}</g>`;
    const ring = kind === 'rect'
      ? `<rect x="${n(cx - s * 0.56)}" y="${n(cy - s * 0.33)}" width="${n(s * 1.12)}" height="${n(s * 0.66)}" rx="${n(s * 0.05)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`
      : kind === 'square' ? `<rect x="${n(cx - s * 0.42)}" y="${n(cy - s * 0.42)}" width="${n(s * 0.84)}" height="${n(s * 0.84)}" rx="${n(s * 0.05)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`
        : `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(s * 0.4)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`;
    const sheen = (mat === 'mklam' || mat === 'pp') ? `<path d="M${n(cx - s * 0.1)} ${n(cy - s)}h${n(s * 0.3)}l${n(-s * 0.5)} ${n(s * 2)}h${n(-s * 0.3)}z" fill="#fff" opacity=".16"/>` : '';
    return `<defs><clipPath id="${id}">${shape}</clipPath></defs>
      <g transform="rotate(${rot} ${n(cx)} ${n(cy)})"${f ? ` filter="url(#${f})"` : ''}>${edge}
        <g clip-path="url(#${id})" ${clear ? 'opacity=".9"' : ''}><rect x="${n(cx - s)}" y="${n(cy - s)}" width="${n(s * 2)}" height="${n(s * 2)}" fill="${d.bg}"/>${ring}
          <text x="${n(cx)}" y="${n(cy - s * 0.17)}" ${SANS} font-size="${n(s * 0.075)}" font-weight="700" letter-spacing="${n(s * 0.018)}" fill="${d.fg}" text-anchor="middle">${d.top}</text>
          ${T(d.mid, cx, cy + s * 0.075, { serif: 1, size: s * 0.24, fill: d.fg, anchor: 'middle', max: s * (kind === 'rect' ? 1 : 0.7) })}
          <text x="${n(cx)}" y="${n(cy + s * 0.22)}" ${SANS} font-size="${n(s * 0.062)}" font-weight="600" letter-spacing="${n(s * 0.014)}" fill="${d.fg}" text-anchor="middle">${d.bot}</text>${sheen}</g></g>`;
  }
  function label(o) {
    const f = 'f' + (++uid), k = o.shape || 'round', m = o.mat || 'mk';
    const sc = { s3: 0.86, s4: 0.93, s5: 1, s6: 1.07 }[o.size] || 1;
    return svg(`<defs>${shadow(f, 4, 4, 0.22)}</defs>
      ${sticker(k, 132, 104, 118 * sc, -12, 1, m, f)}${sticker(k, 284, 118, 104 * sc, 10, 2, m, f)}${sticker(k, 204, 188, 146 * sc, -3, 0, m, f)}`);
  }
  function sheet(o) {
    const f = 'f' + (++uid), m = o.mat || 'mk';
    let cells = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const cx = 52 + c * 58, cy = 44 + r * 58, d = lab(r + c);
      cells += `<circle cx="${cx}" cy="${cy}" r="24" fill="${m === 'clear' ? 'none' : d.bg}" ${m === 'clear' ? `stroke="${d.bg}" stroke-width="3"` : ''}/><circle cx="${cx}" cy="${cy}" r="19.5" fill="none" stroke="${m === 'clear' ? d.bg : d.fg}" stroke-width=".8"/>
        ${T(d.mid, cx, cy + 3.5, { serif: 1, size: 10.5, fill: m === 'clear' ? d.bg : d.fg, anchor: 'middle', max: 35 })}`;
      if (o.cut !== 'none') cells += `<circle cx="${cx}" cy="${cy}" r="26.5" fill="none" stroke="#a39aae" stroke-width=".6" stroke-dasharray="2.5 2.5"/>`;
    }
    return svg(`<defs>${shadow(f, 6, 6, 0.22)}</defs>
      <g transform="translate(104 22) rotate(7 110 128)"><g filter="url(#${f})"><rect width="220" height="256" rx="2" fill="${m === 'clear' ? '#f4f1ec' : '#fff'}"/></g>${cells}
        <path d="M220 256l-34 0 34-34z" fill="#e3ded6"/></g>`);
  }

  /* ---------- large format ---------- */
  function bannerDesign(W, H) {
    const u = Math.min(H, W * 0.42);
    return `<rect width="${n(W)}" height="${n(H)}" fill="#f6efe2"/>
      <rect width="${n(W * 0.36)}" height="${n(H)}" fill="#b3261e"/>
      <circle cx="${n(W * 0.18)}" cy="${n(H * 0.5)}" r="${n(u * 0.3)}" fill="#f1c232"/>
      <text x="${n(W * 0.18)}" y="${n(H * 0.5 + u * 0.035)}" ${SANS} font-size="${n(u * 0.115)}" font-weight="900" fill="#3a2a05" text-anchor="middle">KINI</text>
      <text x="${n(W * 0.18)}" y="${n(H * 0.5 + u * 0.15)}" ${SANS} font-size="${n(u * 0.085)}" font-weight="900" fill="#3a2a05" text-anchor="middle">DIBUKA</text>
      ${T(BR || 'Dapur Seri', W * 0.42, H * 0.44, { serif: 1, size: u * 0.25, fill: '#1f3b2d', max: W * 0.53 })}
      <text x="${n(W * 0.42)}" y="${n(H * 0.44 + u * 0.16)}" ${SANS} font-size="${n(u * 0.075)}" font-weight="700" letter-spacing="${n(u * 0.012)}" fill="#b3261e">${BR ? 'SELAMAT DATANG' : 'NASI DAGANG · KOPI · KUIH'}</text>
      <text x="${n(W * 0.42)}" y="${n(H * 0.44 + u * 0.29)}" ${SANS} font-size="${n(u * 0.062)}" fill="#3d4a41">Setiap hari, 7 pagi hingga 3 petang</text>`;
  }
  /* ---------- product page only: dimension lines and a 168 cm person, so the size is easy to judge ---------- */
  const DIM = '#6f6777';
  const dimH = (x1, x2, y, t) => `<path d="M${n(x1)} ${n(y)}H${n(x2)}M${n(x1)} ${n(y - 4)}v8M${n(x2)} ${n(y - 4)}v8" stroke="${DIM}" stroke-width="1" fill="none"/><text x="${n((x1 + x2) / 2)}" y="${n(y - 6)}" ${SANS} font-size="11.5" font-weight="700" fill="#1b1320" text-anchor="middle">${t}</text>`;
  const dimV = (x, y1, y2, t) => `<path d="M${n(x)} ${n(y1)}V${n(y2)}M${n(x - 4)} ${n(y1)}h8M${n(x - 4)} ${n(y2)}h8" stroke="${DIM}" stroke-width="1" fill="none"/><text transform="translate(${n(x - 6)} ${n((y1 + y2) / 2)}) rotate(-90)" ${SANS} font-size="11.5" font-weight="700" fill="#1b1320" text-anchor="middle">${t}</text>`;
  function person(cx, base, k) { // k = pixels per centimetre
    const u = 168 * k / 69.7;
    return `<g transform="translate(${n(cx - 10 * u)} ${n(base - 69.7 * u)}) scale(${u.toFixed(3)})" fill="#c4bcb1"><circle cx="10" cy="5" r="4.6"/><path d="M5 11.5H15a3.2 3.2 0 0 1 3.2 3.2V34.5a1.7 1.7 0 0 1-3.4 0V17h-.5V67.7a2 2 0 0 1-4 0V40h-.6V67.7a2 2 0 0 1-4 0V17h-.5V34.5a1.7 1.7 0 0 1-3.4 0V14.7A3.2 3.2 0 0 1 5 11.5z"/></g>
      <text x="${n(cx)}" y="${n(base - 168 * k - 7)}" ${SANS} font-size="10" font-weight="600" fill="${DIM}" text-anchor="middle">168 cm</text>`;
  }
  const groundLine = y => `<path d="M14 ${y}H386" stroke="#cfc8bd" stroke-width="1"/>`;
  const ftLabel = v => (Math.round(v * 10) / 10) + ' ft';

  function bannerScene(o) {
    const f = 'f' + (++uid), id = 'b' + (++uid), fin = o.fin || 'eye';
    const w = Math.max(1, o.w || 6), h = Math.max(1, o.h || 3), PF = 168 / 30.48, G = 270;
    const low = Math.max(0.6, 4 - h / 2), top = low + h;           // the banner hangs centred near eye level
    const k = Math.min(330 / (w + 2.5), (G - 40) / Math.max(top, PF + 0.5));
    const W = w * k, H = h * k, x = 42 + (330 - (w + 2.5) * k) / 2, y = G - top * k;
    const eyelet = (cx, cy) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="2.8" fill="#d5d0c8" stroke="#8f8799" stroke-width="1"/><circle cx="${n(cx)}" cy="${n(cy)}" r="1.1" fill="#4a4350"/>`;
    const e = Math.min(8, H * 0.12);
    let extra = '';
    if (fin === 'wood') extra = `<rect x="${n(x - 5)}" y="${n(y - 4)}" width="${n(W + 10)}" height="6" rx="1.5" fill="#b08455"/><rect x="${n(x - 5)}" y="${n(y + H - 2)}" width="${n(W + 10)}" height="6" rx="1.5" fill="#b08455"/>`;
    else if (fin === 'pocket') extra = `<rect x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(Math.max(4, H * 0.07))}" fill="#1b1320" opacity=".16"/><rect x="${n(x)}" y="${n(y + H - Math.max(4, H * 0.07))}" width="${n(W)}" height="${n(Math.max(4, H * 0.07))}" fill="#1b1320" opacity=".16"/><rect x="${n(x - 9)}" y="${n(y + 1)}" width="${n(W + 18)}" height="3" rx="1.5" fill="#8f8799"/>`;
    else extra = eyelet(x + e, y + e) + eyelet(x + W - e, y + e) + eyelet(x + e, y + H - e) + eyelet(x + W - e, y + H - e);
    return svg(`<defs>${shadow(f, 5, 5, 0.2)}<clipPath id="${id}"><rect width="${n(W)}" height="${n(H)}" rx="1.5"/></clipPath></defs>${groundLine(G)}
      <g transform="translate(${n(x)} ${n(y)})" filter="url(#${f})"><g clip-path="url(#${id})">${bannerDesign(W, H)}</g></g>${extra}
      ${dimH(x, x + W, y - 14, ftLabel(w))}${dimV(x - 18, y, y + H, ftLabel(h))}${person(x + W + 1.65 * k, G, k / 30.48)}`);
  }
  function banner(o) {
    if (o.stage) return bannerScene(o);
    const f = 'f' + (++uid), id = 'b' + (++uid);
    const w = Math.max(1, o.w || 6), h = Math.max(1, o.h || 3), k = Math.min(316 / w, 176 / h);
    const W = w * k, H = h * k, x = (400 - W) / 2, y = (300 - H) / 2 + 10, fin = o.fin || 'eye';
    let extra = '', rope = '';
    const eyelet = (cx, cy) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="3.4" fill="#d5d0c8" stroke="#8f8799" stroke-width="1"/><circle cx="${n(cx)}" cy="${n(cy)}" r="1.3" fill="#4a4350"/>`;
    if (fin === 'wood') {
      extra = `<rect x="${n(x - 7)}" y="${n(y - 5)}" width="${n(W + 14)}" height="8" rx="2" fill="#b08455"/><rect x="${n(x - 7)}" y="${n(y + H - 3)}" width="${n(W + 14)}" height="8" rx="2" fill="#b08455"/>`;
      rope = `<path d="M${n(x + W * 0.12)} ${n(y - 4)}L200 ${n(y - 40)}L${n(x + W * 0.88)} ${n(y - 4)}" fill="none" stroke="#7d6a52" stroke-width="1.4"/>`;
    } else if (fin === 'pocket') {
      extra = `<rect x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(Math.max(5, H * 0.07))}" fill="#1b1320" opacity=".16"/><rect x="${n(x)}" y="${n(y + H - Math.max(5, H * 0.07))}" width="${n(W)}" height="${n(Math.max(5, H * 0.07))}" fill="#1b1320" opacity=".16"/>
        <rect x="${n(x - 12)}" y="${n(y + 1)}" width="${n(W + 24)}" height="3.4" rx="1.7" fill="#8f8799"/>`;
    } else {
      extra = eyelet(x + 8, y + 8) + eyelet(x + W - 8, y + 8) + eyelet(x + 8, y + H - 8) + eyelet(x + W - 8, y + H - 8);
      rope = `<path d="M${n(x + 8)} ${n(y + 8)}L${n(x - 16)} ${n(y - 22)}M${n(x + W - 8)} ${n(y + 8)}L${n(x + W + 16)} ${n(y - 22)}M${n(x + 8)} ${n(y + H - 8)}L${n(x - 16)} ${n(y + H + 22)}M${n(x + W - 8)} ${n(y + H - 8)}L${n(x + W + 16)} ${n(y + H + 22)}" stroke="#7d6a52" stroke-width="1.3" fill="none"/>`;
    }
    return svg(`<defs>${shadow(f, 7, 7, 0.22)}<clipPath id="${id}"><rect width="${n(W)}" height="${n(H)}" rx="1.5"/></clipPath></defs>${rope}
      <g transform="translate(${n(x)} ${n(y)})" filter="url(#${f})"><g clip-path="url(#${id})">${bannerDesign(W, H)}</g></g>${extra}`);
  }
  /* a tall panel design, drawn in a W x H box */
  function tallDesign(W, H, v) {
    if (v === 'run') return `<rect width="${W}" height="${H}" fill="#0a53be"/>
      <path d="M0 ${n(H * 0.62)}q${n(W * 0.25)} ${n(-H * 0.05)} ${n(W * 0.5)} 0t${n(W * 0.5)} 0V${H}H0z" fill="#083f93"/>
      <circle cx="${n(W * 0.72)}" cy="${n(H * 0.16)}" r="${n(W * 0.17)}" fill="#ffd21f"/>
      ${(() => {
        const o = { size: W * 0.172, weight: 900, stretch: '75%', ws: BR ? W * 0.03 : 0, fill: '#fff' };
        if (!BR) return T('KEMAMAN', W * 0.1, H * 0.36, o) + T('FUN RUN', W * 0.1, H * 0.445, Object.assign({}, o, { fill: '#ffd21f' })) + `<text x="${n(W * 0.1)}" y="${n(H * 0.51)}" ${SANS} font-size="${n(W * 0.085)}" font-weight="700" fill="#fff">5 KM · 10 KM</text>`;
        const ln = two(BR.toUpperCase()), k = fitK(ln, o, W * 0.8), y2 = ln.length > 1 ? H * 0.445 : H * 0.36;
        return T(ln[0], W * 0.1, H * 0.36, o, k) + (ln.length > 1 ? T(ln[1], W * 0.1, H * 0.445, o, k) : '') + T('KINI DIBUKA', W * 0.1, y2 + H * 0.07, { size: W * 0.11, weight: 900, stretch: '75%', fill: '#ffd21f' });
      })()}
      <rect x="${n(W * 0.1)}" y="${n(H * 0.78)}" width="${n(W * 0.8)}" height="${n(H * 0.075)}" fill="#ffd21f"/>
      <text x="${n(W * 0.5)}" y="${n(H * 0.832)}" ${SANS} font-size="${n(W * 0.075)}" font-weight="800" fill="#0a2a5e" text-anchor="middle">${BR ? 'JEMPUT DATANG' : 'DAFTAR SEKARANG'}</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.92)}" ${SANS} font-size="${n(W * 0.055)}" fill="#fff" text-anchor="middle">${BR ? 'Chukai, Kemaman' : 'Pantai Kemasik'}</text>`;
    if (v === 'spa') return `<rect width="${W}" height="${H}" fill="#26302a"/>
      <g fill="none" stroke="#d9b15a" stroke-width="${n(W * 0.012)}" transform="translate(${n(W * 0.5)} ${n(H * 0.2)}) scale(${n(W / 90)})"><path d="M0 12c-9-10-9-22 0-32 9 10 9 22 0 32z"/><path d="M0 12c-14-3-22-12-22-24 12 1 20 9 22 24z"/><path d="M0 12c14-3 22-12 22-24-12 1-20 9-22 24z"/></g>
      ${T(UP('TERATAI'), W * 0.5, H * 0.4, { serif: 1, size: W * 0.17, ls: W * 0.02, fill: '#d9b15a', anchor: 'middle', max: W * 0.84 })}
      <text x="${n(W * 0.5)}" y="${n(H * 0.445)}" ${SANS} font-size="${n(W * 0.05)}" letter-spacing="${n(W * 0.022)}" fill="#d9b15a" text-anchor="middle">${BR ? 'SELAMAT DATANG' : 'SPA DAN URUTAN'}</text>
      <rect x="${n(W * 0.2)}" y="${n(H * 0.52)}" width="${n(W * 0.6)}" height="1" fill="#d9b15a"/>
      ${(BR ? ['Servis pantas', 'Harga berpatutan', 'Buka setiap hari'] : ['Urutan tradisional', 'Rawatan muka', 'Mandi bunga']).map((t, i) => `<text x="${n(W * 0.5)}" y="${n(H * (0.6 + i * 0.055))}" ${SANS} font-size="${n(W * 0.062)}" fill="#f3ead6" text-anchor="middle">${t}</text>`).join('')}
      <text x="${n(W * 0.5)}" y="${n(H * 0.86)}" ${SERIF} font-size="${n(W * 0.1)}" fill="#d9b15a" text-anchor="middle">${BR ? 'Jumpa kami' : 'Dari RM 45'}</text>`;
    return `<rect width="${W}" height="${H}" fill="#f6efe2"/>
      <rect width="${W}" height="${n(H * 0.36)}" fill="#1f3b2d"/>
      <circle cx="${n(W * 0.5)}" cy="${n(H * 0.36)}" r="${n(W * 0.2)}" fill="#e8622c"/>
      ${T(BR || 'Senja Kopi', W * 0.5, H * 0.15, { serif: 1, size: W * 0.17, fill: '#f6efe2', anchor: 'middle', max: W * 0.84 })}
      <text x="${n(W * 0.5)}" y="${n(H * 0.375)}" ${SANS} font-size="${n(W * 0.085)}" font-weight="900" fill="#fff" text-anchor="middle">PROMO</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.6)}" ${SANS} font-size="${n(W * 0.2)}" font-weight="900" style="font-stretch:75%" fill="#1f3b2d" text-anchor="middle">${BR ? 'BELI 2' : 'KOPI AIS'}</text>
      ${T(BR ? 'Percuma 1' : 'RM 5', W * 0.5, H * 0.7, { serif: 1, size: W * 0.2, fill: '#e8622c', anchor: 'middle', max: W * 0.8 })}
      <rect x="${n(W * 0.18)}" y="${n(H * 0.76)}" width="${n(W * 0.64)}" height="1.2" fill="#1f3b2d"/>
      <text x="${n(W * 0.5)}" y="${n(H * 0.83)}" ${SANS} font-size="${n(W * 0.062)}" font-weight="600" fill="#1f3b2d" text-anchor="middle">Isnin hingga Khamis</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.885)}" ${SANS} font-size="${n(W * 0.062)}" fill="#3d4a41" text-anchor="middle">3 petang hingga 6 petang</text>`;
  }
  function panel(x, y, W, H, v, f) {
    const id = 'p' + (++uid);
    return `<defs><clipPath id="${id}"><rect width="${W}" height="${H}" rx="1.5"/></clipPath></defs><g transform="translate(${n(x)} ${n(y)})" filter="url(#${f})"><g clip-path="url(#${id})">${tallDesign(W, H, v)}</g></g>`;
  }
  const floor = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="7" fill="#1b1320" opacity=".12"/>`;
  function bunting(o) {
    const st = o.stage, f = 'f' + (++uid);
    const dims = (st ? { b25: [66, 165], b26: [66, 198], b256: [82, 198] } : { b25: [86, 215], b26: [80, 240], b256: [100, 240] })[o.size] || (st ? [66, 165] : [86, 215]);
    const lbl = { b25: ['2 ft', '5 ft'], b26: ['2 ft', '6 ft'], b256: ['2.5 ft', '6 ft'] }[o.size] || ['2 ft', '5 ft'];
    const W = dims[0], H = dims[1], cx = st ? 166 : 200, x = cx - W / 2;
    if (o.stand === 't') {
      const y = st ? 249 - H : 22;
      return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(cx, 281, 62)}
        <rect x="${cx - 2}" y="${y - 6}" width="4" height="${n(281 - y)}" fill="#8f8799"/><rect x="${n(x - 4)}" y="${y - 7}" width="${W + 8}" height="5" rx="2" fill="#5d5566"/>
        <rect x="${cx - 42}" y="276" width="84" height="6" rx="3" fill="#5d5566"/><rect x="${n(x - 4)}" y="${n(y + H)}" width="${W + 8}" height="4" rx="2" fill="#5d5566"/>
        ${panel(x, y, W, H, 'kopi', f)}${st ? dimH(x, x + W, y - 20, lbl[0]) + dimV(x - 22, y, y + H, lbl[1]) + person(x + W + 56, 279, 1.08) : ''}`);
    }
    const y = st ? 244 - H : 44;
    return svg(`<defs>${shadow(f, 6, 6, 0.22)}</defs>${st ? groundLine(279) : ''}
      <path d="M${n(x + 9)} ${y + 8}L${n(x - 6)} ${y - 26}M${n(x + W - 9)} ${y + 8}L${n(x + W + 6)} ${y - 26}" stroke="#7d6a52" stroke-width="1.3"/>
      ${panel(x, y, W, H, 'kopi', f)}
      <circle cx="${n(x + 9)}" cy="${y + 8}" r="3.2" fill="#d5d0c8" stroke="#8f8799"/><circle cx="${n(x + W - 9)}" cy="${y + 8}" r="3.2" fill="#d5d0c8" stroke="#8f8799"/>
      ${st ? dimH(x, x + W, y + H + 24, lbl[0]) + dimV(x - 22, y, y + H, lbl[1]) + person(x + W + 56, 279, 1.08) : ''}`);
  }
  function rollup(o) {
    const st = o.stage, f = 'f' + (++uid), wide = o.base === 'wide', W = st ? 92 : 104, H = st ? 216 : 236, x = st ? 122 : 148, y = st ? 42 : 22, cx = x + W / 2;
    return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(cx, 281, st ? 70 : 78)}
      <rect x="${cx - 2}" y="${y + 4}" width="4" height="${H}" fill="#8f8799"/>
      ${panel(x, y, W, H, 'run', f)}
      <rect x="${x - 3}" y="${y - 4}" width="${W + 6}" height="6" rx="2" fill="#aaa4b1"/>
      <rect x="${wide ? x - 16 : x - 9}" y="${y + H - 2}" width="${wide ? W + 32 : W + 18}" height="${wide ? 18 : 13}" rx="${wide ? 9 : 4}" fill="#c9c4ce"/>
      <rect x="${wide ? x - 16 : x - 9}" y="${y + H - 2}" width="${wide ? W + 32 : W + 18}" height="4" rx="2" fill="#e6e2ea"/>
      ${wide ? '' : `<rect x="${x + 2}" y="${y + H + 10}" width="22" height="5" rx="2" fill="#5d5566"/><rect x="${x + W - 24}" y="${y + H + 10}" width="22" height="5" rx="2" fill="#5d5566"/>`}
      ${st ? dimH(x, x + W, y - 16, '85 cm') + dimV(x - 24, y, y + H, '200 cm') + person(x + W + 60, 279, 1.08) : ''}`);
  }
  function xstand(o) {
    const st = o.stage, f = 'f' + (++uid), big = o.size === 'x80';
    const W = st ? (big ? 86 : 65) : (big ? 104 : 90), H = st ? (big ? 194 : 173) : (big ? 234 : 216), cx = st ? 164 : 200, x = cx - W / 2, y = st ? 268 - H : (big ? 26 : 40);
    return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(cx, 281, 70)}
      <path d="M${n(x - 6)} ${y - 6}L${n(x + W + 20)} 281M${n(x + W + 6)} ${y - 6}L${n(x - 20)} 281" stroke="#5d5566" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M${cx} ${n(y + H / 2)}L${cx} 281" stroke="#8f8799" stroke-width="3"/>
      ${panel(x, y, W, H, 'spa', f)}${st ? dimH(x, x + W, y - 20, big ? '80 cm' : '60 cm') + dimV(x - 28, y, y + H, big ? '180 cm' : '160 cm') + person(x + W + 60, 279, 1.08) : ''}`);
  }

  /* ---------- apparel ---------- */
  const TEE = 'M132 34 L170 20 Q200 52 230 20 L268 34 L340 74 L312 128 L276 110 L276 276 Q200 286 124 276 L124 110 L88 128 L60 74 Z';
  const TEE_LONG = 'M132 34 L170 20 Q200 52 230 20 L268 34 L332 66 L356 232 L322 238 L292 118 L276 122 L276 276 Q200 286 124 276 L124 122 L108 118 L78 238 L44 232 L68 66 Z';
  const SHIRT = { white: ['#fdfdfb', '#cfc9c0', '#1f3b2d'], black: ['#25222b', '#0d0b10', '#f6efe2'], navy: ['#1c2c5b', '#111c3d', '#f6efe2'], maroon: ['#7a1730', '#551021', '#f6efe2'], purple: ['#5a0f78', '#3c0a51', '#ffd21f'] };
  function teeShape(fill, line, long, collar) {
    const neck = collar === 'v' ? 'M170 20 L200 62 L230 20' : 'M170 20 Q200 52 230 20';
    const rib = collar === 'v' ? 'M162 23 L200 74 L238 23' : 'M162 23 Q200 66 238 23';
    const polo = collar === 'polo' ? `<path d="M170 20 L200 44 L186 62 L160 28z M230 20 L200 44 L214 62 L240 28z" fill="${fill}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/><path d="M200 44V92" stroke="${line}" stroke-width="1.6"/>` : '';
    return `<path d="${long ? TEE_LONG : TEE}" fill="${fill}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="${rib}" fill="none" stroke="${line}" stroke-width="1.4" opacity=".7"/><path d="${neck}" fill="none" stroke="${line}" stroke-width="1.6"/>
      <path d="M124 ${long ? 122 : 110}V276M276 ${long ? 122 : 110}V276" stroke="${line}" stroke-width="1" opacity=".35"/>
      <path d="M126 262Q200 272 274 262" fill="none" stroke="${line}" stroke-width="1" opacity=".45"/>${polo}`;
  }
  function teePrint(ink, big) {
    const s = big ? 1.28 : 1, cy = big ? 150 : 138;
    return `<g transform="translate(200 ${cy}) scale(${s})">
      <circle cx="0" cy="-12" r="24" fill="#e8622c"/>
      <path d="M-44 -4q11 -7 22 0t22 0 22 0 22 0v7q-11 7 -22 0t-22 0 -22 0 -22 0z" fill="${ink}"/>
      <path d="M-44 9q11 -7 22 0t22 0 22 0 22 0" fill="none" stroke="${ink}" stroke-width="2.6"/>
      ${(() => {
        const o = { size: 15, weight: 900, ls: 3, fill: ink, anchor: 'middle' }, ln = BR ? two(BR.toUpperCase()) : ['KEMASIK'], k = BR ? fitK(ln, o, 104) : 1;
        if (ln.length > 1) return T(ln[0], 1.5, 32, o, k) + T(ln[1], 1.5, 32 + 16.5 * k, o, k);
        return T(ln[0], 1.5, 33, o, k) + `<text x="0" y="45" ${SANS} font-size="6.5" font-weight="700" letter-spacing="2.2" fill="${ink}" text-anchor="middle">PANTAI · KEMAMAN</text>`;
      })()}</g>`;
  }
  function tshirt(o) {
    const f = 'f' + (++uid), c = SHIRT[o.color] || SHIRT.white, both = o.area === 'both';
    const back = both ? `<g transform="translate(92 6) scale(.9)" filter="url(#${f})" opacity=".97">${teeShape(c[0], c[1])}
      ${T(UP('KEMASIK'), 200, 128, { size: 17, weight: 900, ls: 3, fill: c[2], anchor: 'middle', max: 126 })}<text x="200" y="198" ${SANS} font-size="72" font-weight="900" style="font-stretch:75%" fill="${c[2]}" text-anchor="middle">27</text></g>` : '';
    return svg(`<defs>${shadow(f, 6, 7, 0.2)}</defs>${back}
      <g transform="${both ? 'translate(-52 12) scale(.96)' : 'translate(0 2)'}" filter="url(#${f})">${teeShape(c[0], c[1])}${teePrint(c[2], o.area === 'a3')}</g>`);
  }
  function jersey(o) {
    const f = 'f' + (++uid), id = 'j' + (++uid), long = o.sleeve === 'long', path = long ? TEE_LONG : TEE, trim = '#062d6b';
    const band = o.collar === 'v' ? 'M160 24 L200 76 L240 24 L230 20 L200 60 L170 20z' : 'M160 24 Q200 70 240 24 L230 20 Q200 52 170 20z';
    const collar = o.collar === 'polo'
      ? `<path d="M170 20 L200 46 L184 66 L156 27z M230 20 L200 46 L216 66 L244 27z" fill="${trim}"/><path d="M200 46V96" stroke="${trim}" stroke-width="2"/>`
      : `<path d="${band}" fill="${trim}"/>`;
    const cuffs = long
      ? `<path d="M356 232 L322 238 L320 227 L354 221z M44 232 L78 238 L80 227 L46 221z" fill="${trim}"/>`
      : `<path d="M340 74 L312 128 L302 123 L330 69z M60 74 L88 128 L98 123 L70 69z" fill="${trim}"/>`;
    return svg(`<defs>${shadow(f, 6, 7, 0.2)}<clipPath id="${id}"><path d="${path}"/></clipPath></defs>
      <g transform="translate(0 2)" filter="url(#${f})">
        <g clip-path="url(#${id})"><rect width="400" height="300" fill="#0a53be"/>
          <path d="M40 300L190 0h46L86 300zM150 300L300 0h20L170 300z" fill="#ffd21f"/><path d="M96 300L246 0h14L110 300z" fill="#fff"/>${cuffs}</g>
        <path d="${path}" fill="none" stroke="${trim}" stroke-width="1.6" stroke-linejoin="round"/>${collar}
        ${T(UP('BAYU FC'), 200, 118, { size: 13, weight: 900, ls: 2.5, fill: '#fff', anchor: 'middle', max: 124, more: ` stroke="${trim}" stroke-width="3" paint-order="stroke"` })}
        <text x="200" y="208" ${SANS} font-size="84" font-weight="900" style="font-stretch:75%" fill="#fff" stroke="${trim}" stroke-width="2" paint-order="stroke" text-anchor="middle">10</text>
        ${o.nm === 'yes' ? `<text x="200" y="240" ${SANS} font-size="12" font-weight="800" letter-spacing="3" fill="#fff" text-anchor="middle">AMIRUL</text>` : ''}
      </g>`);
  }

  /* ---------- hero: rows of cards and stickers; the page lays them out as a drifting, tilted table ---------- */
  const WALL = [
    ['hafiz', 'seri', 'senja', 'stripes', 'bayu', 'teratai', 'thanks', 'senjaBack'],
    ['stripes', 'bayu', 'teratai', '@0', 'hafiz', 'senjaBack', 'seri', 'senja'],
    ['senjaBack', 'thanks', 'stripes', 'seri', 'senja', 'bayu', 'hafiz', 'teratai'],
    ['teratai', 'senja', 'bayu', 'thanksBack', 'hafiz', 'stripes', '@1', 'seri'],
    ['seri', 'hafiz', 'senjaBack', 'stripes', 'teratai', 'thanks', 'bayu', 'senja'],
    ['bayu', 'stripes', 'thanks', 'senja', 'seri', 'hafiz', 'teratai', 'senjaBack']
  ];
  function wall() {
    return WALL.map((row, r) => {
      const set = () => row.map((d, c) => d[0] === '@'
        ? `<span class="ws" style="--i:${c}">${svg(sticker('round', 100, 100, 180, r % 2 ? 9 : -8, +d[1], 'mk', null), '0 0 200 200')}</span>`
        : `<span class="wc${(r + c) % 4 === 0 ? ' r' : ''}${(r + c) % 3 === 0 ? ' st' : ''}" style="--i:${c}"><svg viewBox="0 0 230 138" aria-hidden="true" focusable="false">${CARD[d]()}</svg></span>`).join('');
      return set() + set(); // two copies, so the row can loop without a seam
    });
  }

  function render(p, cfg, opts) {
    const s = (cfg && cfg.sel) || {}, stage = !!(opts && opts.stage);
    switch (p.art) {
      case 'namecard': return namecard(s);
      case 'thanks': return thanks(s);
      case 'label': return label(s);
      case 'sheet': return sheet(s);
      case 'banner': return banner({ w: cfg ? cfg.w : 6, h: cfg ? cfg.h : 3, fin: s.fin, stage });
      case 'bunting': return bunting({ size: s.size, stand: s.stand, stage });
      case 'tstand': return bunting({ size: s.size, stand: 't', stage });
      case 'rollup': return rollup({ base: s.base, stage });
      case 'xstand': return xstand({ size: s.size, stage });
      case 'tshirt': return tshirt(s);
      case 'jersey': return jersey(s);
    }
    return '';
  }
  const setBrand = v => { BR = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 24); };
  return { render, wall, setBrand, flush: () => widths.clear() };
})();
