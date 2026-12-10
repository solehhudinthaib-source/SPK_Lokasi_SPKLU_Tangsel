// Presentasi Project SPK Lokasi SPKLU – Kelompok 1 (pptxgenjs)
// Jalankan: NODE_PATH=<node_modules berisi pptxgenjs, react-icons, react, react-dom, sharp> node buat_ppt.js <apply_theme.js>
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa');

const DIR = __dirname, ROOT = path.join(DIR, '..'), G = f => path.join(DIR, 'gambar', f);
const OUT = path.join(ROOT, 'Presentasi_SPK_SPKLU_Kelompok1.pptx');
const H = JSON.parse(fs.readFileSync(path.join(ROOT, 'dokumen', 'hasil.json'), 'utf8'));
const { applyTheme } = require(process.argv[2]);

const THEME = {
  name: 'SPKLU Volt', headFontFace: 'Cambria', bodyFontFace: 'Calibri',
  colors: { dk1: '1B2431', lt1: 'FFFFFF', dk2: '0E1A2B', lt2: 'EEF2F8', accent1: 'F6C90E', accent2: '1F6FEB',
    accent3: 'E5484D', accent4: '2BA471', accent5: '8A94A6', accent6: '7C5CFF', hlink: '1F6FEB', folHlink: '7C5CFF' },
};
const HEX = THEME.colors;
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';      // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = 'Kelompok 1'; pres.title = 'SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan';
const C = pres.SchemeColor;
const f4 = (x, d = 4) => Number(x).toFixed(d).replace('.', ',');
const ribu = x => Math.round(x).toLocaleString('de-DE');

// ---------- ikon ----------
async function icon(name, color) {
  const svg = RDS.renderToStaticMarkup(React.createElement(fa[name], { color: '#' + color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

// ---------- layout ----------
const footer = { text: 'Kelompok 1 · SPK Lokasi SPKLU Tangerang Selatan', options: { x: 0.5, y: 5.22, w: 6, h: 0.25, fontSize: 10, color: C.accent5, margin: 0 } };
pres.defineSlideMaster({
  title: 'JUDUL_GELAP', background: { color: C.text2 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 1.55, w: 6.4, h: 1.5, fontSize: 34, bold: true, color: C.background1, valign: 'top', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.5, y: 3.15, w: 6.4, h: 0.6, fontSize: 16, color: C.accent1, margin: 0 }, text: '' } }],
});
pres.defineSlideMaster({
  title: 'ISI', background: { color: C.background1 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 9, h: 0.75, fontSize: 28, bold: true, color: C.text2, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    { text: footer }],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.28, fontSize: 10, color: C.accent5, align: 'right' },
});
pres.defineSlideMaster({
  title: 'ISI_GELAP', background: { color: C.text2 },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 9, h: 0.75, fontSize: 28, bold: true, color: C.background1, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    { text: footer }],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.28, fontSize: 10, color: C.accent5, align: 'right' },
});

const tb = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, fontSize: 14, color: C.text1, valign: 'top', ...o });
const shadow = () => ({ type: 'outer', color: '000000', opacity: 0.12, blur: 6, offset: 2, angle: 90 });
const card = (s, x, y, w, h, fill = C.background2, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, shadow: shadow(), objectName: name });
const bulat = async (s, x, y, d, ic, bg = C.accent1, fg = HEX.dk2) => {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
  s.addImage({ data: await icon(ic, fg), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52 });
};

