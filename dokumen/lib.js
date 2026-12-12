// Helper dokumen bersama (format template laporan user: TNR 12, tabel biru, caption miring, sampul logo Unpam)
const fs = require('fs');
const path = require('path');
const D = require('docx');
const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, ImageRun, TabStopType,
  WidthType, ShadingType, BorderStyle, LevelFormat, Footer, PageNumber, VerticalAlign } = D;

const DIR = __dirname;
const ROOT = path.join(DIR, '..');
const H = JSON.parse(fs.readFileSync(path.join(DIR, 'hasil.json'), 'utf8'));
const ANGGOTA = [['Aida Salsabila', '231011450071'], ['Firli Ardiansyah', '231011450424'], ['Miranda Rahma Oktaviani', '231011401143'],
  ['Riyon Amisela', '231011450530'], ['Solehudin Thaib', '231011450099']];

const SR = (t, o = {}) => String(t).split(/(_\{[^}]*\}|\^\{[^}]*\})/).filter(x => x !== '').map(x =>
  x.startsWith('_{') ? new TextRun({ ...o, text: x.slice(2, -1), subScript: true }) :
  x.startsWith('^{') ? new TextRun({ ...o, text: x.slice(2, -1), superScript: true }) : new TextRun({ ...o, text: x }));
const runs = t => (Array.isArray(t) ? t : [t]).flatMap(x => typeof x === 'string' ? SR(x) : [x]);
const p = (t, o = {}) => new Paragraph({ spacing: { after: 120, line: 276 }, alignment: o.align || AlignmentType.JUSTIFIED, keepNext: !!o.keepNext, children: runs(t) });
const b = t => new TextRun({ text: t, bold: true });
const it = t => new TextRun({ text: t, italics: true });
const h1 = (t, brk = false) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: brk, children: [new TextRun(t)] });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, children: [new TextRun(t)] });
const h3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, keepNext: true, children: [new TextRun(t)] });
const eq = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 100 }, keepNext: true, children: SR(t, { font: 'Cambria Math', size: 23 }) });
const li = t => new Paragraph({ numbering: { reference: 'b', level: 0 }, spacing: { after: 60, line: 276 }, alignment: AlignmentType.JUSTIFIED, children: runs(t) });
let numRef = 0; const numLists = [];
const newNum = () => { const r = 'n' + (++numRef); numLists.push(r); return t => new Paragraph({ numbering: { reference: r, level: 0 }, spacing: { after: 70, line: 276 }, alignment: AlignmentType.JUSTIFIED, children: runs(t) }); };
const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const ctr = { tn: 0, gn: 0 };
function table(head, rows, w, title, o = {}) {
  const cell = (t, i, hd, hl, alt) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    borders: { top: bd, bottom: bd, left: bd, right: bd }, margins: { top: 30, bottom: 30, left: 70, right: 70 },
    shading: hd ? { type: ShadingType.CLEAR, fill: '5B9BD5' } : hl ? { type: ShadingType.CLEAR, fill: 'E2F3E6' } : (alt ? { type: ShadingType.CLEAR, fill: 'DEEAF6' } : undefined),
    children: String(t).split('\n').map(line => new Paragraph({ keepNext: rows.length <= 16, alignment: (o.left || []).includes(i) && !hd ? AlignmentType.LEFT : AlignmentType.CENTER,
      children: SR(line, { bold: hd || hl, size: o.size || 19 }) })) });
  const out = [];
  if (title) { ctr.tn++; out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 140, after: 60 }, keepNext: true, children: [new TextRun({ text: `Tabel ${ctr.tn}. ${title}`, italics: true, size: 21 })] })); }
  out.push(new Table({ width: { size: w.reduce((a, c) => a + c), type: WidthType.DXA }, columnWidths: w,
    rows: [new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, i, true)) }),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, i, false, (o.hl || []).includes(ri), ri % 2 === 0)) }))] }));
  out.push(new Paragraph({ spacing: { after: 100 }, children: [] }));
  return out;
}
function img(file, wpx, caption) {
  const buf = fs.readFileSync(file);
  const W = buf.readUInt32BE(16), Hh = buf.readUInt32BE(20);   // ukuran PNG
  const hpx = Math.round(wpx * Hh / W);
  ctr.gn++;
  return [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, keepNext: true, children: [new ImageRun({ type: 'png', data: buf, transformation: { width: wpx, height: hpx } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 160 }, children: [new TextRun({ text: `Gambar ${ctr.gn}. ${caption}`, italics: true, size: 21 })] })];
}
const f = (x, d = 4) => Number(x).toFixed(d).replace('.', ',');
const ribu = x => Math.round(x).toLocaleString('de-DE');   // 13.482

