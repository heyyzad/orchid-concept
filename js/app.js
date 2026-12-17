/* Orchid Design & Printing: online store concept. Static demo, nothing is sent anywhere. */
(function () {
  'use strict';
  const D = window.OD, A = window.ODArt;
  const P = Object.fromEntries(D.products.map(p => [p.id, p]));
  const C = Object.fromEntries(D.cats.map(c => [c.id, c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('odp.' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('odp.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  let lang = store.get('lang', 'en') === 'ms' ? 'ms' : 'en';
  let cart = store.get('cart', []).filter(i => i && i.cfg && P[i.cfg.pid]);
  let pcfg = null;            // product being configured
  let pending = null;         // order waiting for payment
  let payFail = false;
  let brand = String(store.get('brand', '') || '').slice(0, 24); // a name the visitor typed, shown on the mockups
  let dealt = false;          // the hero cards are dealt in once per visit
  A.setBrand(brand);
  const co = { name: '', phone: '', email: '', company: '', method: 'pickup', addr: '', postcode: '', city: '', state: 'Terengganu', pay: 'fpx', bank: '', wallet: '', note: '' };

  const tr = (en, ms) => (lang === 'ms' ? ms : en);
  const L = o => (typeof o === 'string' ? o : (o[lang] || o.en));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rm = v => 'RM ' + (Math.round(v * 100) / 100).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = v => v.toLocaleString('en-MY');
  const wa = text => 'https://wa.me/' + D.shop.wa + '?text=' + encodeURIComponent(text);
  const unitOf = (p, q) => { const s = L(p.unit); if (lang !== 'en') return s; const one = s.replace(/s$/, ''); return q === 1 ? one : one + 's'; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
  const I = {
    search: ic('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    cart: ic('<path d="M5 8h14l-1.2 11.5H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
    menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    x: ic('<path d="m6 6 12 12M18 6 6 18"/>'),
    arrow: ic('<path d="M5 12h14m-5-5 5 5-5 5"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    up: ic('<path d="M12 16V5m-4.5 4.5L12 5l4.5 4.5M5 19h14"/>'),
    minus: ic('<path d="M6 12h12"/>'),
    plus: ic('<path d="M6 12h12M12 6v12"/>'),
    lock: ic('<rect x="5.5" y="10.5" width="13" height="9" rx="1"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>')
  };

  /* ---------------- pricing ---------------- */
  const pick = (p, o, cfg) => o.choices.find(c => c.id === cfg.sel[o.id]) || o.choices[0];
  function defCfg(p) {
    const sel = {};
    p.options.forEach(o => { sel[o.id] = o.def || o.choices[0].id; });
    const cfg = { pid: p.id, sel, art: 'upload', file: '' };
    if (p.pricing.type === 'tier') cfg.qty = p.qty0 || p.pricing.table[0][0];
    else cfg.qty = p.qty0 || p.minQty || 1;
    if (p.pricing.type === 'area') { const s = p.sizes[p.size0 || 0]; cfg.h = s[0]; cfg.w = s[1]; cfg.custom = false; }
    if (p.sizeRun) { cfg.sizes = {}; p.sizeRun.forEach(s => { cfg.sizes[s] = (p.run0 && p.run0[s]) || 0; }); cfg.qty = runTotal(cfg); }
    return cfg;
  }
  const runTotal = cfg => Object.values(cfg.sizes).reduce((a, b) => a + (b || 0), 0);
  const stepBy = (rows, v) => { let hit = rows[0]; rows.forEach(r => { if (v >= r[0]) hit = r; }); return hit; };
  function priceOf(cfg) {
    const p = P[cfg.pid], pr = p.pricing;
    let mult = 1, add = 0, rate = 0, base = pr.base || 0;
    p.options.forEach(o => { const c = pick(p, o, cfg); if (c.mult) mult *= c.mult; if (c.add) add += c.add; if (c.rate) rate += c.rate; if (c.base != null) base = c.base; });
    const qty = Math.max(0, Math.floor(cfg.qty || 0));
    let unit = 0, print = 0, sq = 0;
    if (pr.type === 'tier') {
      const row = pr.table.find(r => r[0] === qty) || pr.table[0];
      print = Math.round(row[1] * mult); unit = print / row[0];
    } else if (pr.type === 'area') {
      sq = (cfg.w || 0) * (cfg.h || 0);
      const b = stepBy(pr.breaks, sq * qty)[1];
      unit = Math.round((Math.max(pr.min, sq * (pr.rate + rate) * b) + add) * 100) / 100; print = unit * qty;
    } else {
      const u = pr.ladder ? stepBy(pr.ladder, qty)[1] + add : (base + add) * stepBy(pr.breaks, qty)[1];
      unit = Math.round(u * 100) / 100; print = unit * qty;
    }
    print = Math.round(print * 100) / 100;
    const design = cfg.art === 'design' ? p.designFee : 0;
    return { unit, print, design, total: Math.round((print + design) * 100) / 100, qty, sq };
  }
  function specOf(cfg) {
    const p = P[cfg.pid], out = [];
    if (p.pricing.type === 'area') out.push(cfg.h + ' × ' + cfg.w + ' ' + tr('ft', 'kaki'));
    p.options.forEach(o => out.push(L(pick(p, o, cfg).label)));
    if (p.sizeRun) { const r = p.sizeRun.filter(s => cfg.sizes[s] > 0).map(s => s + ' × ' + cfg.sizes[s]).join(', '); if (r) out.push(r); }
    return out;
  }
  const artLabel = cfg => cfg.art === 'design' ? tr('Design service', 'Servis reka bentuk') : cfg.art === 'later' ? tr('Artwork to be sent later', 'Artwork dihantar kemudian') : (cfg.file ? tr('Artwork: ', 'Artwork: ') + cfg.file : tr('Artwork to be uploaded', 'Artwork akan dimuat naik'));
  const EACH = { banner: ['each', 'sekeping'], bunting: ['each', 'sekeping'], sheet: ['per sheet', 'sehelai'], rollup: ['each', 'seunit'], tstand: ['each', 'seunit'], xstand: ['each', 'seunit'], tshirt: ['each', 'sehelai'], jersey: ['each', 'sehelai'] };
  function fromOf(p) {
    const cfg = defCfg(p);
    if (p.pricing.type === 'tier') { cfg.qty = p.pricing.table[0][0]; return { price: priceOf(cfg).print, per: num(cfg.qty) + ' ' + unitOf(p, cfg.qty) }; }
    if (p.pricing.type === 'area') { cfg.h = p.sizes[0][0]; cfg.w = p.sizes[0][1]; cfg.qty = 1; return { price: priceOf(cfg).unit, per: cfg.h + ' × ' + cfg.w + ' ' + tr('ft', 'kaki') }; }
    cfg.qty = p.minQty || 1; const e = EACH[p.art] || ['each', 'seunit'];
    return { price: priceOf(cfg).unit, per: tr(e[0], e[1]) };
  }
  const subtotal = () => Math.round(cart.reduce((a, i) => a + priceOf(i.cfg).total, 0) * 100) / 100;
  function shipFee() {
    if (co.method === 'pickup') return 0;
    const rank = { small: 0, medium: 1, bulky: 2 }; let cls = 'small';
    cart.forEach(i => { const s = P[i.cfg.pid].ship; if (rank[s] > rank[cls]) cls = s; });
    return D.shipRates[cls][D.east.includes(co.state) ? 1 : 0];
  }
  const saveCart = () => { store.set('cart', cart); badge(); };

  /* ---------------- shell ---------------- */
  function shell() {
    document.documentElement.lang = lang === 'ms' ? 'ms' : 'en';
    const links = `<a href="#/shop" data-nav="shop">${tr('All products', 'Semua produk')}</a>` + D.cats.map(c => `<a href="#/shop/${c.id}" data-nav="shop/${c.id}">${L(c.name)}</a>`).join('');
    $('#shell').innerHTML = `
    <a class="skip" href="#view">${tr('Skip to content', 'Terus ke kandungan')}</a>
    <div class="concept"><div class="wrap"><p><b>${tr('Design concept', 'Konsep reka bentuk')}</b><span>${tr(' for Orchid Design & Printing. Demo only: sample prices, no real orders or payments.', ' untuk Orchid Design & Printing. Demo sahaja: harga contoh, tiada tempahan atau bayaran sebenar.')}</span></p></div></div>
    <header class="hdr">
      <div class="wrap hdr-in">
        <button class="icon-btn burger" data-act="menu" aria-label="${tr('Menu', 'Menu')}" aria-expanded="false" aria-controls="mnav">${I.menu}</button>
        <a class="logo" href="#/" aria-label="Orchid Design & Printing"><img src="img/logo.webp" width="614" height="300" alt="Orchid Design & Printing"></a>
        <nav class="nav" aria-label="${tr('Products', 'Produk')}">${links}</nav>
        <div class="hdr-tools">
          <form class="search" role="search" data-form="search"><label class="vh" for="q">${tr('Search products', 'Cari produk')}</label>${I.search}<input id="q" name="q" type="search" placeholder="${tr('Search products', 'Cari produk')}" autocomplete="off"></form>
          <div class="lang" role="group" aria-label="${tr('Language', 'Bahasa')}">
            <button data-act="lang" data-v="en" aria-pressed="${lang === 'en'}">EN</button><button data-act="lang" data-v="ms" aria-pressed="${lang === 'ms'}">BM</button>
          </div>
          <button class="icon-btn cart-btn" data-act="cart" aria-label="${tr('Open cart', 'Buka troli')}">${I.cart}<span class="count" id="cart-count" hidden></span></button>
        </div>
      </div>
      <div class="cbar" aria-hidden="true">${D.cats.map(c => `<i style="background:${c.c}"></i>`).join('')}</div>
      <div class="mnav" id="mnav" hidden>
        <form class="search" role="search" data-form="search"><label class="vh" for="q2">${tr('Search products', 'Cari produk')}</label>${I.search}<input id="q2" name="q" type="search" placeholder="${tr('Search products', 'Cari produk')}" autocomplete="off"></form>
        <nav aria-label="${tr('Menu', 'Menu')}">${links}<a href="#/home/how">${tr('How to order', 'Cara tempah')}</a><a href="#/track">${tr('Track an order', 'Semak tempahan')}</a><a href="#/home/visit">${tr('Visit the shop', 'Datang ke kedai')}</a></nav>
      </div>
    </header>
    <main id="view" tabindex="-1"></main>
    <footer class="ftr">
      <div class="wrap ftr-in">
        <div class="ftr-brand">
          <img src="img/logo.webp" width="614" height="300" alt="Orchid Design & Printing" loading="lazy">
          <p>${tr('Design and printing in Kemaman since 2010.', 'Reka bentuk dan percetakan di Kemaman sejak 2010.')}</p>
          <address>${D.shop.addr.join('<br>')}</address>
        </div>
        <div><h2>${tr('Products', 'Produk')}</h2><ul>${D.cats.map(c => `<li><a href="#/shop/${c.id}">${L(c.name)}</a></li>`).join('')}<li><a href="#/shop">${tr('All products', 'Semua produk')}</a></li></ul></div>
        <div><h2>${tr('Help', 'Bantuan')}</h2><ul>
          <li><a href="#/home/how">${tr('How to order', 'Cara tempah')}</a></li>
          <li><a href="#/track">${tr('Track an order', 'Semak tempahan')}</a></li>
          <li><a href="#/home/visit">${tr('Visit the shop', 'Datang ke kedai')}</a></li>
          <li><a href="${wa(tr('Hi OD&P, I have a question about an order.', 'Hai OD&P, saya ada soalan tentang tempahan.'))}" target="_blank" rel="noopener">WhatsApp ${D.shop.phone}</a></li>
          <li><a href="${D.shop.fb}" target="_blank" rel="noopener">Facebook</a></li></ul></div>
        <div><h2>${tr('Payment and delivery', 'Bayaran dan penghantaran')}</h2>
          <p>${tr('FPX online banking, debit and credit cards, e-wallets and DuitNow QR.', 'FPX online banking, kad debit dan kredit, e-wallet dan DuitNow QR.')}</p>
          <p>${tr('Free pickup at our shop in Chukai, or courier delivery across Malaysia.', 'Ambil sendiri percuma di kedai kami di Chukai, atau penghantaran kurier ke seluruh Malaysia.')}</p></div>
      </div>
      <div class="wrap"><div class="ftr-bot"><span>© 2026 Orchid Design & Printing</span><span>${tr('Design concept. Product images are illustrations, and prices and lead times are samples.', 'Konsep reka bentuk. Gambar produk ialah ilustrasi, harga dan tempoh siap ialah contoh.')}</span></div></div>
    </footer>
    <div class="scrim" id="scrim" data-act="close" hidden></div>
    <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="${tr('Your cart', 'Troli anda')}" hidden></aside>
    <a class="wa" href="${wa(tr('Hi OD&P, I would like to ask about printing.', 'Hai OD&P, saya nak tanya tentang cetakan.'))}" target="_blank" rel="noopener"><i></i><span>${tr('Chat with us', 'Chat dengan kami')}</span>${I.arrow}</a>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
    badge();
  }
  function badge() {
    const el = $('#cart-count'); if (!el) return;
    el.textContent = cart.length; el.hidden = !cart.length;
  }
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------------- shared pieces ---------------- */
  function card(p) {
    const f = fromOf(p);
    return `<a class="pcard" href="#/p/${p.id}">
      <div class="tile" data-art="${p.id}">${A.render(p, defCfg(p))}</div>
      <div class="pcard-b"><span class="cat" style="--c:${C[p.cat].c}">${L(C[p.cat].name)}</span>
        <h3>${L(p.name)}</h3><p>${L(p.tag)}</p>
        <p class="from">${tr('From', 'Dari')} <b>${rm(f.price)}</b> <span>/ ${f.per}</span></p></div></a>`;
  }
  const quoteCard = () => `<div class="pcard quote"><div class="pcard-b">
      <span class="cat" style="--c:#4f1070">${tr('By quotation', 'Sebut harga')}</span>
      <h3>${tr('Signboards, wall decor, canvas frames and offset printing', 'Papan tanda, wall decor, canvas frame dan cetakan offset')}</h3>
      <p>${tr('Some jobs need a look at the site or the quantity first. Tell us what you need and we will send a quotation.', 'Sesetengah kerja perlu tengok lokasi atau kuantiti dulu. Beritahu apa yang anda perlukan dan kami akan hantar sebut harga.')}</p>
      <a class="btn btn-line" href="${wa(tr('Hi OD&P, I would like a quotation for: ', 'Hai OD&P, saya nak minta sebut harga untuk: '))}" target="_blank" rel="noopener">${tr('Request a quotation', 'Minta sebut harga')}${I.arrow}</a></div></div>`;

  /* ---------------- home ---------------- */
  function viewHome(anchor) {
    const feat = D.products.filter(p => p.home);
    view().innerHTML = `
    <section class="hero">
      <div class="hero-copy"><div class="hero-in">
        <p class="kicker">${tr('Design and printing in Kemaman since 2010', 'Reka bentuk dan percetakan di Kemaman sejak 2010')}</p>
        <h1>${tr('Custom printing <em>for your business</em>', 'Percetakan <em>untuk bisnes anda</em>')}</h1>
        <p class="lede">${tr('Banners, stickers, business cards, display stands and apparel. Choose your options, see the price straight away and order online.', 'Banner, sticker, kad nama, display stand dan baju. Pilih spesifikasi, terus nampak harga dan tempah secara online.')}</p>
        <div class="hero-cta"><a class="btn btn-y" href="#/shop">${tr('Shop now', 'Beli sekarang')}</a><a class="btn btn-line-w" href="#/home/how">${tr('How to order', 'Cara tempah')}</a></div>
      </div></div>
      <div class="hero-art">
        <div class="wall${dealt ? '' : ' deal'}" id="wall" aria-hidden="true">${A.wall().map((t, i) => `<div class="wall-row" style="--r:${i}"><div class="wall-track" style="--t:${[150, 190, 165, 205, 175, 195][i]}s">${t}</div></div>`).join('')}</div>
        <form class="try" data-form="try">
          <label for="brand">${tr('See your name in print', 'Lihat nama anda dicetak')}</label>
          <div class="try-f"><input id="brand" data-in="brand" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${tr('Type your business name', 'Taip nama bisnes anda')}" value="${esc(brand)}"><button type="button" class="try-x" data-act="brandx" aria-label="${tr('Clear the name', 'Kosongkan nama')}"${brand.trim() ? '' : ' hidden'}>${I.x}</button></div>
        </form>
      </div>
    </section>
    <section class="cblocks" aria-label="${tr('Categories', 'Kategori')}"><ul>
      ${D.cats.map(c => { const low = Math.min(...D.products.filter(p => p.cat === c.id).map(x => fromOf(x).price)), p = P[c.art]; return `<li><a href="#/shop/${c.id}" style="--bg:${c.b};--fg:${c.fg}"><span class="cb-t"><b>${L(c.name)}</b><span>${tr('from', 'dari')} ${rm(low)}</span></span><span class="cb-art" data-art="${p.id}">${A.render(p, defCfg(p))}</span><span class="cb-go">${I.arrow}</span></a></li>`; }).join('')}
    </ul></section>
    <section class="sec"><div class="wrap">
      <header class="sec-h"><h2>${tr('See your price before you order', 'Nampak harga sebelum tempah')}</h2><a class="more" href="#/shop">${tr('All products', 'Semua produk')}${I.arrow}</a></header>
      <div class="grid">${feat.map(card).join('')}</div>
    </div></section>
    <section class="sec how" id="how"><div class="wrap">
      <header class="sec-h"><h2>${tr('How to order', 'Cara tempah')}</h2></header>
      <ol class="steps">
        <li><b>1</b><h3>${tr('Choose and customise', 'Pilih dan sesuaikan')}</h3><p>${tr('Pick a product, then the size, material and quantity. The price updates as you choose.', 'Pilih produk, kemudian saiz, bahan dan kuantiti. Harga berubah mengikut pilihan anda.')}</p></li>
        <li><b>2</b><h3>${tr('Send your artwork', 'Hantar artwork')}</h3><p>${tr('Upload a file, send it later on WhatsApp, or ask our designers to make it for you.', 'Muat naik fail, hantar kemudian melalui WhatsApp, atau minta pereka kami sediakan.')}</p></li>
        <li><b>3</b><h3>${tr('Pay online', 'Bayar online')}</h3><p>${tr('FPX online banking, card or e-wallet. You get an order number straight away.', 'FPX online banking, kad atau e-wallet. Nombor tempahan terus diberi.')}</p></li>
        <li><b>4</b><h3>${tr('Pick up or get it delivered', 'Ambil atau dihantar')}</h3><p>${tr('Collect it free at our shop in Chukai, or have it sent by courier anywhere in Malaysia.', 'Ambil percuma di kedai kami di Chukai, atau dihantar dengan kurier ke mana-mana di Malaysia.')}</p></li>
      </ol>
    </div></section>
    <section class="duo">
      <div class="duo-a"><div class="duo-in">
        <h2>${tr('No artwork yet? We design it for you.', 'Belum ada artwork? Kami reka untuk anda.')}</h2>
        <p>${tr('Choose "Design it for me" on any product. Tell us what you need, and a designer sends a draft for you to approve before anything is printed.', 'Pilih "Reka untuk saya" pada mana-mana produk. Beritahu apa yang anda perlukan, dan pereka akan hantar draf untuk anda luluskan sebelum dicetak.')}</p>
        <a class="btn btn-y" href="#/shop">${tr('Start an order', 'Mula tempah')}</a>
      </div></div>
      <div class="duo-b"><div class="duo-in">
        <h2>${tr('Bigger jobs, by quotation', 'Kerja lebih besar, ikut sebut harga')}</h2>
        <p>${tr('Signboards, road signage, wall decor, canvas frames and offset printing are quoted one by one. Send us the details on WhatsApp.', 'Papan tanda, papan tanda jalan, wall decor, canvas frame dan cetakan offset disebut harga satu persatu. Hantar butiran melalui WhatsApp.')}</p>
        <a class="btn btn-line" href="${wa(tr('Hi OD&P, I would like a quotation for: ', 'Hai OD&P, saya nak minta sebut harga untuk: '))}" target="_blank" rel="noopener">${tr('Request a quotation', 'Minta sebut harga')}${I.arrow}</a>
      </div></div>
    </section>
    <section class="sec visit" id="visit"><div class="wrap"><div class="visit-in">
      <div><h2>${tr('Visit us in Chukai', 'Datang ke kedai kami di Chukai')}</h2>
        <address>${D.shop.name}<br>${D.shop.addr.join('<br>')}</address>
        <p class="visit-links"><a class="btn btn-p" href="${D.shop.map}" target="_blank" rel="noopener">${tr('Open in Google Maps', 'Buka di Google Maps')}</a>
        <a class="btn btn-line" href="${wa(tr('Hi OD&P, I would like to ask about printing.', 'Hai OD&P, saya nak tanya tentang cetakan.'))}" target="_blank" rel="noopener">WhatsApp ${D.shop.phone}</a></p></div>
      <div class="map"><iframe title="${tr('Map showing Orchid Design & Printing in Chukai', 'Peta lokasi Orchid Design & Printing di Chukai')}" src="${D.shop.embed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
      </div>
      <dl class="facts">
        <div><dt>${tr('Pickup', 'Ambil sendiri')}</dt><dd>${tr('Free at the shop. We message you when the order is ready.', 'Percuma di kedai. Kami maklumkan bila tempahan siap.')}</dd></div>
        <div><dt>${tr('Delivery', 'Penghantaran')}</dt><dd>${tr('By courier across Malaysia. The fee shows at checkout before you pay.', 'Dengan kurier ke seluruh Malaysia. Caj ditunjukkan semasa checkout sebelum bayar.')}</dd></div>
        <div><dt>${tr('Payment', 'Bayaran')}</dt><dd>${tr('FPX online banking, debit and credit cards, e-wallets and DuitNow QR.', 'FPX online banking, kad debit dan kredit, e-wallet dan DuitNow QR.')}</dd></div>
        <div><dt>${tr('Schools and offices', 'Sekolah dan pejabat')}</dt><dd>${tr('Ordering with a Local Order (LO)? Message us and we will prepare the quotation and invoice.', 'Tempah dengan Pesanan Tempatan (LO)? Hubungi kami dan kami sediakan sebut harga serta invois.')}</dd></div>
      </dl>
    </div></section>`;
    if (!dealt) { dealt = true; setTimeout(() => { const w = $('#wall'); if (w) w.classList.remove('deal'); }, 2600); }
    if (anchor) { const t = document.getElementById(anchor); if (t) requestAnimationFrame(() => t.scrollIntoView({ block: 'start' })); }
  }

  /* ---------------- shop ---------------- */
  function viewShop(cat, q) {
    const term = (q || '').trim().toLowerCase();
    let list = D.products.filter(p => cat === 'all' || p.cat === cat);
    if (term) list = list.filter(p => [p.name.en, p.name.ms, p.tag.en, p.tag.ms, C[p.cat].name.en, C[p.cat].name.ms, p.desc.en, p.desc.ms].join(' ').toLowerCase().includes(term));
    const title = term ? tr('Results for', 'Hasil carian') + ' “' + esc(q) + '”' : cat === 'all' ? tr('All products', 'Semua produk') : L(C[cat].name);
    view().innerHTML = `<div class="wrap page">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">${tr('Home', 'Utama')}</a><span>/</span><span>${tr('Products', 'Produk')}</span></nav>
      <h1>${title}</h1>
      <div class="tabs" role="list">
        <a role="listitem" href="#/shop" class="${cat === 'all' && !term ? 'on' : ''}">${tr('All', 'Semua')}</a>
        ${D.cats.map(c => `<a role="listitem" href="#/shop/${c.id}" class="${cat === c.id ? 'on' : ''}" style="--c:${c.c}">${L(c.name)}</a>`).join('')}
      </div>
      ${list.length ? `<div class="grid">${list.map(card).join('')}${term ? '' : quoteCard()}</div>` : `<div class="empty"><h2>${tr('Nothing matched that search', 'Tiada produk yang sepadan')}</h2><p>${tr('Try another word, or ask us on WhatsApp. We print more than what is listed here.', 'Cuba perkataan lain, atau tanya kami di WhatsApp. Kami cetak lebih daripada yang disenaraikan di sini.')}</p><a class="btn btn-p" href="#/shop">${tr('See all products', 'Lihat semua produk')}</a></div>`}
    </div>`;
  }

  /* ---------------- product ---------------- */
  function optHtml(p, o) {
    return `<fieldset class="opt"><legend>${L(o.label)}</legend><div class="choices${o.choices[0].sw ? ' sw' : ''}" role="radiogroup" aria-label="${esc(L(o.label))}">${o.choices.map(c => {
      const on = pcfg.sel[o.id] === c.id, x = c.add ? '+ ' + rm(c.add) : c.rate ? '+ ' + rm(c.rate) + ' / ' + tr('sq ft', 'kaki²') : '';
      return `<button type="button" class="choice${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-act="opt" data-o="${o.id}" data-c="${c.id}">${c.sw ? `<i class="swatch" style="background:${c.sw}"></i>` : ''}<span class="c-l">${L(c.label)}</span>${c.note ? `<span class="c-n">${L(c.note)}</span>` : ''}${x ? `<span class="c-x">${x}</span>` : ''}</button>`;
    }).join('')}</div></fieldset>`;
  }
  function sizeHtml(p) {
    return `<fieldset class="opt"><legend>${tr('Size, height × width in feet', 'Saiz, tinggi × lebar dalam kaki')}</legend>
      <div class="choices" role="radiogroup" aria-label="${tr('Size', 'Saiz')}">${p.sizes.map(s => { const on = !pcfg.custom && pcfg.h === s[0] && pcfg.w === s[1]; return `<button type="button" class="choice${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-act="size" data-h="${s[0]}" data-w="${s[1]}"><span class="c-l">${s[0]} × ${s[1]}</span></button>`; }).join('')}
        <button type="button" class="choice${pcfg.custom ? ' on' : ''}" role="radio" aria-checked="${!!pcfg.custom}" data-act="size" data-custom="1"><span class="c-l">${tr('Custom size', 'Saiz lain')}</span></button></div>
      <div class="custom" id="custom" ${pcfg.custom ? '' : 'hidden'}>
        <label>${tr('Height (ft)', 'Tinggi (kaki)')}<input type="number" inputmode="decimal" min="1" max="10" step="0.5" value="${pcfg.h}" data-in="dim" data-k="h"></label><span>×</span>
        <label>${tr('Width (ft)', 'Lebar (kaki)')}<input type="number" inputmode="decimal" min="1" max="50" step="0.5" value="${pcfg.w}" data-in="dim" data-k="w"></label></div>
    </fieldset>`;
  }
  function qtyHtml(p) {
    const pr = p.pricing, legend = `<legend>${tr('Quantity', 'Kuantiti')}</legend>`;
    if (pr.type === 'tier') {
      const u0 = (() => { const c = Object.assign({}, pcfg, { qty: pr.table[0][0] }); return priceOf(c).unit; })();
      return `<fieldset class="opt">${legend}<div class="qtable" role="radiogroup" aria-label="${tr('Quantity', 'Kuantiti')}">
        <div class="qhead"><span>${tr('Quantity', 'Kuantiti')}</span><span>${tr('Each', 'Seunit')}</span><span>${tr('Total', 'Jumlah')}</span></div>
        ${pr.table.map(r => { const pz = priceOf(Object.assign({}, pcfg, { qty: r[0], art: 'upload' })), on = pcfg.qty === r[0], save = Math.round((1 - pz.unit / u0) * 100);
          return `<button type="button" class="qrow${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-act="tier" data-q="${r[0]}"><span><b>${num(r[0])}</b> ${unitOf(p, r[0])}${save > 0 ? `<em>${tr('save', 'jimat')} ${save}%</em>` : ''}</span><span>${rm(pz.unit)}</span><span><b>${rm(pz.print)}</b></span></button>`; }).join('')}</div></fieldset>`;
    }
    const rows = pr.ladder || pr.breaks, cur = stepBy(rows, pcfg.qty);
    const hint = rows.length > 1 ? `<ul class="breaks">${rows.map((r, i) => { const nx = rows[i + 1], range = nx ? (r[0] === 0 ? tr('Up to', 'Hingga') + ' ' + num(nx[0] - 1) : r[0] === nx[0] - 1 ? num(r[0]) : num(r[0]) + ' ' + tr('to', 'hingga') + ' ' + num(nx[0] - 1)) : num(r[0]) + '+';
      const val = pr.ladder ? rm(r[1]) : (r[1] === 1 ? tr('standard price', 'harga biasa') : tr('save', 'jimat') + ' ' + Math.round((1 - r[1]) * 100) + '%');
      return `<li class="${r === cur ? 'on' : ''}"><span>${range}${pr.type === 'area' ? ' ' + tr('sq ft in total', 'kaki² keseluruhan') : ''}</span><span>${val}</span></li>`; }).join('')}</ul>` : '';
    if (pr.type === 'area') { // breaks are on total area, so show the stepper and the area ladder
      return `<fieldset class="opt">${legend}${stepper()}${hint}</fieldset>`;
    }
    if (p.sizeRun) {
      return `<fieldset class="opt">${legend}<p class="opt-hint">${tr('Enter how many you need in each size.', 'Masukkan bilangan bagi setiap saiz.')}${p.minQty ? ' ' + tr('Minimum order', 'Tempahan minimum') + ' ' + p.minQty + '.' : ''}</p>
        <div class="run">${p.sizeRun.map(s => `<label><span>${s}</span><input type="number" inputmode="numeric" min="0" max="999" value="${pcfg.sizes[s] || 0}" data-in="run" data-s="${s}" aria-label="${s}"></label>`).join('')}</div>
        <p class="run-total">${tr('Total', 'Jumlah')}: <b id="run-total">${pcfg.qty}</b> ${unitOf(p, 2)}</p>${hint}</fieldset>`;
    }
    return `<fieldset class="opt">${legend}${stepper()}${hint}</fieldset>`;
  }
  const stepper = () => `<div class="stepper"><button type="button" data-act="qty" data-d="-1" aria-label="${tr('Less', 'Kurang')}">${I.minus}</button><input type="number" inputmode="numeric" min="1" max="999" value="${pcfg.qty}" data-in="qty" aria-label="${tr('Quantity', 'Kuantiti')}"><button type="button" data-act="qty" data-d="1" aria-label="${tr('More', 'Tambah')}">${I.plus}</button></div>`;
  function artHtml(p) {
    const row = (v, t, s, x) => `<button type="button" class="arow${pcfg.art === v ? ' on' : ''}" role="radio" aria-checked="${pcfg.art === v}" data-act="artw" data-v="${v}"><span class="radio"></span><span><b>${t}</b><span>${s}</span></span>${x ? `<span class="c-x">${x}</span>` : ''}</button>`;
    return `<fieldset class="opt"><legend>${tr('Artwork', 'Artwork')}</legend><div class="arows" role="radiogroup" aria-label="${tr('Artwork', 'Artwork')}">
      ${row('upload', tr('Upload my artwork', 'Muat naik artwork saya'), tr('PDF, AI, PSD, JPG or PNG. We check the file before printing.', 'PDF, AI, PSD, JPG atau PNG. Kami semak fail sebelum cetak.'), tr('Free', 'Percuma'))}
      <div class="upl" id="upl" ${pcfg.art === 'upload' ? '' : 'hidden'}><label class="btn btn-line btn-s">${I.up}<span>${tr('Choose a file', 'Pilih fail')}</span><input type="file" class="vh" data-in="file" accept=".pdf,.ai,.psd,.jpg,.jpeg,.png,.tif,.tiff,.eps"></label><span id="fname">${pcfg.file ? esc(pcfg.file) : tr('No file chosen yet. You can also add it after checkout.', 'Belum ada fail. Boleh juga dihantar selepas checkout.')}</span></div>
      ${row('later', tr('Send it later', 'Hantar kemudian'), tr('After checkout, on WhatsApp or by email with your order number.', 'Selepas checkout, melalui WhatsApp atau emel bersama nombor tempahan.'), tr('Free', 'Percuma'))}
      ${row('design', tr('Design it for me', 'Reka untuk saya'), tr('Tell us what you need. A designer sends a draft for you to approve.', 'Beritahu keperluan anda. Pereka hantar draf untuk anda luluskan.'), '+ ' + rm(p.designFee))}
    </div></fieldset>`;
  }
  function buyHtml(p) {
    const z = priceOf(pcfg), tier = p.pricing.type === 'tier';
    const per = tier ? rm(z.unit) + ' ' + tr('each', 'seunit') : (p.pricing.type === 'area' ? z.sq + ' ' + tr('sq ft', 'kaki²') + ' · ' + rm(z.unit) + ' ' + tr('each', 'sekeping') : rm(z.unit) + ' ' + tr('each', 'seunit'));
    const low = p.minQty && z.qty < p.minQty, none = z.qty < 1;
    return `<div class="buy-row"><div><span class="buy-t">${rm(z.total)}</span><span class="buy-s">${num(z.qty)} ${unitOf(p, z.qty)} · ${per}${z.design ? ' · ' + tr('design', 'reka bentuk') + ' ' + rm(z.design) : ''}</span></div>
      <button type="button" class="btn btn-p" data-act="add" ${low || none ? 'disabled' : ''}>${tr('Add to cart', 'Masuk troli')}</button></div>
      <p class="buy-n">${low ? `<b class="warn">${tr('Minimum order is', 'Tempahan minimum ialah')} ${p.minQty} ${unitOf(p, p.minQty)}.</b>` : none ? `<b class="warn">${tr('Enter a quantity to continue.', 'Masukkan kuantiti untuk teruskan.')}</b>` : tr('Ready in', 'Siap dalam') + ' ' + L(p.lead) + ' ' + tr('after your artwork is confirmed.', 'selepas artwork disahkan.')}</p>`;
  }
  function refreshProduct(parts) {
    const p = P[pcfg.pid];
    if (!parts || parts.q) { const k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.q : null; $('#qty').innerHTML = qtyHtml(p); if (k) { const b = $(`#qty [data-q="${k}"]`); if (b) b.focus(); } }
    $('#buy').innerHTML = buyHtml(p);
    $('#stage').innerHTML = A.render(p, pcfg, { stage: true });
    $('#stage-cap').textContent = specOf(pcfg).join(' · ');
  }
  function viewProduct(id) {
    const p = P[id]; if (!p) return viewMissing();
    if (!pcfg || pcfg.pid !== id) pcfg = defCfg(p);
    const c = C[p.cat], rel = D.products.filter(x => x.cat === p.cat && x.id !== p.id).concat(D.products.filter(x => x.cat !== p.cat && x.home)).slice(0, 3);
    view().innerHTML = `<div class="wrap page pd">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">${tr('Home', 'Utama')}</a><span>/</span><a href="#/shop/${c.id}">${L(c.name)}</a><span>/</span><span>${L(p.name)}</span></nav>
      <div class="pd-grid">
        <div class="pd-left">
          <div class="stage"><div id="stage"></div></div>
          <p class="stage-cap"><span>${tr('Preview', 'Pratonton')}</span><span id="stage-cap"></span></p>
          <label class="pv-name"><span>${tr('Preview only: try your business name', 'Pratonton sahaja: cuba nama bisnes anda')}</span><input data-in="brand" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${tr('Type a name', 'Taip nama')}" value="${esc(brand)}"></label>
        </div>
        <div class="pd-right">
          <span class="cat" style="--c:${c.c}">${L(c.name)}</span>
          <h1>${L(p.name)}</h1>
          <p class="pd-tag">${L(p.tag)}</p>
          <div class="pd-info">
            <p>${L(p.desc)}</p>
            <ul>${p.points.map(x => `<li>${I.check}<span>${L(x)}</span></li>`).join('')}</ul>
          </div>
          <div class="cfg">
            ${p.pricing.type === 'area' ? sizeHtml(p) : ''}
            ${p.options.map(o => optHtml(p, o)).join('')}
            <div id="qty"></div>
            ${artHtml(p)}
          </div>
          <div class="buy" id="buy" aria-live="polite"></div>
          <div class="pd-more">
            <details><summary>${tr('Artwork guide', 'Panduan artwork')}</summary><div><p>${tr('Send a print-ready PDF where you can. AI, PSD and high-resolution JPG or PNG also work.', 'Hantar PDF sedia cetak jika boleh. AI, PSD dan JPG atau PNG beresolusi tinggi juga diterima.')}</p><p>${tr('Use CMYK colour, keep text at least 3 mm from the edge and add 3 mm bleed on every side. If something is not right, we message you before printing.', 'Guna warna CMYK, jarakkan teks sekurang-kurangnya 3 mm dari tepi dan tambah bleed 3 mm di setiap sisi. Jika ada yang tak kena, kami hubungi anda sebelum cetak.')}</p></div></details>
            <details><summary>${tr('Pickup and delivery', 'Ambil sendiri dan penghantaran')}</summary><div><p>${tr('Pickup at our shop in Chukai is free. Courier delivery is available across Malaysia and the fee shows at checkout.', 'Ambil sendiri di kedai kami di Chukai adalah percuma. Penghantaran kurier ke seluruh Malaysia, caj ditunjukkan semasa checkout.')}</p></div></details>
          </div>
        </div>
      </div>
      <section class="rel"><header class="sec-h"><h2>${tr('You may also need', 'Mungkin anda perlukan')}</h2></header><div class="grid">${rel.map(card).join('')}</div></section>
    </div>`;
    refreshProduct();
  }

  /* ---------------- cart drawer ---------------- */
  function lineHtml(i, editable) {
    const p = P[i.cfg.pid], z = priceOf(i.cfg), canStep = editable && p.pricing.type !== 'tier' && !p.sizeRun;
    return `<li class="line"><a class="line-art" href="#/p/${p.id}" data-act="close" tabindex="-1" aria-hidden="true">${A.render(p, i.cfg)}</a>
      <div class="line-b"><div class="line-t"><a href="#/p/${p.id}" data-act="close">${L(p.name)}</a><b>${rm(z.total)}</b></div>
        <p>${esc(specOf(i.cfg).join(' · '))}</p><p>${esc(artLabel(i.cfg))}${z.design ? ' (' + rm(z.design) + ')' : ''}</p>
        <div class="line-f">${canStep ? `<div class="stepper sm"><button type="button" data-act="lqty" data-id="${i.id}" data-d="-1" aria-label="${tr('Less', 'Kurang')}">${I.minus}</button><span>${z.qty}</span><button type="button" data-act="lqty" data-id="${i.id}" data-d="1" aria-label="${tr('More', 'Tambah')}">${I.plus}</button></div>` : `<span class="line-q">${num(z.qty)} ${unitOf(p, z.qty)}</span>`}
          ${editable ? `<button type="button" class="link" data-act="rm" data-id="${i.id}">${tr('Remove', 'Buang')}</button>` : ''}</div></div></li>`;
  }
  function renderDrawer() {
    const d = $('#drawer');
    d.innerHTML = `<div class="dr-h"><h2>${tr('Your cart', 'Troli anda')}${cart.length ? ' (' + cart.length + ')' : ''}</h2><button class="icon-btn" data-act="close" aria-label="${tr('Close', 'Tutup')}">${I.x}</button></div>
      ${cart.length ? `<ul class="dr-b">${cart.map(i => lineHtml(i, true)).join('')}</ul>
      <div class="dr-f"><div class="row"><span>${tr('Subtotal', 'Jumlah kecil')}</span><b>${rm(subtotal())}</b></div><p>${tr('Pickup is free. Delivery is added at checkout.', 'Ambil sendiri percuma. Caj penghantaran ditambah semasa checkout.')}</p>
        <a class="btn btn-p btn-block" href="#/checkout" data-act="close">${tr('Checkout', 'Checkout')}</a><button type="button" class="link center" data-act="close">${tr('Continue shopping', 'Sambung membeli')}</button></div>`
        : `<div class="dr-empty"><p>${tr('Your cart is empty.', 'Troli anda kosong.')}</p><a class="btn btn-p" href="#/shop" data-act="close">${tr('See products', 'Lihat produk')}</a></div>`}`;
  }
  let lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement; renderDrawer();
    const d = $('#drawer'), s = $('#scrim'); d.hidden = false; s.hidden = false;
    requestAnimationFrame(() => { d.classList.add('open'); s.classList.add('open'); const b = $('.dr-h button', d); if (b) b.focus(); });
    document.body.classList.add('lock');
  }
  function closeAll() {
    const d = $('#drawer'), s = $('#scrim'), m = $('#mnav');
    if (d && !d.hidden) { d.classList.remove('open'); s.classList.remove('open'); setTimeout(() => { d.hidden = true; s.hidden = true; }, 220); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
    if (m && !m.hidden) { m.hidden = true; const b = $('.burger'); if (b) b.setAttribute('aria-expanded', 'false'); }
    document.body.classList.remove('lock');
  }

  /* ---------------- checkout ---------------- */
  const field = (k, label, attrs, opt) => `<div class="field" data-f="${k}"><label for="f-${k}">${label}${opt ? ` <span>${tr('optional', 'pilihan')}</span>` : ''}</label><input id="f-${k}" data-in="co" data-k="${k}" value="${esc(co[k])}" ${attrs || ''}><p class="err-m" hidden></p></div>`;
  function sumHtml() {
    const sub = subtotal(), ship = shipFee();
    return `<h2>${tr('Order summary', 'Ringkasan tempahan')}</h2>
      <ul class="sum-items">${cart.map(i => lineHtml(i, false)).join('')}</ul>
      <div class="row"><span>${tr('Subtotal', 'Jumlah kecil')}</span><span>${rm(sub)}</span></div>
      <div class="row"><span>${co.method === 'pickup' ? tr('Pickup at Chukai', 'Ambil di Chukai') : tr('Courier delivery', 'Penghantaran kurier') + ' (' + esc(co.state) + ')'}</span><span>${ship ? rm(ship) : tr('Free', 'Percuma')}</span></div>
      <div class="row total"><span>${tr('Total', 'Jumlah')}</span><b>${rm(sub + ship)}</b></div>
      <button type="button" class="btn btn-p btn-block" data-act="place">${I.lock}<span>${tr('Pay', 'Bayar')} ${rm(sub + ship)}</span></button>
      <p class="sum-n">${tr('You will be taken to a secure payment page. Card and bank details are never entered on this site.', 'Anda akan dibawa ke halaman bayaran selamat. Butiran kad dan bank tidak dimasukkan di laman ini.')}</p>`;
  }
  function payHtml() {
    const opt = (v, t, s) => `<button type="button" class="arow${co.pay === v ? ' on' : ''}" role="radio" aria-checked="${co.pay === v}" data-act="pay" data-v="${v}"><span class="radio"></span><span><b>${t}</b><span>${s}</span></span></button>`;
    const chips = (list, key) => `<div class="chips" role="radiogroup" aria-label="${key === 'bank' ? tr('Bank', 'Bank') : tr('E-wallet', 'E-wallet')}">${list.map(b => `<button type="button" class="chip${co[key] === b ? ' on' : ''}" role="radio" aria-checked="${co[key] === b}" data-act="${key}" data-v="${esc(b)}">${esc(b)}</button>`).join('')}</div>`;
    return `<div class="arows" role="radiogroup" aria-label="${tr('Payment method', 'Kaedah bayaran')}">
      ${opt('fpx', tr('FPX online banking', 'FPX online banking'), tr('Pay from your bank account.', 'Bayar terus dari akaun bank anda.'))}
      ${co.pay === 'fpx' ? `<div class="sub" data-f="bank"><p class="sub-l">${tr('Choose your bank', 'Pilih bank anda')}</p>${chips(D.banks, 'bank')}<p class="err-m" hidden></p></div>` : ''}
      ${opt('card', tr('Debit or credit card', 'Kad debit atau kredit'), tr('Visa and Mastercard.', 'Visa dan Mastercard.'))}
      ${opt('wallet', tr('E-wallet or DuitNow QR', 'E-wallet atau DuitNow QR'), tr('Scan or approve in your app.', 'Imbas atau sahkan dalam aplikasi anda.'))}
      ${co.pay === 'wallet' ? `<div class="sub" data-f="wallet"><p class="sub-l">${tr('Choose one', 'Pilih satu')}</p>${chips(D.wallets, 'wallet')}<p class="err-m" hidden></p></div>` : ''}
    </div>`;
  }
  function recvHtml() {
    const opt = (v, t, s, x) => `<button type="button" class="arow${co.method === v ? ' on' : ''}" role="radio" aria-checked="${co.method === v}" data-act="method" data-v="${v}"><span class="radio"></span><span><b>${t}</b><span>${s}</span></span><span class="c-x">${x}</span></button>`;
    const fee = (() => { const m = co.method; co.method = 'delivery'; const f = shipFee(); co.method = m; return f; })();
    return `<div class="arows" role="radiogroup" aria-label="${tr('How to receive the order', 'Cara terima tempahan')}">
      ${opt('pickup', tr('Pick up at the shop', 'Ambil sendiri di kedai'), D.shop.addr.slice(1).join(', '), tr('Free', 'Percuma'))}
      ${opt('delivery', tr('Courier delivery', 'Penghantaran kurier'), tr('Sent after printing. Usually 2 to 4 days in transit.', 'Dihantar selepas siap dicetak. Biasanya 2 hingga 4 hari perjalanan.'), rm(fee))}
    </div>
    ${co.method === 'delivery' ? `<div class="fields">
      ${field('addr', tr('Address', 'Alamat'), 'autocomplete="street-address"')}
      <div class="f3">${field('postcode', tr('Postcode', 'Poskod'), 'inputmode="numeric" maxlength="5" autocomplete="postal-code"')}${field('city', tr('Town or city', 'Bandar'), 'autocomplete="address-level2"')}
        <div class="field" data-f="state"><label for="f-state">${tr('State', 'Negeri')}</label><select id="f-state" data-in="co" data-k="state">${D.states.map(s => `<option${s === co.state ? ' selected' : ''}>${s}</option>`).join('')}</select></div></div></div>` : ''}`;
  }
  function viewCheckout() {
    if (!cart.length) { view().innerHTML = `<div class="wrap page"><div class="empty"><h1>${tr('Your cart is empty', 'Troli anda kosong')}</h1><p>${tr('Add a product first, then come back to check out.', 'Tambah produk dahulu, kemudian kembali untuk checkout.')}</p><a class="btn btn-p" href="#/shop">${tr('See products', 'Lihat produk')}</a></div></div>`; return; }
    view().innerHTML = `<div class="wrap page co">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/shop">${tr('Continue shopping', 'Sambung membeli')}</a></nav>
      <h1>${tr('Checkout', 'Checkout')}</h1>
      ${payFail ? `<p class="notice" role="alert">${tr('The payment was not completed. Nothing was charged and your cart is still here.', 'Bayaran tidak diselesaikan. Tiada caj dikenakan dan troli anda masih ada.')}</p>` : ''}
      <div class="co-grid">
        <form id="cof" novalidate data-form="co">
          <section class="co-sec"><h2><b>1</b>${tr('Your details', 'Butiran anda')}</h2><div class="fields">
            <div class="f2">${field('name', tr('Full name', 'Nama penuh'), 'autocomplete="name"')}${field('phone', tr('Mobile number', 'Nombor telefon'), 'type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789"')}</div>
            <div class="f2">${field('email', tr('Email', 'Emel'), 'type="email" autocomplete="email"', true)}${field('company', tr('Company or organisation', 'Syarikat atau organisasi'), 'autocomplete="organization"', true)}</div>
            <p class="hint">${tr('We use your mobile number to send order updates on WhatsApp.', 'Nombor telefon digunakan untuk hantar kemas kini tempahan melalui WhatsApp.')}</p></div></section>
          <section class="co-sec"><h2><b>2</b>${tr('Receive your order', 'Terima tempahan')}</h2><div id="recv">${recvHtml()}</div></section>
          <section class="co-sec"><h2><b>3</b>${tr('Payment', 'Bayaran')}</h2><div id="pay">${payHtml()}</div></section>
          <section class="co-sec"><h2><b>4</b>${tr('Notes for the shop', 'Nota untuk kedai')}</h2><div class="field"><label for="f-note" class="vh">${tr('Notes', 'Nota')}</label><textarea id="f-note" rows="3" data-in="co" data-k="note" placeholder="${tr('Anything we should know: a date you need it by, colours to match, who will collect.', 'Apa yang kami perlu tahu: tarikh diperlukan, warna yang perlu sama, siapa yang akan ambil.')}">${esc(co.note)}</textarea></div></section>
        </form>
        <aside class="sum" id="sum" aria-live="polite">${sumHtml()}</aside>
      </div>
    </div>`;
  }
  function setErr(k, msg) {
    const f = $(`[data-f="${k}"]`); if (!f) return;
    const m = $('.err-m', f); f.classList.toggle('err', !!msg);
    if (m) { m.textContent = msg || ''; m.hidden = !msg; }
    const inp = $('input,select', f); if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate() {
    const e = {}, phone = co.phone.replace(/[\s\-()]/g, '');
    if (co.name.trim().length < 3) e.name = tr('Enter your full name.', 'Masukkan nama penuh.');
    if (!/^(\+?60|0)1\d{8,9}$/.test(phone)) e.phone = tr('Enter a Malaysian mobile number, for example 012-345 6789.', 'Masukkan nombor telefon bimbit Malaysia, contohnya 012-345 6789.');
    if (co.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(co.email.trim())) e.email = tr('Check the email address.', 'Semak alamat emel.');
    if (co.method === 'delivery') {
      if (co.addr.trim().length < 6) e.addr = tr('Enter the delivery address.', 'Masukkan alamat penghantaran.');
      if (!/^\d{5}$/.test(co.postcode.trim())) e.postcode = tr('Postcode has 5 digits.', 'Poskod ada 5 digit.');
      if (co.city.trim().length < 2) e.city = tr('Enter the town or city.', 'Masukkan bandar.');
    }
    if (co.pay === 'fpx' && !co.bank) e.bank = tr('Choose your bank.', 'Pilih bank anda.');
    if (co.pay === 'wallet' && !co.wallet) e.wallet = tr('Choose an e-wallet.', 'Pilih e-wallet.');
    ['name', 'phone', 'email', 'addr', 'postcode', 'city', 'bank', 'wallet'].forEach(k => setErr(k, e[k]));
    const first = Object.keys(e)[0];
    if (first) { const f = $(`[data-f="${first}"]`); if (f) { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); const inp = $('input,button', f); if (inp) inp.focus({ preventScroll: true }); } }
    return !first;
  }
  function orderNo() { const d = new Date(), z = v => String(v).padStart(2, '0'); return 'OD' + String(d.getFullYear()).slice(2) + z(d.getMonth() + 1) + z(d.getDate()) + '-' + Math.floor(1000 + Math.random() * 9000); }
  const payLabel = o => o.pay === 'fpx' ? 'FPX · ' + o.bank : o.pay === 'wallet' ? o.wallet : tr('Debit or credit card', 'Kad debit atau kredit');

  /* demo payment page: stands in for the gateway's own page */
  function viewPay() {
    if (!pending) { location.hash = '#/checkout'; return; }
    view().innerHTML = `<div class="gate"><div class="gate-card">
      <p class="gate-demo">${tr('Demo payment page. No money moves and no details are collected.', 'Halaman bayaran demo. Tiada wang dipindahkan dan tiada butiran dikumpul.')}</p>
      <p class="gate-m">${tr('Paying', 'Bayaran kepada')} <b>Orchid Design & Printing</b></p>
      <p class="gate-a">${rm(pending.total)}</p>
      <dl><div><dt>${tr('Order', 'Tempahan')}</dt><dd>${pending.no}</dd></div><div><dt>${tr('Method', 'Kaedah')}</dt><dd>${esc(payLabel(pending))}</dd></div></dl>
      <button type="button" class="btn btn-p btn-block" data-act="paid">${tr('Approve payment', 'Sahkan bayaran')}</button>
      <button type="button" class="link center" data-act="unpaid">${tr('Cancel and go back', 'Batal dan kembali')}</button>
      <p class="gate-n">${tr('In the live store this step is the payment gateway: the bank login, the card form or the QR code.', 'Dalam kedai sebenar, langkah ini ialah gerbang bayaran: log masuk bank, borang kad atau kod QR.')}</p>
    </div></div>`;
  }

  /* ---------------- order, track ---------------- */
  function viewOrder(no) {
    const o = store.get('orders', []).find(x => x.no === no);
    if (!o) return viewMissing(tr('We could not find that order on this device.', 'Tempahan itu tidak dijumpai pada peranti ini.'));
    const later = o.items.some(i => i.cfg.art !== 'design' && !i.cfg.file), design = o.items.some(i => i.cfg.art === 'design');
    const items = o.items.filter(i => P[i.cfg.pid]);
    const steps = [
      [tr('Payment received', 'Bayaran diterima'), tr('Your order is confirmed.', 'Tempahan anda disahkan.')],
      design ? [tr('Design', 'Reka bentuk'), tr('A designer contacts you and sends a draft for approval.', 'Pereka akan hubungi anda dan hantar draf untuk kelulusan.')] : [tr('Artwork check', 'Semakan artwork'), tr('We check your file and message you if anything needs fixing.', 'Kami semak fail dan hubungi anda jika ada yang perlu dibetulkan.')],
      [tr('Printing', 'Cetakan'), tr('Your order goes to print.', 'Tempahan anda dicetak.')],
      o.method === 'pickup' ? [tr('Ready for pickup', 'Sedia untuk diambil'), tr('We message you when it is ready at the shop.', 'Kami maklumkan bila sedia di kedai.')] : [tr('Sent by courier', 'Dihantar dengan kurier'), tr('We send the tracking number on WhatsApp.', 'Nombor penjejakan dihantar melalui WhatsApp.')]
    ];
    view().innerHTML = `<div class="wrap page ord">
      <div class="ord-h"><span class="tick">${I.check}</span><div><p class="kicker2">${tr('Order confirmed', 'Tempahan disahkan')}</p><h1>${tr('Thank you', 'Terima kasih')}, ${esc(o.name.split(' ')[0])}.</h1>
        <p>${tr('Your order number is', 'Nombor tempahan anda ialah')} <b class="ono">${o.no}</b>. ${tr('Keep it to check progress under Track an order.', 'Simpan untuk semak status di Semak tempahan.')}</p></div></div>
      ${later ? `<div class="notice act"><div><b>${tr('Next: send your artwork', 'Seterusnya: hantar artwork')}</b><p>${tr('Send your file on WhatsApp with the order number so printing can start.', 'Hantar fail melalui WhatsApp bersama nombor tempahan supaya cetakan boleh bermula.')}</p></div><a class="btn btn-p" href="${wa(tr('Hi OD&P, here is the artwork for order ', 'Hai OD&P, ini artwork untuk tempahan ') + o.no)}" target="_blank" rel="noopener">${tr('Send on WhatsApp', 'Hantar di WhatsApp')}</a></div>` : ''}
      <div class="ord-grid">
        <section><h2>${tr('What happens next', 'Apa seterusnya')}</h2>
          <ol class="track">${steps.map((s, i) => `<li class="${i === 0 ? 'done' : i === 1 ? 'now' : ''}"><span class="dot">${i === 0 ? I.check : ''}</span><div><b>${s[0]}</b><p>${s[1]}</p></div></li>`).join('')}</ol>
          <div class="ord-meta"><div><h3>${o.method === 'pickup' ? tr('Pickup', 'Ambil sendiri') : tr('Delivery', 'Penghantaran')}</h3><p>${o.method === 'pickup' ? D.shop.name + '<br>' + D.shop.addr.join('<br>') : esc(o.name) + '<br>' + esc(o.addr) + '<br>' + esc(o.postcode) + ' ' + esc(o.city) + ', ' + esc(o.state)}</p></div>
            <div><h3>${tr('Contact', 'Hubungi')}</h3><p>${esc(o.phone)}${o.email ? '<br>' + esc(o.email) : ''}${o.company ? '<br>' + esc(o.company) : ''}</p></div>
            <div><h3>${tr('Payment', 'Bayaran')}</h3><p>${esc(payLabel(o))}<br>${tr('Paid', 'Dibayar')} ${rm(o.total)}</p></div></div>
        </section>
        <aside class="sum"><h2>${tr('Order', 'Tempahan')} ${o.no}</h2>
          <ul class="sum-items">${items.map(i => lineHtml(i, false)).join('')}</ul>
          <div class="row"><span>${tr('Subtotal', 'Jumlah kecil')}</span><span>${rm(o.sub)}</span></div>
          <div class="row"><span>${o.method === 'pickup' ? tr('Pickup at Chukai', 'Ambil di Chukai') : tr('Courier delivery', 'Penghantaran kurier')}</span><span>${o.ship ? rm(o.ship) : tr('Free', 'Percuma')}</span></div>
          <div class="row total"><span>${tr('Total paid', 'Jumlah dibayar')}</span><b>${rm(o.total)}</b></div>
          <div class="ord-act"><button type="button" class="btn btn-line" data-act="print">${tr('Print receipt', 'Cetak resit')}</button><a class="btn btn-line" href="#/shop">${tr('Continue shopping', 'Sambung membeli')}</a></div>
        </aside>
      </div></div>`;
  }
  function viewTrack() {
    const orders = store.get('orders', []);
    view().innerHTML = `<div class="wrap page narrow">
      <h1>${tr('Track an order', 'Semak tempahan')}</h1>
      <p class="lede2">${tr('Enter the order number from your receipt.', 'Masukkan nombor tempahan daripada resit anda.')}</p>
      <form class="track-f" data-form="track" novalidate><div class="field" data-f="ono"><label for="f-ono">${tr('Order number', 'Nombor tempahan')}</label><input id="f-ono" name="ono" placeholder="OD261217-1234" autocomplete="off"><p class="err-m" hidden></p></div><button class="btn btn-p">${tr('Check status', 'Semak status')}</button></form>
      ${orders.length ? `<h2>${tr('Recent orders on this device', 'Tempahan terkini pada peranti ini')}</h2><ul class="olist">${orders.slice().reverse().map(o => `<li><a href="#/order/${o.no}"><b>${o.no}</b><span>${new Date(o.at).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}</span><span>${rm(o.total)}</span>${I.arrow}</a></li>`).join('')}</ul>` : ''}
    </div>`;
  }
  function viewMissing(msg) {
    view().innerHTML = `<div class="wrap page"><div class="empty"><h1>${tr('Page not found', 'Halaman tidak dijumpai')}</h1><p>${msg || tr('That page is not part of this store.', 'Halaman itu tiada dalam kedai ini.')}</p><a class="btn btn-p" href="#/shop">${tr('See products', 'Lihat produk')}</a></div></div>`;
  }

  /* ---------------- router ---------------- */
  const view = () => $('#view');
  let lastRoute = '';
  function route(keepScroll) {
    let parts;
    try { parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch (e) { parts = ['']; }
    const [a, b, c] = parts;
    closeAll();
    if (a !== 'checkout') payFail = false;
    if (a === '' || a === 'home') viewHome(b);
    else if (a === 'shop') viewShop(b && C[b] ? b : 'all', c || '');
    else if (a === 'p') viewProduct(b);
    else if (a === 'checkout') viewCheckout();
    else if (a === 'pay') viewPay();
    else if (a === 'order') viewOrder(b);
    else if (a === 'track') viewTrack();
    else viewMissing();
    const key = a === 'shop' ? 'shop' + (b && C[b] ? '/' + b : '') : '';
    $$('[data-nav]').forEach(n => { if (n.dataset.nav === key) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    document.body.dataset.route = a || 'home';
    requestAnimationFrame(watchTry);
    const now = parts.join('/');
    if (!keepScroll && !(b && (a === '' || a === 'home'))) window.scrollTo(0, 0);
    lastRoute = now;
  }

  /* ---------------- events ---------------- */
  const act = {
    lang(el) { lang = el.dataset.v; store.set('lang', lang); shell(); route(true); },
    cart() { openDrawer(); },
    close() { closeAll(); },
    menu(el) { const m = $('#mnav'), open = m.hidden; closeAll(); m.hidden = !open; el.setAttribute('aria-expanded', String(open)); },
    opt(el) {
      pcfg.sel[el.dataset.o] = el.dataset.c;
      $$('.choice', el.parentNode).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      refreshProduct();
    },
    size(el) {
      pcfg.custom = !!el.dataset.custom;
      if (!pcfg.custom) { pcfg.h = +el.dataset.h; pcfg.w = +el.dataset.w; $$('#custom input').forEach(i => { i.value = pcfg[i.dataset.k]; }); }
      $('#custom').hidden = !pcfg.custom;
      $$('.choice', el.parentNode).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      refreshProduct();
    },
    tier(el) { pcfg.qty = +el.dataset.q; refreshProduct(); },
    qty(el) { pcfg.qty = Math.min(999, Math.max(1, (pcfg.qty || 1) + (+el.dataset.d))); const i = $('#qty [data-in="qty"]'); refreshProduct(); const j = $('#qty [data-in="qty"]'); if (j && i) j.value = pcfg.qty; },
    artw(el) {
      pcfg.art = el.dataset.v;
      $$('.arow', el.parentNode).forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      $('#upl').hidden = pcfg.art !== 'upload'; refreshProduct({});
    },
    add() {
      const p = P[pcfg.pid];
      cart.push({ id: uid(), cfg: JSON.parse(JSON.stringify(pcfg)) }); saveCart();
      pcfg.file = ''; openDrawer();
    },
    rm(el) { cart = cart.filter(i => i.id !== el.dataset.id); saveCart(); renderDrawer(); const b = $('.dr-h button'); if (b) b.focus(); if (document.body.dataset.route === 'checkout') viewCheckout(); },
    lqty(el) { const it = cart.find(i => i.id === el.dataset.id); if (!it) return; it.cfg.qty = Math.min(999, Math.max(1, it.cfg.qty + (+el.dataset.d))); saveCart(); renderDrawer(); const b = $(`[data-act="lqty"][data-id="${it.id}"][data-d="${el.dataset.d}"]`); if (b) b.focus(); if (document.body.dataset.route === 'checkout') $('#sum').innerHTML = sumHtml(); },
    method(el) { co.method = el.dataset.v; $('#recv').innerHTML = recvHtml(); $('#sum').innerHTML = sumHtml(); const b = $(`#recv [data-v="${co.method}"]`); if (b) b.focus(); },
    pay(el) { co.pay = el.dataset.v; $('#pay').innerHTML = payHtml(); const b = $(`#pay [data-act="pay"][data-v="${co.pay}"]`); if (b) b.focus(); },
    bank(el) { co.bank = el.dataset.v; $('#pay').innerHTML = payHtml(); const b = $$('#pay [data-act="bank"]').find(x => x.dataset.v === co.bank); if (b) b.focus(); },
    wallet(el) { co.wallet = el.dataset.v; $('#pay').innerHTML = payHtml(); const b = $$('#pay [data-act="wallet"]').find(x => x.dataset.v === co.wallet); if (b) b.focus(); },
    place() {
      if (!validate()) return;
      const sub = subtotal(), ship = shipFee();
      pending = Object.assign({}, co, { no: orderNo(), at: Date.now(), items: JSON.parse(JSON.stringify(cart)), sub, ship, total: Math.round((sub + ship) * 100) / 100 });
      location.hash = '#/pay';
    },
    paid(el) {
      if (!pending) return;
      el.disabled = true; el.textContent = tr('Processing…', 'Sedang diproses…');
      setTimeout(() => {
        const orders = store.get('orders', []); orders.push(pending); store.set('orders', orders.slice(-10));
        const no = pending.no; pending = null; cart = []; saveCart(); location.hash = '#/order/' + no;
      }, 900);
    },
    unpaid() { pending = null; payFail = true; location.hash = '#/checkout'; },
    print() { window.print(); },
    brandx() { setBrand(''); $$('[data-in="brand"]').forEach(i => { i.value = ''; }); const i = $('#brand'); if (i) i.focus(); }
  };
  /* redraw every mockup on the page, after the visitor's name changes */
  function repaint() {
    $$('[data-art]').forEach(el => { const p = P[el.dataset.art]; if (p) el.innerHTML = A.render(p, defCfg(p)); });
    const rows = A.wall(); $$('#wall .wall-track').forEach((t, i) => { t.innerHTML = rows[i]; }); // the tracks stay, so the drift does not restart
    if ($('#stage') && pcfg) $('#stage').innerHTML = A.render(P[pcfg.pid], pcfg, { stage: true });
  }
  let paintT = 0;
  function setBrand(v) {
    brand = String(v).slice(0, 24); A.setBrand(brand); store.set('brand', brand.trim());
    const w = $('#wall'); if (w) w.classList.remove('deal');
    $$('.try-x').forEach(b => { b.hidden = !brand.trim(); });
    cancelAnimationFrame(paintT); paintT = requestAnimationFrame(repaint);
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const f = act[el.dataset.act]; if (f) f(el, e);
  });
  const inp = {
    brand(el) { setBrand(el.value); },
    co(el) { co[el.dataset.k] = el.value; const f = el.closest('.field'); if (f && f.classList.contains('err')) setErr(f.dataset.f, ''); if (el.dataset.k === 'state') { $('#sum').innerHTML = sumHtml(); const x = $('#recv [data-v="delivery"] .c-x'); if (x) x.textContent = rm(shipFee()); } },
    dim(el) { const k = el.dataset.k, max = k === 'h' ? 10 : 50; let v = parseFloat(el.value); if (!isFinite(v)) return; v = Math.min(max, Math.max(1, Math.round(v * 2) / 2)); pcfg[k] = v; refreshProduct(); },
    qty(el) { const v = parseInt(el.value, 10); if (!isFinite(v)) return; pcfg.qty = Math.min(999, Math.max(1, v)); $('#buy').innerHTML = buyHtml(P[pcfg.pid]); const cur = stepBy(P[pcfg.pid].pricing.ladder || P[pcfg.pid].pricing.breaks, P[pcfg.pid].pricing.type === 'area' ? pcfg.qty * pcfg.w * pcfg.h : pcfg.qty); $$('#qty .breaks li').forEach((li, i) => li.classList.toggle('on', (P[pcfg.pid].pricing.ladder || P[pcfg.pid].pricing.breaks)[i] === cur)); },
    run(el) { const v = Math.min(999, Math.max(0, parseInt(el.value, 10) || 0)); pcfg.sizes[el.dataset.s] = v; pcfg.qty = runTotal(pcfg); $('#run-total').textContent = pcfg.qty; const p = P[pcfg.pid], cur = stepBy(p.pricing.ladder, pcfg.qty); $$('#qty .breaks li').forEach((li, i) => li.classList.toggle('on', p.pricing.ladder[i] === cur)); $('#buy').innerHTML = buyHtml(p); $('#stage-cap').textContent = specOf(pcfg).join(' · '); },
    file(el) { const f = el.files && el.files[0]; pcfg.file = f ? f.name : ''; $('#fname').textContent = f ? f.name + ' (' + (f.size / 1048576).toFixed(1) + ' MB)' : tr('No file chosen yet.', 'Belum ada fail.'); }
  };
  document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && el.dataset.in !== 'file' && inp[el.dataset.in]) inp[el.dataset.in](el); });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-in]'); if (!el) return;
    if (el.dataset.in === 'file') inp.file(el);
    if (el.dataset.in === 'dim') { el.value = pcfg[el.dataset.k]; }
    if (el.dataset.in === 'qty') { el.value = pcfg.qty; }
    if (el.dataset.in === 'run') { el.value = pcfg.sizes[el.dataset.s]; }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault();
    if (f.dataset.form === 'search') { const q = f.elements.q.value.trim(); location.hash = q ? '#/shop/all/' + encodeURIComponent(q) : '#/shop'; f.elements.q.blur(); }
    if (f.dataset.form === 'co') act.place();
    if (f.dataset.form === 'try') { const i = $('input', f); if (i) i.blur(); }
    if (f.dataset.form === 'track') {
      const v = f.elements.ono.value.trim().toUpperCase(), o = store.get('orders', []).find(x => x.no === v);
      if (o) location.hash = '#/order/' + o.no;
      else setErr('ono', v ? tr('No order with that number was found on this device. In this demo, orders are kept only in the browser that placed them.', 'Tiada tempahan dengan nombor itu pada peranti ini. Dalam demo ini, tempahan hanya disimpan dalam pelayar yang membuatnya.') : tr('Enter an order number.', 'Masukkan nombor tempahan.'));
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll();
    if (e.key === 'Tab') { const d = $('#drawer'); if (d && !d.hidden) { const f = $$('a[href],button:not([disabled])', d).filter(x => x.tabIndex !== -1); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } }
  });
  /* on small screens the chat button would sit on top of the name field, so it waits until that has scrolled away */
  function watchTry() { const t = $('.try'); let on = false; if (t) { const r = t.getBoundingClientRect(); on = r.bottom > 0 && r.top < window.innerHeight; } document.body.classList.toggle('at-try', on); }
  window.addEventListener('scroll', watchTry, { passive: true });
  window.addEventListener('resize', watchTry);
  /* page changes cross-fade where the browser supports it; a product card grows into the product preview */
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('hashchange', () => {
    if (document.startViewTransition && !calm.matches) document.startViewTransition(() => route());
    else route();
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a.pcard[href^="#/p/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    $$('.stage').forEach(x => { x.style.viewTransitionName = 'none'; });
    const t = $('.tile', a); if (t) t.style.viewTransitionName = 'pstage';
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { A.flush(); if (brand.trim()) repaint(); });

  shell(); route();
})();