(async () => {
  const Lk = H.lokasi, T = H.topsis, A = H.ahp, J = H.jurnal, w = A.bobot;
  const urut = [...T.hasil.keys()].sort((a, c) => T.hasil[a].peringkat - T.hasil[c].peringkat);

  // 1 ---------- Judul ----------
  pres.addSection({ title: 'Pembuka' });
  let s = pres.addSlide({ masterName: 'JUDUL_GELAP', sectionTitle: 'Pembuka' });
  s.addText('SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan', { placeholder: 'title' });
  s.addText('Metode AHP dan TOPSIS · Kelompok 1', { placeholder: 'body' });
  tb(s, 'Sistem Pengambil Keputusan · Dosen: Ahmad Fauzi, M.Kom. · Kelas 06TPLE003', { x: 0.5, y: 3.8, w: 6.4, h: 0.35, fontSize: 12, color: C.background2 });
  tb(s, 'Teknik Informatika · Universitas Pamulang · 2026', { x: 0.5, y: 4.15, w: 6.4, h: 0.35, fontSize: 12, color: C.accent5 });
  s.addImage({ path: G('logo_unpam.png'), x: 7.45, y: 0.55, w: 1.6, h: 1.6, objectName: 'Logo Unpam' });
  const ang = [['Aida Salsabila', '231011450071'], ['Firli Ardiansyah', '231011450424'], ['Miranda Rahma Oktaviani', '231011401143'], ['Riyon Amisela', '231011450530'], ['Solehudin Thaib', '231011450099']];
  tb(s, ang.flatMap(([n, i], k) => [{ text: n, options: { bold: true, color: C.background1, breakLine: true } }, { text: i, options: { color: C.accent5, fontSize: 11, breakLine: k < ang.length - 1, paraSpaceAfter: 4 } }]),
    { x: 7.0, y: 2.45, w: 2.6, h: 2.6, fontSize: 12 });
  s.addNotes('Pembukaan: perkenalkan anggota Kelompok 1 dan judul project. Project ini memakai metode AHP untuk bobot dan TOPSIS untuk perangkingan, dengan model dari jurnal SPKLU Bali Selatan yang diterapkan di Tangerang Selatan.');

  // 2 ---------- Latar belakang ----------
  pres.addSection({ title: 'Masalah' });
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Masalah' });
  s.addText('SPKLU Tangsel menumpuk di kawasan tertentu', { placeholder: 'title' });
  s.addImage({ path: G('peta.png'), x: 0.5, y: 1.25, w: 4.6, h: 3.68, objectName: 'Peta SPKLU' });
  tb(s, 'Merah = SPKLU yang sudah ada · biru = calon lokasi · kuning = rekomendasi', { x: 0.5, y: 4.95, w: 4.6, h: 0.25, fontSize: 10, color: C.accent5 });
  const stat = [[String(H.nspklu), 'titik SPKLU di Google Maps (10 Des 2026)', 'FaChargingStation'], ['BSD · Bintaro · Ciputat', 'kawasan tempat SPKLU berkumpul', 'FaMapMarkedAlt'], ['Setu', 'wilayah selatan yang masih jarang SPKLU', 'FaSearchLocation']];
  for (let i = 0; i < 3; i++) {
    const y = 1.25 + i * 1.25;
    card(s, 5.5, y, 4.0, 1.05, C.background2, 'Stat ' + (i + 1));
    await bulat(s, 5.68, y + 0.2, 0.65, stat[i][2]);
    tb(s, stat[i][0], { x: 6.5, y: y + 0.15, w: 2.9, h: 0.45, fontSize: i === 0 ? 26 : 18, bold: true, color: C.text2, fontFace: 'Cambria', valign: 'middle' });
    tb(s, stat[i][1], { x: 6.5, y: y + 0.6, w: 2.9, h: 0.35, fontSize: 12, color: C.text1 });
  }
  s.addNotes('Masalah: kendaraan listrik bertambah, tetapi SPKLU belum merata. Dari 53 titik di Google Maps, sebagian besar berkumpul di BSD, Bintaro, dan Ciputat. Wilayah Setu di selatan masih jarang. Pertanyaannya: di mana SPKLU baru sebaiknya dibangun?');

  // 3 ---------- Tujuan & data ----------
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Masalah' });
  s.addText('Model dari jurnal, data diukur sendiri', { placeholder: 'title' });
  const kol = [
    ['FaBookOpen', 'Dari jurnal', ['Krisnayani dkk. (2025), Jurnal SPEKTRUM 12(4)', '3 kriteria dan skala sub-kriteria', 'Matriks perbandingan AHP']],
    ['FaRulerCombined', 'Diukur kelompok', ['15 calon lokasi di Tangsel', 'Jarak ke SPKLU terdekat (haversine)', 'Luas parkir dari OpenStreetMap']],
    ['FaLaptopCode', 'Aplikasi web', ['Flask + peta Leaflet', 'Tambah/ubah lokasi, jarak dihitung otomatis', 'Perhitungan dan sensitivitas']],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.5 + i * 3.05;
    card(s, x, 1.3, 2.85, 3.6, C.background2, kol[i][1]);
    await bulat(s, x + 0.25, 1.5, 0.7, kol[i][0]);
    tb(s, kol[i][1], { x: x + 0.25, y: 2.35, w: 2.4, h: 0.45, fontSize: 18, bold: true, color: C.text2, fontFace: 'Cambria' });
    tb(s, kol[i][2].map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < 2 } })), { x: x + 0.25, y: 2.9, w: 2.4, h: 1.9, fontSize: 14, paraSpaceAfter: 6 });
  }
  s.addNotes('Ketentuan dosen: metode bebas, data dari jurnal, dan wajib ada aplikasi. Jurnal SPKLU yang ada tidak memuat tabel alternatif lengkap, jadi kami memakai kriteria dan bobot AHP dari jurnal, lalu mengukur data calon lokasi sendiri dengan cara yang sama seperti jurnal, yaitu dari Google Maps.');

  // 4 ---------- Alur metode ----------
  pres.addSection({ title: 'Metode' });
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Metode' });
  s.addText('Alur metode: AHP lalu dua cara perangkingan', { placeholder: 'title' });
  const alur = [['FaBalanceScale', 'AHP', 'Bobot kriteria dari matriks perbandingan jurnal'], ['FaListOl', 'Cara jurnal', 'Bobot × nilai sub-kriteria'], ['FaBullseye', 'TOPSIS', 'Jarak ke solusi ideal dengan nilai asli'], ['FaSlidersH', 'Sensitivitas', 'Bobot diubah 0,1 sampai 0,9']];
  for (let i = 0; i < 4; i++) {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.55, 2.0, 2.9, C.background2, 'Langkah ' + (i + 1));
    await bulat(s, x + 0.6, 1.8, 0.8, alur[i][0], i === 2 ? C.accent2 : C.accent1, i === 2 ? 'FFFFFF' : HEX.dk2);
    tb(s, String(i + 1) + '. ' + alur[i][1], { x: x + 0.15, y: 2.8, w: 1.7, h: 0.4, fontSize: 17, bold: true, color: C.text2, align: 'center', fontFace: 'Cambria' });
    tb(s, alur[i][2], { x: x + 0.15, y: 3.25, w: 1.7, h: 1.0, fontSize: 13, align: 'center' });
    if (i < 3) s.addShape(pres.shapes.CHEVRON, { x: x + 2.04, y: 2.88, w: 0.22, h: 0.3, fill: { color: C.accent5 }, line: { color: C.accent5 } });
  }
  tb(s, 'TOPSIS ditambahkan karena skala sub-kriteria jurnal tidak bisa membedakan lokasi di Tangsel (lihat slide 7).', { x: 0.5, y: 4.65, w: 9, h: 0.4, fontSize: 13, italic: true, color: C.text1 });
  s.addNotes('Alurnya empat langkah. AHP menentukan bobot. Lalu perangkingan dengan cara jurnal, yaitu bobot dikali nilai sub-kriteria, dan dengan TOPSIS yang memakai nilai asli. Terakhir uji sensitivitas untuk melihat seberapa stabil hasilnya.');

  // 5 ---------- Kriteria + AHP ----------
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Metode' });
  s.addText('Jarak paling menentukan, bobotnya 67%', { placeholder: 'title' });
  s.addChart(pres.charts.DOUGHNUT, [{ name: 'Bobot', labels: ['C1 Jarak ke SPKLU', 'C3 Jenis gedung', 'C2 Luas parkir'], values: [w[0], w[2], w[1]] }], {
    x: 0.4, y: 1.15, w: 4.2, h: 3.9, holeSize: 55, chartColors: [HEX.accent1, HEX.accent2, HEX.accent5],
    showPercent: true, showValue: false, showLegend: true, legendPos: 'b', legendFontSize: 12, legendFontFace: '+mn-lt', legendColor: HEX.dk1,
    dataLabelColor: HEX.dk2, dataLabelFontSize: 13, dataLabelFontFace: '+mn-lt', dataLabelFontBold: true, showTitle: false });
  const kr = [['C1', 'Jarak ke SPKLU terdekat', 'km · makin jauh makin baik', f4(w[0])], ['C2', 'Luas parkir', 'm² · makin luas makin baik', f4(w[1])], ['C3', 'Jenis gedung', 'Fasilitas umum skor tertinggi', f4(w[2])]];
  for (let i = 0; i < 3; i++) {
    const y = 1.2 + i * 0.95;
    card(s, 4.9, y, 4.6, 0.8, C.background2, 'Kriteria ' + kr[i][0]);
    tb(s, kr[i][0], { x: 5.05, y: y + 0.15, w: 0.6, h: 0.5, fontSize: 20, bold: true, color: C.accent2, fontFace: 'Cambria', valign: 'middle' });
    tb(s, [{ text: kr[i][1], options: { bold: true, breakLine: true } }, { text: kr[i][2], options: { fontSize: 12, color: C.accent5 } }], { x: 5.7, y: y + 0.1, w: 2.6, h: 0.6, fontSize: 15, valign: 'middle' });
    tb(s, kr[i][3], { x: 8.3, y: y + 0.15, w: 1.05, h: 0.5, fontSize: 18, bold: true, color: C.text2, align: 'right', valign: 'middle' });
  }
  card(s, 4.9, 4.1, 4.6, 0.85, C.text2, 'Konsistensi');
  tb(s, [{ text: 'CR = ' + f4(A.CR), options: { bold: true, fontSize: 20, color: C.accent1, breakLine: true } }, { text: 'λmaks ' + f4(A.lambda_maks) + ' · CI ' + f4(A.CI, 5) + ' · di bawah 0,10, jadi konsisten', options: { fontSize: 12, color: C.background1 } }], { x: 5.1, y: 4.17, w: 4.3, h: 0.72, valign: 'middle' });
  s.addNotes('Matriks AHP dari jurnal: jarak 7 kali lebih penting dari luas parkir dan 3 kali dari jenis gedung. Hasilnya bobot jarak 0,6687, jenis gedung 0,2431, luas parkir 0,0882. CR 0,0061, jauh di bawah 0,10, jadi konsisten. Jurnal menulis 0,0068 karena pembulatan.');

  // 6 ---------- Data ----------
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Metode' });
  s.addText('15 calon lokasi, semua kurang dari 5 km', { placeholder: 'title' });
  const hd = ['Lokasi', 'Jarak (km)', 'Parkir (m²)', 'Jenis gedung'].map(t => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } }));
  const byJ = [...Lk.keys()].sort((a, c) => Lk[c].jarak_km - Lk[a].jarak_km);
  const rows = byJ.map((i, k) => [Lk[i].nama.replace(' (Jl. Surya Kencana)', '').replace('Universitas Pamulang', 'Unpam'), f4(Lk[i].jarak_km, 2), ribu(Lk[i].parkir_m2) + (Lk[i].sumber_parkir.includes('Estimasi') ? '*' : ''), Lk[i].jenis_gedung.replace('Penginapan dan ', '')]
    .map((t, j) => ({ text: t, options: { fill: { color: k % 2 ? C.background1 : C.background2 }, align: j ? 'center' : 'left' } })));
  s.addTable([hd, ...rows], { x: 0.5, y: 1.15, w: 6.2, colW: [2.9, 0.95, 1.0, 1.35], fontSize: 10, rowH: 0.24, color: C.text1, border: { type: 'solid', pt: 0.5, color: 'D5DCE6' }, margin: [0, 0.05, 0, 0.05], fontFace: 'Calibri' });
  card(s, 7.0, 1.15, 2.5, 1.75, C.accent1, 'Jarak maksimum');
  tb(s, [{ text: '4,56 km', options: { bold: true, fontSize: 32, fontFace: 'Cambria', breakLine: true } }, { text: 'jarak terjauh (Puspiptek). Skala jurnal sampai > 15 km', options: { fontSize: 12 } }], { x: 7.15, y: 1.3, w: 2.2, h: 1.5, color: C.text2 });
  card(s, 7.0, 3.1, 2.5, 1.75, C.background2, 'Sumber data');
  tb(s, [{ text: 'Sumber data', options: { bold: true, breakLine: true } }, { text: 'Jarak: Google Maps + haversine', options: { bullet: true, breakLine: true } }, { text: 'Parkir: poligon OSM', options: { bullet: true, breakLine: true } }, { text: '* estimasi citra satelit', options: { bullet: true } }], { x: 7.15, y: 3.22, w: 2.25, h: 1.55, fontSize: 12, paraSpaceAfter: 3 });
  s.addNotes('Ini data 15 calon lokasi, diurutkan dari yang paling jauh dari SPKLU. Jarak terjauh hanya 4,56 km, padahal skala jurnal untuk Bali sampai di atas 15 km. Luas parkir dari OpenStreetMap; lima lokasi bertanda bintang masih berupa estimasi citra satelit dan perlu dicek lapangan.');

  // 7 ---------- Cara jurnal: seri ----------
  pres.addSection({ title: 'Hasil' });
  s = pres.addSlide({ masterName: 'ISI_GELAP', sectionTitle: 'Hasil' });
  const seri = J.filter(h => h.peringkat === 1);
  s.addText('Cara jurnal: 6 lokasi seri di peringkat 1', { placeholder: 'title' });
  tb(s, String(seri.length), { x: 0.5, y: 1.3, w: 2.2, h: 1.6, fontSize: 96, bold: true, color: C.accent1, fontFace: 'Cambria' });
  tb(s, 'lokasi bernilai sama: ' + f4(seri[0].total), { x: 0.5, y: 2.95, w: 3.5, h: 0.45, fontSize: 18, color: C.background1 });
  tb(s, 'Semua jarak masuk kelas 1–5 km (sub-bobot 0,07), sehingga kriteria terberat (67%) tidak membedakan apa pun.', { x: 0.5, y: 3.6, w: 3.4, h: 1.3, fontSize: 14, color: C.background2 });
  seri.forEach((h, k) => {
    const y = 1.3 + k * 0.6;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.3, y, w: 5.2, h: 0.5, rectRadius: 0.06, fill: { color: '1C2C44' }, line: { color: '1C2C44' } });
    tb(s, h.nama.replace(' (Jl. Surya Kencana)', ''), { x: 4.45, y, w: 3.6, h: 0.5, fontSize: 14, color: C.background1, valign: 'middle' });
    tb(s, f4(Lk[J.indexOf(h)].jarak_km, 2) + ' km', { x: 8.1, y, w: 1.25, h: 0.5, fontSize: 14, color: C.accent1, align: 'right', valign: 'middle', bold: true });
  });
  s.addNotes('Hasil cara jurnal: enam lokasi seri di nilai 0,2125. Penyebabnya, semua jarak di Tangsel masuk kelas 1–5 km, jadi kriteria jarak yang bobotnya 67% tidak membedakan. Padahal jaraknya beragam dari 1,2 sampai 4,56 km. Karena itu kami menambahkan TOPSIS.');

  // 8 ---------- TOPSIS hasil ----------
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Hasil' });
  s.addText('TOPSIS: Puspiptek BRIN di peringkat 1', { placeholder: 'title' });
  const ur = [...urut].reverse();
  const nm = i => Lk[i].nama.replace(' (Jl. Surya Kencana)', '').replace('Universitas Pamulang', 'Unpam').replace('Institut Teknologi Indonesia', 'Institut Teknologi Indonesia').replace(' Kota Tangerang Selatan', ' Tangsel').replace(' Syarif Hidayatullah Jakarta', ' Jakarta');
  s.addChart(pres.charts.BAR, [{ name: 'Nilai preferensi', labels: ur.map(nm), values: ur.map(i => +T.hasil[i].nilai.toFixed(4)) }], {
    x: 0.4, y: 1.1, w: 6.0, h: 4.05, barDir: 'bar', barGapWidthPct: 35,
    chartColors: ur.map(i => T.hasil[i].peringkat === 1 ? HEX.accent1 : T.hasil[i].peringkat <= 3 ? HEX.accent2 : 'B8C4D6'),
    showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0000', dataLabelFontSize: 9, dataLabelFontFace: '+mn-lt', dataLabelColor: HEX.dk1,
    catAxisLabelFontSize: 9, catAxisLabelFontFace: '+mn-lt', catAxisLabelColor: HEX.dk1, valAxisHidden: true, valAxisMaxVal: 1,
    valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false });
  const top = urut.slice(0, 3);
  top.forEach((i, k) => {
    const y = 1.2 + k * 1.3;
    card(s, 6.75, y, 2.75, 1.1, k === 0 ? C.accent1 : C.background2, 'Peringkat ' + (k + 1));
    tb(s, '#' + (k + 1), { x: 6.9, y: y + 0.15, w: 0.6, h: 0.8, fontSize: 26, bold: true, color: k === 0 ? C.text2 : C.accent2, fontFace: 'Cambria', valign: 'middle' });
    tb(s, [{ text: nm(i).replace('Kawasan ', ''), options: { bold: true, breakLine: true } }, { text: f4(Lk[i].jarak_km, 2) + ' km · C = ' + f4(T.hasil[i].nilai), options: { fontSize: 11 } }], { x: 7.5, y: y + 0.1, w: 1.95, h: 0.9, fontSize: 14, color: C.text2, valign: 'middle' });
  });
  s.addNotes('Dengan TOPSIS dan nilai asli, peringkat 1 adalah Kawasan Puspiptek BRIN dengan nilai 0,8522, disusul ITI 0,8469 dan Pasar Jengkol 0,6816. Ketiganya di Setu dan Serpong selatan, paling jauh dari SPKLU. Peringkat terbawah Bintaro Xchange dan UIN, karena di sana sudah ada SPKLU.');

  // 9 ---------- Perbandingan + sensitivitas ----------
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Hasil' });
  s.addText('Rekomendasi stabil selama bobot jarak ≥ 0,4', { placeholder: 'title' });
  const warna = { 'Kawasan Puspiptek BRIN': [C.accent1, C.text2], 'Ocean Park BSD': [C.accent2, C.background1], 'Stasiun Rawa Buntu': [C.accent3, C.background1], 'Institut Teknologi Indonesia': [C.accent4, C.background1] };
  const singkat = t => t.replace('Kawasan ', '').replace(' BRIN', '').replace('Institut Teknologi Indonesia', 'ITI').replace('Stasiun ', 'St. ').replace(' BSD', '');
  const shd = [{ text: 'Bobot →', options: { bold: true, color: C.background1, fill: { color: C.text2 } } }, ...H.sens[0].baris.map(r => ({ text: f4(r.w, 1), options: { bold: true, color: C.background1, fill: { color: C.text2 }, align: 'center' } }))];
  const srows = H.sens.map(sx => [{ text: sx.kriteria.replace(' ke SPKLU terdekat', ''), options: { bold: true, fill: { color: C.background2 } } },
    ...sx.baris.map(r => { const [bg, fg] = warna[r.terbaik] || [C.background2, C.text1]; return { text: singkat(r.terbaik), options: { fill: { color: bg }, color: fg, align: 'center', fontSize: 9 } }; })]);
  s.addTable([shd, ...srows], { x: 0.5, y: 1.2, w: 9, colW: [1.35, ...Array(9).fill(0.85)], rowH: 0.42, fontSize: 11, color: C.text1, valign: 'middle', border: { type: 'solid', pt: 1, color: 'FFFFFF' }, fontFace: 'Calibri' });
  const poin = [['FaCheckCircle', 'Bobot jarak 0,67', 'Puspiptek tetap juara untuk bobot jarak 0,4 sampai 0,9'], ['FaExchangeAlt', 'Jika parkir ≥ 0,4', 'Juara pindah ke Ocean Park BSD (parkir 20.255 m²)'], ['FaProjectDiagram', 'Spearman = ' + f4(H.rs, 3), 'Korelasi lemah: TOPSIS mengurai 6 lokasi yang seri']];
  for (let i = 0; i < 3; i++) {
    const x = 0.5 + i * 3.05;
    card(s, x, 3.2, 2.85, 1.75, C.background2, poin[i][1]);
    await bulat(s, x + 0.2, 3.38, 0.55, poin[i][0]);
    tb(s, poin[i][1], { x: x + 0.9, y: 3.38, w: 1.85, h: 0.55, fontSize: 14, bold: true, color: C.text2, valign: 'middle' });
    tb(s, poin[i][2], { x: x + 0.2, y: 4.05, w: 2.5, h: 0.8, fontSize: 13 });
  }
  s.addNotes('Uji sensitivitas: bobot satu kriteria diubah dari 0,1 sampai 0,9. Puspiptek tetap juara selama bobot jarak minimal 0,4; bobot AHP-nya 0,67, jadi rekomendasi cukup stabil. Kalau luas parkir diberi bobot 0,4 ke atas, juaranya Ocean Park. Korelasi Spearman cara jurnal dan TOPSIS 0,205.');

  // 10 ---------- Aplikasi ----------
  pres.addSection({ title: 'Aplikasi' });
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Aplikasi' });
  s.addText('Aplikasi web SPK Lokasi SPKLU', { placeholder: 'title' });
  const sc = [['01_dashboard_crop.png', 'Dashboard: peta dan peringkat'], ['02_data_lokasi_crop.png', 'Data Lokasi: jarak dihitung otomatis'], ['03_bobot_ahp_crop.png', 'Bobot AHP: matriks dapat diubah'], ['05_hasil_sensitivitas_crop.png', 'Hasil, sensitivitas, cetak PDF']];
  sc.forEach(([f, cap], k) => {
    const x = 0.5 + (k % 2) * 4.6, y = 1.1 + Math.floor(k / 2) * 2.05;
    s.addImage({ path: G(f), x, y, w: 2.6, h: 1.625, objectName: cap, shadow: shadow() });
    tb(s, cap, { x: x + 2.75, y: y + 0.35, w: 1.6, h: 1.0, fontSize: 13, bold: true, color: C.text2, valign: 'middle' });
  });
  s.addNotes('Demo aplikasi: Dashboard menampilkan peta dan peringkat. Di Data Lokasi kita bisa menambah lokasi baru dan jaraknya dihitung otomatis. Bobot AHP bisa diubah dan CR dihitung ulang. Halaman Hasil menampilkan sensitivitas dan bisa dicetak ke PDF. Kode ada di GitHub.');

  // 11 ---------- Kesimpulan ----------
  pres.addSection({ title: 'Penutup' });
  s = pres.addSlide({ masterName: 'ISI', sectionTitle: 'Penutup' });
  s.addText('Kesimpulan dan saran', { placeholder: 'title' });
  const kes = [['FaMapPin', 'Rekomendasi', 'Kawasan Puspiptek BRIN, disusul ITI dan Pasar Jengkol: wilayah selatan yang paling jauh dari SPKLU'],
    ['FaLightbulb', 'Temuan metode', 'Skala sub-kriteria jurnal (Bali) terlalu kasar untuk Tangsel; TOPSIS dengan nilai asli lebih tepat'],
    ['FaClipboardCheck', 'Saran', 'Verifikasi luas parkir lima lokasi, pakai jarak tempuh jalan, dan susun ulang AHP dengan pemangku kepentingan']];
  for (let i = 0; i < 3; i++) {
    const y = 1.2 + i * 1.3;
    card(s, 0.5, y, 9, 1.1, i === 0 ? C.accent1 : C.background2, kes[i][1]);
    await bulat(s, 0.7, y + 0.2, 0.7, kes[i][0], i === 0 ? C.text2 : C.accent1, i === 0 ? HEX.accent1 : HEX.dk2);
    tb(s, kes[i][1], { x: 1.65, y: y + 0.12, w: 2.0, h: 0.86, fontSize: 18, bold: true, color: C.text2, fontFace: 'Cambria', valign: 'middle' });
    tb(s, kes[i][2], { x: 3.7, y: y + 0.12, w: 5.6, h: 0.86, fontSize: 15, color: C.text2, valign: 'middle' });
  }
  s.addNotes('Kesimpulan: lokasi yang direkomendasikan Kawasan Puspiptek BRIN. Secara metode, skala jurnal Bali terlalu kasar untuk Tangsel, jadi TOPSIS dengan nilai asli lebih tepat. Saran: cek lapangan luas parkir lima lokasi, gunakan jarak tempuh jalan, dan susun AHP bersama pemangku kepentingan setempat.');

  // 12 ---------- Terima kasih ----------
  s = pres.addSlide({ masterName: 'JUDUL_GELAP', sectionTitle: 'Penutup' });
  s.addText('Terima kasih', { placeholder: 'title' });
  s.addText('Sesi tanya jawab', { placeholder: 'body' });
  await bulat(s, 0.5, 3.95, 0.5, 'FaGithub');
  tb(s, 'github.com/solehhudinthaib-source/SPK_Lokasi_SPKLU_Tangsel', { x: 1.15, y: 3.95, w: 6, h: 0.5, fontSize: 14, color: C.background1, valign: 'middle', hyperlink: { url: 'https://github.com/solehhudinthaib-source/SPK_Lokasi_SPKLU_Tangsel' } });
  s.addImage({ path: G('logo_unpam.png'), x: 7.45, y: 1.6, w: 1.6, h: 1.6, objectName: 'Logo Unpam' });
  tb(s, 'Sumber: Krisnayani dkk. (2025); Lesmana & Gunarta (2025); Google Maps; © OpenStreetMap contributors', { x: 0.5, y: 4.85, w: 9, h: 0.35, fontSize: 10, color: C.accent5 });
  s.addNotes('Penutup: terima kasih, lalu buka sesi tanya jawab. Kode aplikasi, manual book, dan perhitungan manual tersedia di GitHub kelompok.');

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('OK', OUT);
})().catch(e => { console.error(e); process.exit(1); });
