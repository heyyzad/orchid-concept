/* Product mockups, drawn as SVG so they can react to the options a customer picks.
   Every mockup carries a made-up sample design; the real store should use OD&P's own product photos. */
window.ODArt = (function () {
  'use strict';
  let uid = 0;
  const n = v => (+v).toFixed(1);
  const SERIF = "font-family=\"'DM Serif Display',Georgia,serif\"";
  const SANS = "font-family=\"Archivo,Arial,sans-serif\"";
  const svg = (body, vb, par) => `<svg class="art" viewBox="${vb || '0 0 400 300'}"${par ? ' preserveAspectRatio="' + par + '"' : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  const shadow = (id, dy, blur, op) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="${dy || 5}" stdDeviation="${blur || 5}" flood-color="#1b1320" flood-opacity="${op || 0.22}"/></filter>`;

  /* ---------- sample business card designs, each drawn in a 230 x 138 box ---------- */
  const CARD = {
    senja: () => `<rect width="230" height="138" fill="#f6efe2"/>
      <circle cx="38" cy="42" r="14" fill="#e8622c"/><rect x="20" y="62" width="36" height="3" fill="#1f3b2d"/>
      <text x="68" y="51" ${SERIF} font-size="25" fill="#1f3b2d">Senja Kopi</text>
      <text x="20" y="101" ${SANS} font-size="11" font-weight="700" fill="#1f3b2d">Aina Rahman</text>
      <text x="20" y="115" ${SANS} font-size="8.5" fill="#5b6a60">Pengurus Kedai</text>
      <text x="210" y="115" ${SANS} font-size="8.5" fill="#5b6a60" text-anchor="end">Chukai, Kemaman</text>`,
    senjaBack: () => `<rect width="230" height="138" fill="#1f3b2d"/>
      <circle cx="115" cy="54" r="19" fill="#e8622c"/><rect x="88" y="80" width="54" height="3" fill="#f6efe2"/>
      <text x="115" y="106" ${SANS} font-size="11" font-weight="700" letter-spacing="4.5" fill="#f6efe2" text-anchor="middle">SENJA KOPI</text>`,
    stripes: () => `<rect width="230" height="138" fill="#cfe94f"/>` +
      [70, 104, 58, 92, 118, 66, 100, 80, 112].map((h, i) => `<rect x="${18 + i * 22}" y="0" width="12" height="${h}" fill="#fff"/>`).join('') +
      `<text x="18" y="126" ${SANS} font-size="9" font-weight="700" letter-spacing="1.5" fill="#2a3a08">LADANG HIJAU</text>`,
    teratai: () => `<rect width="230" height="138" fill="#26302a"/>
      <g fill="none" stroke="#d9b15a" stroke-width="1.6"><path d="M115 60c-9-10-9-22 0-32 9 10 9 22 0 32z"/><path d="M115 60c-14-3-22-12-22-24 12 1 20 9 22 24z"/><path d="M115 60c14-3 22-12 22-24-12 1-20 9-22 24z"/></g>
      <text x="115" y="92" ${SERIF} font-size="23" letter-spacing="4" fill="#d9b15a" text-anchor="middle">TERATAI</text>
      <text x="115" y="108" ${SANS} font-size="7" letter-spacing="3" fill="#d9b15a" text-anchor="middle">SPA DAN URUTAN</text>`,
    hafiz: () => `<rect width="230" height="138" fill="#fff"/>` +
      [0, 1, 2, 3, 4].map(i => `<path d="M${118 + i * 24} 0h15l-34 60h-15z" fill="#0e989e"/>`).join('') +
      `<text x="20" y="92" ${SANS} font-size="15" font-weight="800" fill="#1b1320">Hafiz Zulkifli</text>
      <text x="20" y="107" ${SANS} font-size="7.5" font-weight="600" letter-spacing="2" fill="#1b1320">JURUGAMBAR MAJLIS</text>
      <text x="20" y="123" ${SANS} font-size="8" fill="#6b6470">Kuala Terengganu</text>`,
    bayu: () => `<rect width="230" height="138" fill="#f0642d"/>
      <text x="14" y="84" ${SANS} font-size="72" font-weight="900" style="font-stretch:75%" fill="#fff" letter-spacing="-2">BAYU</text>
      <text x="17" y="112" ${SANS} font-size="10" font-weight="700" letter-spacing="3" fill="#fff">BENGKEL MOTOR</text>`,
    seri: () => `<rect width="230" height="138" fill="#c9793f"/>
      <text x="212" y="58" ${SANS} font-size="34" font-weight="300" fill="#fff5e8" text-anchor="end" letter-spacing="1">SERI+</text>
      <text x="212" y="94" ${SANS} font-size="34" font-weight="300" fill="#fff5e8" text-anchor="end" letter-spacing="1">ROTAN</text>
      <text x="212" y="118" ${SANS} font-size="7.5" letter-spacing="2.5" fill="#fff5e8" text-anchor="end">PERABOT BUATAN TANGAN</text>`,
    blank: () => `<rect width="230" height="138" fill="#fbf9f4"/>`,
    thanks: () => `<rect width="230" height="138" fill="#fbe3ea"/>
      <text x="115" y="66" ${SERIF} font-size="34" font-style="italic" fill="#b3134b" text-anchor="middle">Terima kasih!</text>
      <text x="115" y="88" ${SANS} font-size="8.5" fill="#7a2c48" text-anchor="middle">kerana menyokong bisnes kecil kami</text>
      <rect x="95" y="104" width="40" height="2" fill="#b3134b"/>
      <text x="115" y="122" ${SANS} font-size="7.5" font-weight="700" letter-spacing="2.5" fill="#b3134b" text-anchor="middle">DAPUR SERI</text>`,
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
  function sticker(kind, cx, cy, s, rot, design, mat, f) {
    const id = 'k' + (++uid), d = LABELS[design % 3], clear = mat === 'clear', shape = outline(kind, cx, cy, s);
    const edge = clear
      ? `<g fill="#fff" fill-opacity=".28" stroke="#8f8799" stroke-width="1" stroke-dasharray="4 3">${outline(kind, cx, cy, s * 1.1)}</g>`
      : `<g fill="#fff">${outline(kind, cx, cy, s * 1.1)}</g>`;
    const ring = kind === 'rect'
      ? `<rect x="${n(cx - s * 0.56)}" y="${n(cy - s * 0.33)}" width="${n(s * 1.12)}" height="${n(s * 0.66)}" rx="${n(s * 0.05)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`
      : kind === 'square' ? `<rect x="${n(cx - s * 0.42)}" y="${n(cy - s * 0.42)}" width="${n(s * 0.84)}" height="${n(s * 0.84)}" rx="${n(s * 0.05)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`
        : `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(s * 0.4)}" fill="none" stroke="${d.fg}" stroke-width="${n(s * 0.012)}"/>`;
    const sheen = (mat === 'mklam' || mat === 'pp') ? `<path d="M${n(cx - s * 0.1)} ${n(cy - s)}h${n(s * 0.3)}l${n(-s * 0.5)} ${n(s * 2)}h${n(-s * 0.3)}z" fill="#fff" opacity=".16"/>` : '';
    return `<defs><clipPath id="${id}">${shape}</clipPath></defs>
      <g transform="rotate(${rot} ${n(cx)} ${n(cy)})" filter="url(#${f})">${edge}
        <g clip-path="url(#${id})" ${clear ? 'opacity=".9"' : ''}><rect x="${n(cx - s)}" y="${n(cy - s)}" width="${n(s * 2)}" height="${n(s * 2)}" fill="${d.bg}"/>${ring}
          <text x="${n(cx)}" y="${n(cy - s * 0.17)}" ${SANS} font-size="${n(s * 0.075)}" font-weight="700" letter-spacing="${n(s * 0.018)}" fill="${d.fg}" text-anchor="middle">${d.top}</text>
          <text x="${n(cx)}" y="${n(cy + s * 0.075)}" ${SERIF} font-size="${n(s * 0.24)}" fill="${d.fg}" text-anchor="middle">${d.mid}</text>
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
      const cx = 52 + c * 58, cy = 44 + r * 58, d = LABELS[(r + c) % 3];
      cells += `<circle cx="${cx}" cy="${cy}" r="24" fill="${m === 'clear' ? 'none' : d.bg}" ${m === 'clear' ? `stroke="${d.bg}" stroke-width="3"` : ''}/><circle cx="${cx}" cy="${cy}" r="19.5" fill="none" stroke="${m === 'clear' ? d.bg : d.fg}" stroke-width=".8"/>
        <text x="${cx}" y="${cy + 3.5}" ${SERIF} font-size="10.5" fill="${m === 'clear' ? d.bg : d.fg}" text-anchor="middle">${d.mid}</text>`;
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
      <text x="${n(W * 0.42)}" y="${n(H * 0.44)}" ${SERIF} font-size="${n(u * 0.25)}" fill="#1f3b2d">Dapur Seri</text>
      <text x="${n(W * 0.42)}" y="${n(H * 0.44 + u * 0.16)}" ${SANS} font-size="${n(u * 0.075)}" font-weight="700" letter-spacing="${n(u * 0.012)}" fill="#b3261e">NASI DAGANG · KOPI · KUIH</text>
      <text x="${n(W * 0.42)}" y="${n(H * 0.44 + u * 0.29)}" ${SANS} font-size="${n(u * 0.062)}" fill="#3d4a41">Setiap hari, 7 pagi hingga 3 petang</text>`;
  }
  function banner(o) {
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
      <text x="${n(W * 0.1)}" y="${n(H * 0.36)}" ${SANS} font-size="${n(W * 0.172)}" font-weight="900" style="font-stretch:75%" fill="#fff">KEMAMAN</text>
      <text x="${n(W * 0.1)}" y="${n(H * 0.445)}" ${SANS} font-size="${n(W * 0.172)}" font-weight="900" style="font-stretch:75%" fill="#ffd21f">FUN RUN</text>
      <text x="${n(W * 0.1)}" y="${n(H * 0.51)}" ${SANS} font-size="${n(W * 0.085)}" font-weight="700" fill="#fff">5 KM · 10 KM</text>
      <rect x="${n(W * 0.1)}" y="${n(H * 0.78)}" width="${n(W * 0.8)}" height="${n(H * 0.075)}" fill="#ffd21f"/>
      <text x="${n(W * 0.5)}" y="${n(H * 0.832)}" ${SANS} font-size="${n(W * 0.075)}" font-weight="800" fill="#0a2a5e" text-anchor="middle">DAFTAR SEKARANG</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.92)}" ${SANS} font-size="${n(W * 0.055)}" fill="#fff" text-anchor="middle">Pantai Kemasik</text>`;
    if (v === 'spa') return `<rect width="${W}" height="${H}" fill="#26302a"/>
      <g fill="none" stroke="#d9b15a" stroke-width="${n(W * 0.012)}" transform="translate(${n(W * 0.5)} ${n(H * 0.2)}) scale(${n(W / 90)})"><path d="M0 12c-9-10-9-22 0-32 9 10 9 22 0 32z"/><path d="M0 12c-14-3-22-12-22-24 12 1 20 9 22 24z"/><path d="M0 12c14-3 22-12 22-24-12 1-20 9-22 24z"/></g>
      <text x="${n(W * 0.5)}" y="${n(H * 0.4)}" ${SERIF} font-size="${n(W * 0.17)}" letter-spacing="${n(W * 0.02)}" fill="#d9b15a" text-anchor="middle">TERATAI</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.445)}" ${SANS} font-size="${n(W * 0.05)}" letter-spacing="${n(W * 0.022)}" fill="#d9b15a" text-anchor="middle">SPA DAN URUTAN</text>
      <rect x="${n(W * 0.2)}" y="${n(H * 0.52)}" width="${n(W * 0.6)}" height="1" fill="#d9b15a"/>
      <text x="${n(W * 0.5)}" y="${n(H * 0.6)}" ${SANS} font-size="${n(W * 0.062)}" fill="#f3ead6" text-anchor="middle">Urutan tradisional</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.655)}" ${SANS} font-size="${n(W * 0.062)}" fill="#f3ead6" text-anchor="middle">Rawatan muka</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.71)}" ${SANS} font-size="${n(W * 0.062)}" fill="#f3ead6" text-anchor="middle">Mandi bunga</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.86)}" ${SERIF} font-size="${n(W * 0.1)}" fill="#d9b15a" text-anchor="middle">Dari RM 45</text>`;
    return `<rect width="${W}" height="${H}" fill="#f6efe2"/>
      <rect width="${W}" height="${n(H * 0.36)}" fill="#1f3b2d"/>
      <circle cx="${n(W * 0.5)}" cy="${n(H * 0.36)}" r="${n(W * 0.2)}" fill="#e8622c"/>
      <text x="${n(W * 0.5)}" y="${n(H * 0.15)}" ${SERIF} font-size="${n(W * 0.17)}" fill="#f6efe2" text-anchor="middle">Senja Kopi</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.375)}" ${SANS} font-size="${n(W * 0.085)}" font-weight="900" fill="#fff" text-anchor="middle">PROMO</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.6)}" ${SANS} font-size="${n(W * 0.2)}" font-weight="900" style="font-stretch:75%" fill="#1f3b2d" text-anchor="middle">KOPI AIS</text>
      <text x="${n(W * 0.5)}" y="${n(H * 0.7)}" ${SERIF} font-size="${n(W * 0.2)}" fill="#e8622c" text-anchor="middle">RM 5</text>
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
    const f = 'f' + (++uid), dims = { b25: [86, 215], b26: [80, 240], b256: [100, 240] }[o.size] || [86, 215];
    const W = dims[0], H = dims[1], x = 200 - W / 2;
    if (o.stand === 't') {
      const y = 22;
      return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(200, 281, 62)}
        <rect x="198" y="${y - 6}" width="4" height="${n(281 - y)}" fill="#8f8799"/><rect x="${n(x - 4)}" y="${y - 7}" width="${W + 8}" height="5" rx="2" fill="#5d5566"/>
        <rect x="158" y="276" width="84" height="6" rx="3" fill="#5d5566"/><rect x="${n(x - 4)}" y="${n(y + H)}" width="${W + 8}" height="4" rx="2" fill="#5d5566"/>
        ${panel(x, y, W, H, 'kopi', f)}`);
    }
    const y = 44;
    return svg(`<defs>${shadow(f, 6, 6, 0.22)}</defs>
      <path d="M${n(x + 9)} ${y + 8}L${n(x - 6)} ${y - 26}M${n(x + W - 9)} ${y + 8}L${n(x + W + 6)} ${y - 26}" stroke="#7d6a52" stroke-width="1.3"/>
      ${panel(x, y, W, H, 'kopi', f)}
      <circle cx="${n(x + 9)}" cy="${y + 8}" r="3.2" fill="#d5d0c8" stroke="#8f8799"/><circle cx="${n(x + W - 9)}" cy="${y + 8}" r="3.2" fill="#d5d0c8" stroke="#8f8799"/>`);
  }
  function rollup(o) {
    const f = 'f' + (++uid), wide = o.base === 'wide', W = 104, H = 236, x = 148, y = 22;
    return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(200, 281, 78)}
      <rect x="198" y="${y + 4}" width="4" height="${H}" fill="#8f8799"/>
      ${panel(x, y, W, H, 'run', f)}
      <rect x="${x - 3}" y="${y - 4}" width="${W + 6}" height="6" rx="2" fill="#aaa4b1"/>
      <rect x="${wide ? x - 16 : x - 9}" y="${y + H - 2}" width="${wide ? W + 32 : W + 18}" height="${wide ? 18 : 13}" rx="${wide ? 9 : 4}" fill="#c9c4ce"/>
      <rect x="${wide ? x - 16 : x - 9}" y="${y + H - 2}" width="${wide ? W + 32 : W + 18}" height="4" rx="2" fill="#e6e2ea"/>
      ${wide ? '' : `<rect x="${x + 2}" y="${y + H + 10}" width="22" height="5" rx="2" fill="#5d5566"/><rect x="${x + W - 24}" y="${y + H + 10}" width="22" height="5" rx="2" fill="#5d5566"/>`}`);
  }
  function xstand(o) {
    const f = 'f' + (++uid), big = o.size === 'x80', W = big ? 104 : 90, H = big ? 234 : 216, x = 200 - W / 2, y = big ? 26 : 40;
    return svg(`<defs>${shadow(f, 3, 4, 0.18)}</defs>${floor(200, 281, 70)}
      <path d="M${n(x - 6)} ${y - 6}L${n(x + W + 20)} 281M${n(x + W + 6)} ${y - 6}L${n(x - 20)} 281" stroke="#5d5566" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M200 ${n(y + H / 2)}L200 281" stroke="#8f8799" stroke-width="3"/>
      ${panel(x, y, W, H, 'spa', f)}`);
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
      <text x="0" y="33" ${SANS} font-size="15" font-weight="900" letter-spacing="3" fill="${ink}" text-anchor="middle">KEMASIK</text>
      <text x="0" y="45" ${SANS} font-size="6.5" font-weight="700" letter-spacing="2.2" fill="${ink}" text-anchor="middle">PANTAI · KEMAMAN</text></g>`;
  }
  function tshirt(o) {
    const f = 'f' + (++uid), c = SHIRT[o.color] || SHIRT.white, both = o.area === 'both';
    const back = both ? `<g transform="translate(92 6) scale(.9)" filter="url(#${f})" opacity=".97">${teeShape(c[0], c[1])}
      <text x="200" y="128" ${SANS} font-size="17" font-weight="900" letter-spacing="3" fill="${c[2]}" text-anchor="middle">KEMASIK</text><text x="200" y="198" ${SANS} font-size="72" font-weight="900" style="font-stretch:75%" fill="${c[2]}" text-anchor="middle">27</text></g>` : '';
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
        <text x="200" y="118" ${SANS} font-size="13" font-weight="900" letter-spacing="2.5" fill="#fff" stroke="${trim}" stroke-width="3" paint-order="stroke" text-anchor="middle">BAYU FC</text>
        <text x="200" y="208" ${SANS} font-size="84" font-weight="900" style="font-stretch:75%" fill="#fff" stroke="${trim}" stroke-width="2" paint-order="stroke" text-anchor="middle">10</text>
        ${o.nm === 'yes' ? `<text x="200" y="240" ${SANS} font-size="12" font-weight="800" letter-spacing="3" fill="#fff" text-anchor="middle">AMIRUL</text>` : ''}
      </g>`);
  }

  /* ---------- hero: a tilted table of cards and stickers, cropped by its frame ---------- */
  function hero() {
    const f = 'f' + (++uid);
    const rows = [
      ['hafiz', 'seri', 'senja', 'stripes', 'bayu', 'teratai', 'thanks'],
      ['stripes', 'bayu', 'teratai', 'hafiz', 'senjaBack', 'seri', 'senja'],
      ['senjaBack', 'thanks', 'stripes', 'seri', 'senja', 'bayu', 'hafiz'],
      ['teratai', 'senja', 'bayu', 'thanksBack', 'hafiz', 'stripes', 'seri'],
      ['seri', 'hafiz', 'senjaBack', 'stripes', 'teratai', 'thanks', 'bayu'],
      ['bayu', 'stripes', 'thanks', 'senja', 'seri', 'hafiz', 'teratai']
    ];
    let cards = '';
    rows.forEach((row, r) => row.forEach((d, c) => { cards += oneCard(d, -560 + c * 262 + (r % 2 ? 118 : 0), -300 + r * 172, 0, (r + c) % 4 === 0 ? 15 : 3, { f, stack: (r + c) % 3 === 0 }); }));
    return svg(`<defs>${shadow(f, 7, 7, 0.26)}</defs>
      <g transform="rotate(-17 380 300)">${cards}</g>
      ${sticker('round', 520, 420, 156, 12, 0, 'mk', f)}`, '0 0 760 600', 'xMidYMid slice');
  }

  function render(p, cfg) {
    const s = (cfg && cfg.sel) || {};
    switch (p.art) {
      case 'namecard': return namecard(s);
      case 'thanks': return thanks(s);
      case 'label': return label(s);
      case 'sheet': return sheet(s);
      case 'banner': return banner({ w: cfg ? cfg.w : 6, h: cfg ? cfg.h : 3, fin: s.fin });
      case 'bunting': return bunting(s);
      case 'tstand': return bunting({ size: s.size, stand: 't' });
      case 'rollup': return rollup(s);
      case 'xstand': return xstand(s);
      case 'tshirt': return tshirt(s);
      case 'jersey': return jersey(s);
    }
    return '';
  }
  return { render, hero };
})();
