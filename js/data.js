/* Catalogue for the concept. Every price and lead time here is a sample for the demo;
   OD&P's real price list replaces this file's numbers in the live store. */
window.OD = (function () {
  'use strict';

  const shop = {
    name: 'Orchid Design & Printing',
    wa: '60199887960',
    phone: '019-988 7960',
    addr: ['PT 15707-A, Tingkat Bawah', 'Bangunan Yayasan Islam, Kampung Gong Limau', '24000 Chukai, Kemaman, Terengganu'],
    map: 'https://www.google.com/maps/search/?api=1&query=Orchid+Design+%26+Printing+Chukai+Kemaman',
    embed: 'https://www.google.com/maps?q=Orchid+Design+%26+Printing,+Chukai,+Kemaman,+Terengganu&z=16&output=embed',
    fb: 'https://www.facebook.com/orchidprintingkmn/'
  };

  // colours follow the letters of the logo: r, c, h, i, d. b and fg colour the home page block, art names the product drawn on it
  const cats = [
    { id: 'banner', c: '#0e989e', b: '#0b848a', fg: '#fff', art: 'bunting', name: { en: 'Banner & Bunting', ms: 'Banner & Bunting' } },
    { id: 'sticker', c: '#3e9b2f', b: '#2f8424', fg: '#fff', art: 'sheet', name: { en: 'Sticker & Label', ms: 'Sticker & Label' } },
    { id: 'card', c: '#f08a00', b: '#f08a00', fg: '#1b1320', art: 'thanks', name: { en: 'Business Card', ms: 'Kad Nama' } },
    { id: 'stand', c: '#0a53be', b: '#0a53be', fg: '#fff', art: 'xstand', name: { en: 'Display Stand', ms: 'Display Stand' } },
    { id: 'apparel', c: '#e3125c', b: '#d6115a', fg: '#fff', art: 'jersey', name: { en: 'Apparel Printing', ms: 'Cetakan Baju' } }
  ];

  const pcs = { en: 'pcs', ms: 'keping' }, pc = { en: 'pc', ms: 'keping' }, unit = { en: 'unit', ms: 'unit' };
  const stickerMat = {
    id: 'mat', label: { en: 'Material', ms: 'Bahan' }, choices: [
      { id: 'mk', label: { en: 'Mirrorcote', ms: 'Mirrorcote' }, note: { en: 'Glossy paper, for dry goods', ms: 'Kertas berkilat, untuk produk kering' } },
      { id: 'mklam', label: { en: 'Mirrorcote + laminate', ms: 'Mirrorcote + laminate' }, note: { en: 'Waterproof', ms: 'Kalis air' }, mult: 1.25 },
      { id: 'pp', label: { en: 'White PP', ms: 'White PP' }, note: { en: 'Waterproof, tear resistant', ms: 'Kalis air, tahan koyak' }, mult: 1.35 },
      { id: 'clear', label: { en: 'Transparent', ms: 'Transparent' }, note: { en: 'See-through, for bottles and jars', ms: 'Lutsinar, untuk botol dan balang' }, mult: 1.45 }
    ]
  };

  const products = [
    {
      id: 'banner', cat: 'banner', art: 'banner', ship: 'medium', designFee: 40, unit: pc, home: 1,
      name: { en: 'PVC Banner', ms: 'Banner PVC' },
      tag: { en: 'Full colour tarpaulin, any size', ms: 'Tarpaulin full colour, ikut saiz' },
      desc: { en: 'For shop fronts, events, kenduri and school programmes. Printed in full colour on tarpaulin and finished ready to hang.', ms: 'Untuk depan kedai, majlis, kenduri dan program sekolah. Dicetak full colour atas tarpaulin dan siap untuk digantung.' },
      points: [{ en: 'Priced by square foot, less per foot on bigger orders', ms: 'Harga ikut kaki persegi, lebih murah untuk tempahan besar' }, { en: 'Weatherproof ink for outdoor use', ms: 'Dakwat tahan cuaca untuk kegunaan luar' }, { en: 'Eyelets included at no charge', ms: 'Lubang ring percuma' }],
      lead: { en: '1 to 2 working days', ms: '1 hingga 2 hari bekerja' },
      pricing: { type: 'area', rate: 3, min: 15, breaks: [[0, 1], [60, 0.93], [150, 0.86]] },
      sizes: [[2, 4], [2, 6], [3, 6], [3, 8], [4, 8], [4, 10], [5, 10]], size0: 2,
      options: [
        { id: 'mat', label: { en: 'Material', ms: 'Bahan' }, choices: [
          { id: 't380', label: { en: 'Tarpaulin 380gsm', ms: 'Tarpaulin 380gsm' }, note: { en: 'Standard', ms: 'Standard' } },
          { id: 't440', label: { en: 'Tarpaulin 440gsm', ms: 'Tarpaulin 440gsm' }, note: { en: 'Thicker, for long outdoor use', ms: 'Lebih tebal, untuk luar jangka panjang' }, rate: 0.6 }] },
        { id: 'fin', label: { en: 'Finishing', ms: 'Kemasan' }, choices: [
          { id: 'eye', label: { en: 'Eyelets, 4 corners', ms: 'Lubang ring, 4 penjuru' } },
          { id: 'wood', label: { en: 'Wood and rope', ms: 'Kayu dan tali' }, add: 6 },
          { id: 'pocket', label: { en: 'Pole pocket', ms: 'Poket batang' }, add: 4 }] }
      ]
    },
    {
      id: 'bunting', cat: 'banner', art: 'bunting', ship: 'medium', designFee: 30, unit: pc,
      name: { en: 'Bunting', ms: 'Bunting' },
      tag: { en: 'Upright panel, with or without stand', ms: 'Panel menegak, dengan atau tanpa stand' },
      desc: { en: 'The upright format for promotions, menus and event signage. Order the print alone or together with a T-stand.', ms: 'Format menegak untuk promosi, menu dan papan tanda majlis. Tempah cetakan sahaja atau sekali dengan T-stand.' },
      points: [{ en: 'Three common sizes', ms: 'Tiga saiz biasa' }, { en: 'Full colour, one side', ms: 'Full colour, satu muka' }, { en: 'Stand can be reused with a new print', ms: 'Stand boleh diguna semula dengan cetakan baru' }],
      lead: { en: '1 to 2 working days', ms: '1 hingga 2 hari bekerja' },
      pricing: { type: 'unit', breaks: [[1, 1], [5, 0.95], [10, 0.9], [20, 0.85]] },
      options: [
        { id: 'size', label: { en: 'Size', ms: 'Saiz' }, choices: [
          { id: 'b25', label: { en: '2 × 5 ft', ms: '2 × 5 kaki' }, base: 30 },
          { id: 'b26', label: { en: '2 × 6 ft', ms: '2 × 6 kaki' }, base: 36 },
          { id: 'b256', label: { en: '2.5 × 6 ft', ms: '2.5 × 6 kaki' }, base: 45 }] },
        { id: 'stand', label: { en: 'Stand', ms: 'Stand' }, choices: [
          { id: 'none', label: { en: 'Print only', ms: 'Cetakan sahaja' }, note: { en: 'With eyelets', ms: 'Dengan lubang ring' } },
          { id: 't', label: { en: 'With T-stand', ms: 'Dengan T-stand' }, add: 28 }] }
      ]
    },
    {
      id: 'label', cat: 'sticker', art: 'label', ship: 'small', designFee: 25, unit: pcs, home: 1,
      name: { en: 'Product Label Sticker', ms: 'Sticker Label Produk' },
      tag: { en: 'Cut to shape, four materials', ms: 'Dipotong ikut bentuk, empat bahan' },
      desc: { en: 'Labels for bottles, jars, boxes and packaging. Choose the shape, the size and a material that suits how the product is stored.', ms: 'Label untuk botol, balang, kotak dan pembungkusan. Pilih bentuk, saiz dan bahan yang sesuai dengan cara produk disimpan.' },
      points: [{ en: 'Waterproof options for chilled or oily products', ms: 'Pilihan kalis air untuk produk sejuk atau berminyak' }, { en: 'Supplied cut and ready to peel', ms: 'Siap dipotong, terus boleh tampal' }, { en: 'From 100 pieces', ms: 'Dari 100 keping' }],
      lead: { en: '2 to 3 working days', ms: '2 hingga 3 hari bekerja' },
      pricing: { type: 'tier', table: [[100, 18], [200, 30], [500, 60], [1000, 99], [2000, 170]] }, qty0: 500,
      options: [
        { id: 'shape', label: { en: 'Shape', ms: 'Bentuk' }, choices: [
          { id: 'round', label: { en: 'Round', ms: 'Bulat' } }, { id: 'square', label: { en: 'Square', ms: 'Segi empat sama' } },
          { id: 'rect', label: { en: 'Rectangle', ms: 'Segi empat tepat' } }, { id: 'diecut', label: { en: 'Custom shape', ms: 'Bentuk khas' }, mult: 1.1 }] },
        { id: 'size', label: { en: 'Size', ms: 'Saiz' }, def: 's4', choices: [
          { id: 's3', label: { en: '3 cm', ms: '3 cm' }, mult: 0.8 }, { id: 's4', label: { en: '4 cm', ms: '4 cm' } },
          { id: 's5', label: { en: '5 cm', ms: '5 cm' }, mult: 1.3 }, { id: 's6', label: { en: '6 cm', ms: '6 cm' }, mult: 1.6 }] },
        stickerMat
      ]
    },
    {
      id: 'sheet', cat: 'sticker', art: 'sheet', ship: 'small', designFee: 25, unit: { en: 'sheets', ms: 'helai' },
      name: { en: 'A3 Sticker Sheet', ms: 'Sticker Helaian A3' },
      tag: { en: 'Your own layout on one sheet', ms: 'Susun atur sendiri atas satu helai' },
      desc: { en: 'Fill an A3 sheet with as many stickers as fit. Good for mixed designs, small runs and testing a new label.', ms: 'Penuhkan satu helai A3 dengan seberapa banyak sticker yang muat. Sesuai untuk reka bentuk bercampur, kuantiti kecil dan percubaan label baru.' },
      points: [{ en: 'Order from a single sheet', ms: 'Boleh tempah dari satu helai' }, { en: 'Kiss-cut so each sticker peels off', ms: 'Kiss-cut, setiap sticker boleh ditanggal' }, { en: 'Same four materials as our labels', ms: 'Empat bahan yang sama seperti label' }],
      lead: { en: '1 to 2 working days', ms: '1 hingga 2 hari bekerja' },
      pricing: { type: 'unit', base: 9, breaks: [[1, 1], [10, 0.9], [30, 0.8], [50, 0.72]] }, qty0: 5,
      options: [stickerMat, { id: 'cut', label: { en: 'Cutting', ms: 'Potongan' }, choices: [
        { id: 'kiss', label: { en: 'Kiss-cut to shape', ms: 'Kiss-cut ikut bentuk' }, add: 2 }, { id: 'none', label: { en: 'Print only', ms: 'Cetak sahaja' } }] }]
    },
    {
      id: 'namecard', cat: 'card', art: 'namecard', ship: 'small', designFee: 30, unit: pcs, home: 1,
      name: { en: 'Standard Business Card', ms: 'Kad Nama Standard' },
      tag: { en: 'Art card, 9 × 5.4 cm', ms: 'Art card, 9 × 5.4 cm' },
      desc: { en: 'Standard size cards on thick art card, with lamination if you want a tougher finish.', ms: 'Kad saiz standard atas art card tebal, dengan laminate jika mahu kemasan lebih tahan.' },
      points: [{ en: 'Sold in boxes of 100', ms: 'Dijual dalam kotak 100 keping' }, { en: 'Full colour on one or both sides', ms: 'Full colour satu atau dua muka' }, { en: 'Rounded corners available', ms: 'Boleh pilih bucu bulat' }],
      lead: { en: '2 to 3 working days', ms: '2 hingga 3 hari bekerja' },
      pricing: { type: 'tier', table: [[100, 25], [200, 42], [300, 57], [500, 85], [1000, 140]] }, qty0: 200,
      options: [
        { id: 'paper', label: { en: 'Paper', ms: 'Kertas' }, choices: [
          { id: 'p260', label: { en: '260gsm art card', ms: 'Art card 260gsm' } }, { id: 'p310', label: { en: '310gsm art card', ms: 'Art card 310gsm' }, note: { en: 'Thicker', ms: 'Lebih tebal' }, mult: 1.15 }] },
        { id: 'side', label: { en: 'Printed sides', ms: 'Muka cetakan' }, choices: [
          { id: 'two', label: { en: 'Front and back', ms: 'Depan dan belakang' } }, { id: 'one', label: { en: 'Front only', ms: 'Depan sahaja' }, mult: 0.85 }] },
        { id: 'fin', label: { en: 'Lamination', ms: 'Laminate' }, choices: [
          { id: 'none', label: { en: 'None', ms: 'Tiada' } }, { id: 'matte', label: { en: 'Matte', ms: 'Matte' }, mult: 1.35 }, { id: 'gloss', label: { en: 'Gloss', ms: 'Gloss' }, mult: 1.35 }] },
        { id: 'corner', label: { en: 'Corners', ms: 'Bucu' }, choices: [
          { id: 'square', label: { en: 'Square', ms: 'Tajam' } }, { id: 'round', label: { en: 'Rounded', ms: 'Bulat' }, mult: 1.1 }] }
      ]
    },
    {
      id: 'thanks', cat: 'card', art: 'thanks', ship: 'small', designFee: 25, unit: pcs,
      name: { en: 'Thank You Card', ms: 'Kad Terima Kasih' },
      tag: { en: 'A small card for every parcel', ms: 'Kad kecil untuk setiap bungkusan' },
      desc: { en: 'A card to slip into each order. Online sellers use it for a thank you note, care instructions or a repeat-order code.', ms: 'Kad untuk diselit dalam setiap tempahan. Peniaga online guna untuk ucapan terima kasih, cara penjagaan atau kod tempahan semula.' },
      points: [{ en: 'Business card size or A6', ms: 'Saiz kad nama atau A6' }, { en: '260gsm art card', ms: 'Art card 260gsm' }, { en: 'From 100 pieces', ms: 'Dari 100 keping' }],
      lead: { en: '2 to 3 working days', ms: '2 hingga 3 hari bekerja' },
      pricing: { type: 'tier', table: [[100, 22], [200, 38], [500, 78], [1000, 130]] }, qty0: 200,
      options: [
        { id: 'size', label: { en: 'Size', ms: 'Saiz' }, choices: [
          { id: 's9054', label: { en: '9 × 5.4 cm', ms: '9 × 5.4 cm' } }, { id: 'a6', label: { en: 'A6 (10.5 × 14.8 cm)', ms: 'A6 (10.5 × 14.8 cm)' }, mult: 1.9 }] },
        { id: 'side', label: { en: 'Printed sides', ms: 'Muka cetakan' }, choices: [
          { id: 'one', label: { en: 'Front only', ms: 'Depan sahaja' } }, { id: 'two', label: { en: 'Front and back', ms: 'Depan dan belakang' }, mult: 1.18 }] },
        { id: 'fin', label: { en: 'Lamination', ms: 'Laminate' }, choices: [
          { id: 'none', label: { en: 'None', ms: 'Tiada' } }, { id: 'matte', label: { en: 'Matte', ms: 'Matte' }, mult: 1.35 }, { id: 'gloss', label: { en: 'Gloss', ms: 'Gloss' }, mult: 1.35 }] }
      ]
    },
    {
      id: 'rollup', cat: 'stand', art: 'rollup', ship: 'bulky', designFee: 40, unit: unit, home: 1,
      name: { en: 'Roll-up Stand', ms: 'Roll-up Stand' },
      tag: { en: '85 × 200 cm, print and carry bag included', ms: '85 × 200 cm, termasuk cetakan dan beg' },
      desc: { en: 'Pulls up in seconds and rolls back into its base. For exhibitions, counters, launches and roadshows.', ms: 'Tarik naik dalam beberapa saat dan gulung semula ke dalam tapak. Untuk pameran, kaunter, pelancaran dan roadshow.' },
      points: [{ en: 'Aluminium base with carry bag', ms: 'Tapak aluminium dengan beg' }, { en: 'Print is replaceable later', ms: 'Cetakan boleh ditukar kemudian' }, { en: 'Stands 2 metres tall', ms: 'Setinggi 2 meter' }],
      lead: { en: '2 to 3 working days', ms: '2 hingga 3 hari bekerja' },
      pricing: { type: 'unit', base: 110, breaks: [[1, 1], [3, 0.95], [5, 0.92], [10, 0.88]] },
      options: [
        { id: 'base', label: { en: 'Base', ms: 'Tapak' }, choices: [
          { id: 'std', label: { en: 'Standard base', ms: 'Tapak standard' } }, { id: 'wide', label: { en: 'Wide teardrop base', ms: 'Tapak lebar' }, note: { en: 'Steadier, looks premium', ms: 'Lebih stabil, nampak premium' }, add: 40 }] },
        { id: 'mat', label: { en: 'Print material', ms: 'Bahan cetakan' }, choices: [
          { id: 'pp', label: { en: 'PP synthetic paper', ms: 'Kertas sintetik PP' } }, { id: 'block', label: { en: 'Blockout', ms: 'Blockout' }, note: { en: 'No light shows through', ms: 'Tidak tembus cahaya' }, add: 12 }] }
      ]
    },
    {
      id: 'tstand', cat: 'stand', art: 'tstand', ship: 'bulky', designFee: 30, unit: unit, home: 1,
      name: { en: 'T-Stand with Bunting', ms: 'T-Stand dengan Bunting' },
      tag: { en: 'Stand and print as a set', ms: 'Stand dan cetakan satu set' },
      desc: { en: 'A simple stand for shops, stalls and booths. Light, quick to set up and easy to move indoors at closing time.', ms: 'Stand ringkas untuk kedai, gerai dan booth. Ringan, cepat dipasang dan senang dibawa masuk bila tutup kedai.' },
      points: [{ en: 'Adjustable height', ms: 'Ketinggian boleh laras' }, { en: 'Bunting print included', ms: 'Termasuk cetakan bunting' }, { en: 'Folds flat', ms: 'Boleh dilipat' }],
      lead: { en: '1 to 2 working days', ms: '1 hingga 2 hari bekerja' },
      pricing: { type: 'unit', breaks: [[1, 1], [5, 0.95], [10, 0.9]] },
      options: [{ id: 'size', label: { en: 'Bunting size', ms: 'Saiz bunting' }, choices: [
        { id: 'b25', label: { en: '2 × 5 ft', ms: '2 × 5 kaki' }, base: 58 }, { id: 'b26', label: { en: '2 × 6 ft', ms: '2 × 6 kaki' }, base: 66 }] }]
    },
    {
      id: 'xstand', cat: 'stand', art: 'xstand', ship: 'bulky', designFee: 30, unit: unit,
      name: { en: 'X-Stand', ms: 'X-Stand' },
      tag: { en: 'Light indoor stand with print', ms: 'Stand ringan untuk dalam bangunan' },
      desc: { en: 'A light folding frame that holds the print by its four corners. Best indoors: receptions, lobbies and shop interiors.', ms: 'Rangka lipat ringan yang memegang cetakan di empat penjuru. Paling sesuai di dalam: kaunter, lobi dan dalam kedai.' },
      points: [{ en: 'Two sizes', ms: 'Dua saiz' }, { en: 'Print included', ms: 'Termasuk cetakan' }, { en: 'Carry bag included', ms: 'Termasuk beg' }],
      lead: { en: '1 to 2 working days', ms: '1 hingga 2 hari bekerja' },
      pricing: { type: 'unit', breaks: [[1, 1], [5, 0.95], [10, 0.9]] },
      options: [{ id: 'size', label: { en: 'Size', ms: 'Saiz' }, choices: [
        { id: 'x60', label: { en: '60 × 160 cm', ms: '60 × 160 cm' }, base: 55 }, { id: 'x80', label: { en: '80 × 180 cm', ms: '80 × 180 cm' }, base: 75 }] }]
    },
    {
      id: 'tshirt', cat: 'apparel', art: 'tshirt', ship: 'medium', designFee: 30, unit: pcs, home: 1,
      name: { en: 'Custom T-Shirt', ms: 'T-Shirt Custom' },
      tag: { en: 'Cotton round neck, printed', ms: 'Cotton round neck, bercetak' },
      desc: { en: 'Cotton tees for family days, class shirts, events and staff. Enter how many you need in each size and the price adjusts as the total grows.', ms: 'Baju cotton untuk hari keluarga, baju kelas, program dan staf. Masukkan bilangan bagi setiap saiz dan harga berubah ikut jumlah.' },
      points: [{ en: 'Order from 1 piece', ms: 'Boleh tempah dari 1 helai' }, { en: 'Sizes XS to 3XL', ms: 'Saiz XS hingga 3XL' }, { en: 'Lower price per shirt from 10 pieces', ms: 'Harga lebih rendah dari 10 helai' }],
      lead: { en: '5 to 7 working days', ms: '5 hingga 7 hari bekerja' },
      pricing: { type: 'unit', ladder: [[1, 35], [10, 28], [30, 24], [50, 21], [100, 18]] },
      sizeRun: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], run0: { S: 2, M: 4, L: 3, XL: 1 },
      options: [
        { id: 'color', label: { en: 'Shirt colour', ms: 'Warna baju' }, choices: [
          { id: 'white', label: { en: 'White', ms: 'Putih' }, sw: '#ffffff' }, { id: 'black', label: { en: 'Black', ms: 'Hitam' }, sw: '#25222b' },
          { id: 'navy', label: { en: 'Navy', ms: 'Navy' }, sw: '#1c2c5b' }, { id: 'maroon', label: { en: 'Maroon', ms: 'Maroon' }, sw: '#7a1730' }, { id: 'purple', label: { en: 'Purple', ms: 'Ungu' }, sw: '#5a0f78' }] },
        { id: 'area', label: { en: 'Print area', ms: 'Kawasan cetakan' }, choices: [
          { id: 'front', label: { en: 'Front, A4', ms: 'Depan, A4' } }, { id: 'a3', label: { en: 'Front, A3', ms: 'Depan, A3' }, add: 5 }, { id: 'both', label: { en: 'Front and back', ms: 'Depan dan belakang' }, add: 8 }] }
      ]
    },
    {
      id: 'jersey', cat: 'apparel', art: 'jersey', ship: 'medium', designFee: 50, unit: pcs, minQty: 10,
      name: { en: 'Sublimation Jersey', ms: 'Jersey Sublimation' },
      tag: { en: 'Full print microfibre, from 10 pieces', ms: 'Microfibre full print, dari 10 helai' },
      desc: { en: 'Printed edge to edge on quick-dry microfibre, so the design, the names and the numbers are part of the fabric. For teams, clubs and corporate sports days.', ms: 'Dicetak penuh atas microfibre cepat kering, jadi reka bentuk, nama dan nombor sebati dengan kain. Untuk pasukan, kelab dan hari sukan korporat.' },
      points: [{ en: 'Minimum 10 pieces', ms: 'Minimum 10 helai' }, { en: 'Names and numbers on request', ms: 'Nama dan nombor atas permintaan' }, { en: 'Round neck, V-neck or collar', ms: 'Round neck, V-neck atau berkolar' }],
      lead: { en: '10 to 14 working days', ms: '10 hingga 14 hari bekerja' },
      pricing: { type: 'unit', ladder: [[10, 38], [20, 33], [50, 28], [100, 25]] },
      sizeRun: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], run0: { S: 2, M: 4, L: 4, XL: 2 },
      options: [
        { id: 'collar', label: { en: 'Collar', ms: 'Kolar' }, choices: [
          { id: 'round', label: { en: 'Round neck', ms: 'Round neck' } }, { id: 'v', label: { en: 'V-neck', ms: 'V-neck' } }, { id: 'polo', label: { en: 'Polo collar', ms: 'Berkolar' }, add: 5 }] },
        { id: 'sleeve', label: { en: 'Sleeves', ms: 'Lengan' }, choices: [
          { id: 'short', label: { en: 'Short', ms: 'Pendek' } }, { id: 'long', label: { en: 'Long', ms: 'Panjang' }, add: 6 }] },
        { id: 'nm', label: { en: 'Names and numbers', ms: 'Nama dan nombor' }, choices: [
          { id: 'no', label: { en: 'Same design for all', ms: 'Reka bentuk sama semua' } }, { id: 'yes', label: { en: 'Individual name and number', ms: 'Nama dan nombor individu' }, add: 4 }] }
      ]
    }
  ];

  const banks = ['Maybank2u', 'CIMB Clicks', 'Bank Islam', 'RHB Now', 'Public Bank', 'Bank Rakyat', 'BSN', 'AmBank', 'Hong Leong Connect', 'Affin Bank', 'Bank Muamalat', 'Agrobank'];
  const wallets = ["Touch 'n Go eWallet", 'DuitNow QR', 'GrabPay', 'ShopeePay', 'Boost'];
  const states = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'W.P. Kuala Lumpur', 'W.P. Labuan', 'W.P. Putrajaya'];
  const east = ['Sabah', 'Sarawak', 'W.P. Labuan'];
  // courier rate by parcel type: [Peninsular, Sabah / Sarawak / Labuan]
  const shipRates = { small: [8, 15], medium: [12, 22], bulky: [20, 45] };

  return { shop, cats, products, banks, wallets, states, east, shipRates };
})();