const cv = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 0 }, children: [new TextRun({ text: t, bold: o.bold, size: o.size || 24 })] });
const idRow = (a, c) => new Paragraph({ indent: { left: 2300 }, tabStops: [{ type: TabStopType.LEFT, position: 5300 }], spacing: { after: 30 },
  children: [new TextRun({ text: a }), new TextRun({ text: '\t' + c })] });
function sampul(judul, sub, kutip) {
  return [
    new Paragraph({ spacing: { before: 600 }, children: [] }),
    cv(judul, { bold: true, size: 30 }),
    cv(sub, { bold: true, size: 26, after: 60 }),
    ...kutip.map((k, i) => cv(k, { size: 26, after: i === kutip.length - 1 ? 380 : 0 })),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 340 }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(path.join(DIR, 'gambar', 'logo_unpam.png')), transformation: { width: 160, height: 160 } })] }),
    cv('Tugas Kelompok – KELOMPOK 1', { bold: true, size: 26, after: 60 }),
    cv('Mata Kuliah: Sistem Pengambil Keputusan', { after: 40 }),
    cv('Dosen Pengampu: AHMAD FAUZI, M.Kom.', { after: 220 }),
    cv('Disusun oleh:', { bold: true, after: 80 }),
    ...ANGGOTA.map(([n, nim]) => idRow(n, nim)),
    cv('Kelas 06TPLE003', { after: 500 }),
    cv('PROGRAM STUDI TEKNIK INFORMATIKA', { bold: true, size: 26 }),
    cv('FAKULTAS ILMU KOMPUTER', { bold: true, size: 26 }),
    cv('UNIVERSITAS PAMULANG', { bold: true, size: 26 }),
    cv('TAHUN 2026', { bold: true, size: 26 }),
  ];
}
function buatDokumen(judulDok, footerTeks, cover, isi, opsi = {}) {
  const page = { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } };
  return new Document({
    creator: 'Kelompok 1', title: judulDok, ...(opsi.features ? { features: opsi.features } : {}),
    styles: {
      default: { document: { run: { font: 'Times New Roman', size: 24 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Times New Roman', size: 30, bold: true, color: '000000' }, paragraph: { keepNext: true, keepLines: true, spacing: { before: 280, after: 140 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Times New Roman', size: 26, bold: true, color: '000000' }, paragraph: { keepNext: true, keepLines: true, spacing: { before: 200, after: 100 }, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Times New Roman', size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 2 } },
      ],
    },
    numbering: { config: [
      { reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 280 } } } }] },
      ...numLists.map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] })),
    ] },
    sections: [
      { properties: { page }, children: cover },
      { properties: { page: { ...page, pageNumbers: { start: 1 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: footerTeks + '  |  Halaman ', size: 18, color: '595959' }), new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '595959' })] })] }) },
        children: isi },
    ],
  });
}
const REF = [
  'Krisnayani, N. M. G. A., Kumara, I N. S., Setiawan, I N., Ariastina, W. G., Sukerayasa, I W., Giriantari, I. A. D., & Santiari, D. A. S. (2025). Perancangan SPKLU sepeda motor listrik dan pemilihan lokasi pemasangan di Bali Selatan. Jurnal SPEKTRUM, 12(4), 19–29.',
  'Lesmana, A. S., & Gunarta, I K. (2025). Analisis pemilihan lokasi Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) di DKI Jakarta menggunakan Geographic Information System dan Analythical Hierarchy Process. Jurnal Impresi Indonesia, 4(12). https://doi.org/10.58344/jii.v4i12.7258',
  'Saaty, T. L. (1980). The Analytic Hierarchy Process. New York: McGraw-Hill.',
  'Hwang, C. L., & Yoon, K. (1981). Multiple Attribute Decision Making: Methods and Applications. Berlin: Springer-Verlag.',
  'Google. (2026). Google Maps – hasil pencarian "SPKLU" dan "stasiun pengisian kendaraan listrik" wilayah Tangerang Selatan. Diakses 10 Desember 2026.',
  'OpenStreetMap contributors. (2026). Data poligon area parkir (amenity=parking) wilayah Tangerang Selatan melalui Overpass API. Diakses 10 Desember 2026.',
];
const refs = () => REF.map(r => new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.JUSTIFIED, indent: { left: 500, hanging: 500 }, children: [new TextRun({ text: r, size: 22 })] }));

module.exports = { D, fs, path, DIR, ROOT, H, ANGGOTA, SR, runs, p, b, it, h1, h2, h3, eq, li, newNum, table, img, f, ribu, sampul, buatDokumen, refs, AlignmentType, Paragraph, TextRun };
