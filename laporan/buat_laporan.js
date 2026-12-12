// Laporan Project SPK Lokasi SPKLU – Kelompok 1 (format template laporan user)
const L = require('../dokumen/lib');
const { D, fs, path, ROOT, H, ANGGOTA, p, b, it, h1, h2, h3, eq, li, newNum, table, img, f, ribu, sampul, buatDokumen, AlignmentType, Paragraph, TextRun } = L;

const OUT = path.join(ROOT, 'Laporan_Project_SPK_SPKLU_Kelompok1.docx');
const GL = n => path.join(__dirname, 'gambar', n);
const SS = n => path.join(ROOT, 'presentasi', 'gambar', n + '_crop.png');
const Lk = H.lokasi, A = H.ahp, T = H.topsis, J = H.jurnal, w = A.bobot, n = Lk.length;
const alt = i => 'A' + (i + 1);
const KR = ['C1', 'C2', 'C3'];
const frac = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : '1/' + Math.round(1 / v);
const urut = [...T.hasil.keys()].sort((a, c) => T.hasil[a].peringkat - T.hasil[c].peringkat);
const seri = J.filter(h => h.peringkat === 1);
const nm = s => s.replace(' (Jl. Surya Kencana)', '');
const W = 560;
const nA = newNum(), nB = newNum(), nC = newNum(), nD = newNum(), nE = newNum(), nF = newNum(), nG = newNum();
const pb = () => new Paragraph({ pageBreakBefore: true, children: [] });
const judulTengah = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: t, bold: true, size: 30 })] });

const REF = [
  'Google. (2026). Google Maps – hasil pencarian "SPKLU" dan "stasiun pengisian kendaraan listrik" wilayah Tangerang Selatan. Diakses 10 Desember 2026.',
  'Hwang, C. L., & Yoon, K. (1981). Multiple Attribute Decision Making: Methods and Applications. Berlin: Springer-Verlag.',
  'Krisnayani, N. M. G. A., Kumara, I N. S., Setiawan, I N., Ariastina, W. G., Sukerayasa, I W., Giriantari, I. A. D., & Santiari, D. A. S. (2025). Perancangan SPKLU sepeda motor listrik dan pemilihan lokasi pemasangan di Bali Selatan. Jurnal SPEKTRUM, 12(4).',
  'Kusumadewi, S., Hartati, S., Harjoko, A., & Wardoyo, R. (2006). Fuzzy Multi-Attribute Decision Making (Fuzzy MADM). Yogyakarta: Graha Ilmu.',
  'Lesmana, A. S., & Gunarta, I K. (2025). Analisis pemilihan lokasi Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) di DKI Jakarta menggunakan Geographic Information System dan Analythical Hierarchy Process. Jurnal Impresi Indonesia, 4(12). https://doi.org/10.58344/jii.v4i12.7258',
  'OpenStreetMap contributors. (2026). Data area parkir (amenity=parking) wilayah Tangerang Selatan melalui Overpass API. Diakses 10 Desember 2026.',
  'Saaty, T. L. (1980). The Analytic Hierarchy Process. New York: McGraw-Hill.',
  'Sinnott, R. W. (1984). Virtues of the haversine. Sky and Telescope, 68(2), 159.',
  'Spearman, C. (1904). The proof and measurement of association between two things. American Journal of Psychology, 15(1), 72–101.',
  'Turban, E., Aronson, J. E., & Liang, T. P. (2005). Decision Support Systems and Intelligent Systems (7th ed.). Upper Saddle River: Pearson Prentice Hall.',
];

const isi = [
  // ---------- Kata pengantar & daftar isi ----------
  judulTengah('KATA PENGANTAR'),
  p('Puji syukur kami panjatkan ke hadirat Tuhan Yang Maha Esa karena atas rahmat-Nya kami dapat menyelesaikan laporan project mata kuliah Sistem Pengambil Keputusan yang berjudul "Sistem Pendukung Keputusan Pemilihan Lokasi Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) di Kota Tangerang Selatan Menggunakan Metode AHP dan TOPSIS".'),
  p('Laporan ini disusun sebagai tugas kelompok dengan ketentuan metode bebas, data bersumber dari jurnal, dan disertai aplikasi. Kami berterima kasih kepada Bapak Ahmad Fauzi, M.Kom. selaku dosen pengampu atas bimbingan selama perkuliahan, serta kepada semua pihak yang telah membantu.'),
  p('Kami menyadari laporan ini masih memiliki kekurangan, terutama pada data yang sebagian masih berupa estimasi. Kritik dan saran yang membangun sangat kami harapkan. Semoga laporan ini bermanfaat bagi pembaca.'),
  new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 240 }, children: [new TextRun('Tangerang Selatan, Desember 2026')] }),
  new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Kelompok 1', bold: true })] }),
  pb(),
  judulTengah('DAFTAR ISI'),
  new D.TableOfContents('Daftar Isi', { hyperlink: true, headingStyleRange: '1-2' }),

  // ---------- 1 ----------
  h1('1. Pendahuluan', true),
  h2('1.1 Latar Belakang'),
  p('Penggunaan kendaraan listrik di Indonesia terus bertambah seiring dorongan pemerintah untuk mengurangi emisi dan ketergantungan pada bahan bakar minyak. Agar kendaraan listrik nyaman digunakan, ketersediaan Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) yang mudah dijangkau menjadi syarat penting. Masalahnya, persebaran SPKLU cenderung mengikuti kawasan komersial yang sudah ramai, sehingga wilayah lain tertinggal.'),
  p(['Kondisi ini juga terlihat di Kota Tangerang Selatan. Hasil penelusuran Google Maps pada 10 Desember 2026 menemukan ', b(`${H.nspklu} titik SPKLU`), ' di Tangerang Selatan dan sekitarnya. Sebagian besar berkumpul di kawasan BSD, Bintaro, dan Ciputat, sedangkan wilayah selatan seperti Setu masih jarang. Penentuan lokasi SPKLU baru melibatkan beberapa pertimbangan sekaligus, seperti jarak ke SPKLU yang sudah ada, ketersediaan lahan parkir, dan jenis tempat. Karena itu masalah ini cocok diselesaikan dengan Sistem Pendukung Keputusan (SPK) multikriteria.']),
  p(['Krisnayani dkk. (2025) memilih lokasi SPKLU di Bali Selatan memakai metode AHP dengan tiga kriteria: jarak ke SPKLU yang sudah ada, luas parkir, dan jenis gedung. Kelompok kami menerapkan ', b('kriteria, skala sub-kriteria, dan matriks AHP dari jurnal tersebut'), ' pada calon lokasi di Tangerang Selatan, lalu menambahkan metode ', b('TOPSIS'), ' untuk perangkingan dengan nilai asli. Hasilnya diwujudkan dalam aplikasi web agar dapat dipakai dan diperbarui dengan mudah.']),
  h2('1.2 Rumusan Masalah'),
  nA('Bagaimana menentukan bobot kriteria pemilihan lokasi SPKLU secara konsisten?'),
  nA('Bagaimana merangking calon lokasi SPKLU di Tangerang Selatan berdasarkan kriteria tersebut?'),
  nA('Seberapa stabil hasil rekomendasi jika bobot kriteria diubah?'),
  nA('Bagaimana membangun aplikasi SPK yang dapat menampilkan proses dan hasil perhitungan secara transparan?'),
  h2('1.3 Tujuan'),
  nB('Menghitung bobot kriteria dengan AHP dan menguji konsistensinya.'),
  nB('Menghasilkan peringkat calon lokasi SPKLU dengan cara rating sub-kriteria jurnal dan dengan TOPSIS.'),
  nB('Menguji kestabilan rekomendasi melalui uji sensitivitas bobot.'),
  nB('Membangun aplikasi web SPK pemilihan lokasi SPKLU yang dilengkapi peta.'),
  h2('1.4 Manfaat'),
  li([b('Bagi PLN atau mitra investor SPKLU: '), 'sebagai bahan pertimbangan awal untuk memilih lokasi yang perlu disurvei.']),
  li([b('Bagi pemerintah kota: '), 'gambaran wilayah yang masih kekurangan SPKLU untuk perencanaan infrastruktur.']),
  li([b('Bagi mahasiswa: '), 'penerapan nyata metode AHP dan TOPSIS pada masalah lokasi.']),
  h2('1.5 Batasan Masalah'),
  li(`Alternatif terdiri atas ${n} calon lokasi di Kota Tangerang Selatan yang dipilih kelompok.`),
  li('Kriteria dan bobot mengikuti Krisnayani dkk. (2025): jarak ke SPKLU terdekat, luas parkir, dan jenis gedung.'),
  li('Data SPKLU yang sudah ada diambil dari Google Maps pada 10 Desember 2026.'),
  li('Jarak dihitung sebagai jarak garis lurus (haversine), bukan jarak tempuh jalan.'),
  li('Luas parkir diambil dari OpenStreetMap; lima lokasi masih berupa estimasi citra satelit.'),

  // ---------- 2 ----------
  h1('2. Landasan Teori', true),
  h2('2.1 Sistem Pendukung Keputusan'),
  p('Sistem Pendukung Keputusan (SPK) adalah sistem berbasis komputer yang membantu pengambil keputusan menyelesaikan masalah semi-terstruktur dengan memanfaatkan data dan model (Turban dkk., 2005). Berbeda dengan sistem informasi biasa yang menghasilkan laporan, SPK menghasilkan rekomendasi, misalnya peringkat alternatif. Komponen utamanya adalah alternatif (pilihan yang dinilai), kriteria (ukuran penilaian, bertipe benefit atau cost), dan bobot (tingkat kepentingan kriteria). Hasil SPK diposisikan sebagai rekomendasi; keputusan akhir tetap berada pada manusia.'),
  h2('2.2 Stasiun Pengisian Kendaraan Listrik Umum (SPKLU)'),
  p('SPKLU adalah fasilitas pengisian daya baterai kendaraan listrik yang dapat digunakan masyarakat umum. Lokasi SPKLU yang baik harus mudah dijangkau, memiliki ruang parkir untuk unit pengisian dan antrean, serta berada di tempat yang nyaman bagi pengguna selama menunggu pengisian. Krisnayani dkk. (2025) juga menekankan pemerataan, yaitu memprioritaskan lokasi yang jauh dari SPKLU yang sudah ada.'),
  h2('2.3 Analytic Hierarchy Process (AHP)'),
  p('AHP dikembangkan oleh Saaty (1980) untuk menentukan bobot melalui perbandingan berpasangan dengan skala 1–9. Langkahnya:'),
  nC('Menyusun matriks perbandingan berpasangan A, dengan a_{ji} = 1 / a_{ij}.'),
  nC('Menormalisasi matriks dengan membagi setiap elemen dengan jumlah kolomnya.'),
  nC('Menghitung bobot sebagai rata-rata setiap baris matriks ternormalisasi.'),
  nC('Menguji konsistensi dengan rumus berikut. Penilaian konsisten jika CR < 0,10; nilai RI untuk n = 3 adalah 0,58.'),
  eq('λ_{maks} = (1/n) Σ (A·w)_{i} / w_{i}      CI = (λ_{maks} − n) / (n − 1)      CR = CI / RI'),
  h2('2.4 TOPSIS'),
  p('TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) dikembangkan oleh Hwang dan Yoon (1981). Prinsipnya, alternatif terbaik adalah yang paling dekat dengan solusi ideal positif dan paling jauh dari solusi ideal negatif. Langkahnya:'),
  nD('Normalisasi vektor: r_{ij} = x_{ij} / √(Σ_{i} x_{ij}²).'),
  nD('Normalisasi terbobot: y_{ij} = w_{j} × r_{ij}.'),
  nD('Solusi ideal positif A⁺ (nilai terbaik setiap kriteria) dan negatif A⁻ (nilai terburuk). Untuk kriteria benefit, A⁺ = maks dan A⁻ = min.'),
  nD('Jarak ke solusi ideal: D_{i}⁺ = √Σ(y_{ij} − A_{j}⁺)² dan D_{i}⁻ = √Σ(y_{ij} − A_{j}⁻)².'),
  nD('Nilai preferensi C_{i} = D_{i}⁻ / (D_{i}⁺ + D_{i}⁻). Nilai C_{i} terbesar adalah alternatif terbaik.'),
  h2('2.5 Rumus Haversine'),
  p('Jarak garis lurus antara dua titik koordinat di permukaan bumi dihitung dengan rumus haversine (Sinnott, 1984), dengan φ lintang, λ bujur, dan R jari-jari bumi (±6.371 km):'),
  eq('d = 2R × arcsin √[ sin²(Δφ/2) + cos φ_{1} cos φ_{2} sin²(Δλ/2) ]'),
  h2('2.6 Korelasi Spearman dan Uji Sensitivitas'),
  p('Korelasi peringkat Spearman (Spearman, 1904) dipakai untuk mengukur kemiripan dua urutan peringkat: r_{s} = 1 − 6Σd² / (n(n² − 1)), dengan d selisih peringkat. Nilai mendekati 1 berarti kedua urutan sangat mirip. Uji sensitivitas dilakukan dengan mengubah bobot satu kriteria dari 0,1 sampai 0,9, sedangkan bobot kriteria lain disesuaikan secara proporsional agar jumlahnya tetap 1.'),
  h2('2.7 Penelitian Terdahulu'),
  ...table(['Peneliti', 'Lokasi', 'Metode', 'Kriteria / hasil utama'], [
    ['Krisnayani dkk. (2025)', 'Bali Selatan', 'AHP + rating sub-kriteria', 'Jarak ke SPKLU (0,67), jenis gedung (0,24), luas parkir (0,09); CR 0,0068. Tiga lokasi teratas: Sangeh Monkey Forest, Sentral Parkir Kuta, Lippo Plaza Sunset'],
    ['Lesmana & Gunarta (2025)', 'DKI Jakarta', 'AHP + GIS', 'Aksesibilitas (20,66%), regulasi (19,54%), lahan (17,11%), lingkungan (10,49%), dan kriteria lain; CR 0,0073'],
    ['Project ini', 'Tangerang Selatan', 'AHP + rating jurnal + TOPSIS', 'Model Krisnayani dkk. diterapkan pada 15 calon lokasi, ditambah TOPSIS dan uji sensitivitas'],
  ], [2000, 1400, 1700, 3926], 'Penelitian terdahulu', { left: [0, 3] }),

  // ---------- 3 ----------
  h1('3. Metodologi', true),
  h2('3.1 Tahapan Pengerjaan'),
  ...img(GL('alur_penelitian.png'), W, 'Tahapan pengerjaan project'),
  nE([b('Identifikasi masalah dan studi literatur: '), 'mencari jurnal pemilihan lokasi SPKLU. Jurnal yang ditemukan tidak memuat tabel alternatif lengkap, sehingga model diambil dari jurnal dan data diukur sendiri.']),
  nE([b('Pengumpulan data: '), 'koordinat SPKLU dan calon lokasi dari Google Maps, luas parkir dari poligon OpenStreetMap.']),
  nE([b('Pembobotan AHP: '), 'memakai matriks perbandingan dari jurnal.']),
  nE([b('Perangkingan: '), 'cara rating sub-kriteria jurnal dan TOPSIS.']),
  nE([b('Uji sensitivitas dan perbandingan: '), 'mengubah bobot 0,1–0,9 dan menghitung korelasi Spearman.']),
  nE([b('Implementasi aplikasi: '), 'aplikasi web Flask dengan peta Leaflet.']),
  nE([b('Pengujian dan kesimpulan: '), 'mencocokkan hasil aplikasi dengan perhitungan manual dan hitung ulang independen.']),
  h2('3.2 Sumber dan Cara Pengumpulan Data'),
  ...table(['Data', 'Sumber', 'Cara memperoleh'], [
    ['Kriteria, sub-kriteria, matriks AHP', 'Krisnayani dkk. (2025)', 'Studi literatur (Tabel 1 dan Tabel 4 jurnal)'],
    [`Lokasi ${H.nspklu} SPKLU yang sudah ada`, 'Google Maps', 'Pencarian "SPKLU" dan "stasiun pengisian kendaraan listrik", koordinat diambil dari setiap titik (10 Des 2026)'],
    [`Koordinat ${n} calon lokasi`, 'Google Maps / Nominatim', 'Pencarian nama tempat'],
    ['Jarak ke SPKLU terdekat (C1)', 'Perhitungan', 'Rumus haversine ke setiap SPKLU, diambil yang terkecil'],
    ['Luas parkir (C2)', 'OpenStreetMap', 'Luas poligon amenity=parking melalui Overpass API; 5 lokasi tanpa poligon diestimasi dari citra satelit Esri'],
    ['Jenis gedung (C3)', 'Pengamatan', 'Dikelompokkan ke lima kategori jurnal'],
  ], [2500, 1900, 4626], 'Sumber data', { left: [0, 1, 2] }),
  h2('3.3 Kriteria dan Sub-Kriteria'),
  ...table(['Kode', 'Kriteria', 'Satuan', 'Jenis', 'Alasan'], [
    ['C1', 'Jarak ke SPKLU terdekat', 'km', 'Benefit', 'Pemerataan: makin jauh dari SPKLU lama makin diprioritaskan'],
    ['C2', 'Luas parkir', 'm²', 'Benefit', 'Ruang untuk unit SPKLU dan antrean'],
    ['C3', 'Jenis gedung', 'kategori', 'Benefit', 'Kenyamanan pengguna selama pengisian'],
  ], [700, 2300, 900, 1000, 4126], 'Kriteria penilaian', { left: [1, 4] }),
  ...table(['Bobot sub', 'C1 Jarak', 'C2 Luas parkir', 'C3 Jenis gedung', 'Skor C3 (TOPSIS)'], [
    ['0,50', '> 15 km', '> 700 m²', 'Fasilitas Umum', '5'],
    ['0,26', '10 – 15 km', '500 – 700 m²', 'Tempat Perbelanjaan', '4'],
    ['0,13', '5 – 10 km', '300 – 500 m²', 'Tempat Rekreasi', '3'],
    ['0,07', '1 – 5 km', '100 – 300 m²', 'Tempat Makan', '2'],
    ['0,03', '< 1 km', '< 100 m²', 'Penginapan dan Rumah Sakit', '1'],
  ], [1300, 1700, 1900, 2526, 1600], 'Bobot sub-kriteria (Krisnayani dkk., 2025) dan skor jenis gedung untuk TOPSIS'),
  h2('3.4 Perancangan Aplikasi'),
  p('Aplikasi dibangun dengan Python (Flask) dan NumPy untuk perhitungan, template Jinja untuk tampilan, serta Leaflet dengan peta OpenStreetMap. Data disimpan dalam file JSON sehingga aplikasi tidak memerlukan server basis data. Struktur aplikasi:'),
  li([b('core/engine.py: '), 'fungsi haversine, AHP, rating sub-kriteria jurnal, TOPSIS, Spearman, dan uji sensitivitas.']),
  li([b('app.py: '), 'rute halaman Dashboard, Data Lokasi (tambah, ubah, hapus, kembalikan data awal), Bobot AHP, Perhitungan, Hasil & Sensitivitas, dan Tentang.']),
  li([b('data/data_awal.json: '), `${n} calon lokasi, ${H.nspklu} SPKLU, dan matriks AHP awal.`]),
  p('Setiap kali calon lokasi ditambah atau diubah, aplikasi menghitung ulang jarak ke SPKLU terdekat secara otomatis, lalu memperbarui seluruh peringkat.'),

  // ---------- 4 ----------
  h1('4. Hasil dan Pembahasan', true),
  h2('4.1 Data Calon Lokasi'),
  ...img(GL('peta.png'), 430, 'Persebaran SPKLU yang sudah ada (merah) dan calon lokasi (biru; kuning = peringkat 1)'),
  ...table(['Alt', 'Lokasi', 'Kecamatan', 'Jenis gedung', 'C1 (km)', 'C2 (m²)'],
    Lk.map((l, i) => [alt(i), nm(l.nama), l.kecamatan, l.jenis_gedung, f(l.jarak_km, 2), ribu(l.parkir_m2) + (l.sumber_parkir.includes('Estimasi') ? '*' : '')]),
    [550, 3000, 1150, 2200, 900, 1226], 'Data calon lokasi SPKLU', { left: [1], size: 17 }),
  p([it('* Estimasi luas parkir dari citra satelit, perlu diverifikasi di lapangan.')]),
  p(['Seluruh calon lokasi berjarak kurang dari 5 km dari SPKLU terdekat; jarak terjauh adalah Kawasan Puspiptek BRIN (4,56 km). Dua lokasi, yaitu Bintaro Jaya Xchange Mall dan UIN Syarif Hidayatullah, sengaja dimasukkan sebagai pembanding karena sudah memiliki SPKLU.']),
  h2('4.2 Pembobotan AHP'),
  ...table(['Kriteria', 'C1', 'C2', 'C3', 'Bobot (w)'], [
    ...A.A.map((r, i) => [KR[i], ...r.map(frac), f(w[i])]),
    ['Jumlah kolom', ...A.jumlah_kolom.map(v => f(v)), '1,0000'],
  ], [2400, 1600, 1600, 1600, 1826], 'Matriks perbandingan berpasangan dan bobot kriteria', { hl: [3] }),
  p(['Hasil uji konsistensi: λ_{maks} = ', f(A.lambda_maks), ', CI = ', f(A.CI, 5), ', RI = 0,58, sehingga ', b('CR = ' + f(A.CR)), ' < 0,10 (konsisten). Jarak menjadi kriteria terpenting (', f(w[0]), '), disusul jenis gedung (', f(w[2]), ') dan luas parkir (', f(w[1]), '). Jurnal menuliskan bobot 0,67; 0,09; 0,24 dan CR 0,0068 karena pembulatan dua desimal; keduanya sama-sama konsisten.']),
  h2('4.3 Perangkingan Cara Jurnal'),
  p(['Dengan cara jurnal, nilai setiap lokasi adalah V_{i} = Σ w_{j} × s_{ij}, dengan s_{ij} bobot sub-kriteria. Hasilnya, ', b(`${seri.length} lokasi mendapat nilai yang sama persis (${f(seri[0].total)})`), ': ', seri.map(h => nm(h.nama)).join(', '), '. Penyebabnya, semua jarak masuk kelas 1–5 km sehingga kriteria jarak yang bobotnya 67% tidak membedakan lokasi. Skala jarak jurnal dibuat untuk Bali Selatan (sampai lebih dari 15 km) dan terlalu kasar untuk wilayah Tangerang Selatan yang padat SPKLU.']),
  ...table(['Alt', 'Lokasi', 'Kelas C1', 'Kelas C2', 'V_{i}', 'Rank'],
    J.map((h, i) => [alt(i), nm(h.nama), h.kelas[0], h.kelas[1], f(h.total), h.peringkat]),
    [550, 3500, 1200, 1400, 1200, 1176], 'Hasil perangkingan cara jurnal', { left: [1], size: 17, hl: J.map((h, i) => h.peringkat === 1 ? i : -1).filter(x => x >= 0) }),
  h2('4.4 Perangkingan TOPSIS'),
  p(['TOPSIS memakai nilai asli setiap kriteria. Pembagi normalisasi vektor adalah ', f(T.pembagi[0]), ' (C1), ', f(T.pembagi[1]), ' (C2), dan ', f(T.pembagi[2]), ' (C3). Solusi ideal positif A⁺ = (', T.a_plus.map(v => f(v)).join('; '), ') dan negatif A⁻ = (', T.a_min.map(v => f(v)).join('; '), '). Rincian setiap langkah terdapat pada dokumen Perhitungan Manual.']),
  ...table(['Rank', 'Lokasi', 'D⁺', 'D⁻', 'C_{i}'],
    urut.map(i => [T.hasil[i].peringkat, nm(Lk[i].nama), f(T.hasil[i].d_plus), f(T.hasil[i].d_min), f(T.hasil[i].nilai)]),
    [800, 4226, 1300, 1300, 1400], 'Hasil perangkingan TOPSIS', { left: [1], size: 18, hl: [0] }),
  ...img(GL('grafik_topsis.png'), 500, 'Nilai preferensi TOPSIS setiap calon lokasi'),
  p(['Peringkat 1 adalah ', b(`${Lk[urut[0]].nama} (C = ${f(T.hasil[urut[0]].nilai)})`), `, disusul ${Lk[urut[1]].nama} (${f(T.hasil[urut[1]].nilai)}) dan ${Lk[urut[2]].nama} (${f(T.hasil[urut[2]].nilai)}). Ketiganya berada di wilayah Setu dan Serpong selatan, yaitu wilayah yang paling jauh dari SPKLU yang sudah ada. Peringkat terbawah adalah UIN Syarif Hidayatullah dan Bintaro Jaya Xchange Mall yang sudah memiliki SPKLU. Hasil ini sesuai dengan tujuan pemerataan.`]),
  h2('4.5 Perbandingan Cara Jurnal dan TOPSIS'),
  p(['Korelasi peringkat Spearman antara kedua cara adalah r_{s} = ', b(f(H.rs, 3)), ', tergolong lemah. Perbedaan terbesar ada pada enam lokasi yang seri di cara jurnal. TOPSIS membedakannya berdasarkan jarak sebenarnya: Puspiptek (4,56 km) dan ITI (4,35 km) naik ke posisi teratas, sedangkan Stasiun Rawa Buntu (1,33 km) dan Universitas Terbuka (1,20 km) turun. Kedua cara sepakat bahwa lokasi yang sudah memiliki SPKLU serta lokasi wisata atau rumah sakit kurang diprioritaskan.']),
  h2('4.6 Uji Sensitivitas'),
  ...table(['Kriteria diubah', ...H.sens[0].baris.map(r => f(r.w, 1))],
    H.sens.map(s => [s.kriteria.replace(' ke SPKLU terdekat', ''), ...s.baris.map(r => r.terbaik.replace('Kawasan ', '').replace('Institut Teknologi Indonesia', 'ITI').replace(' BRIN', '').replace('Stasiun ', 'St. '))]),
    [1450, ...Array(9).fill(842)], 'Lokasi peringkat 1 pada setiap skenario bobot', { size: 15 }),
  ...img(GL('grafik_sensitivitas.png'), 500, 'Perubahan nilai preferensi terhadap bobot kriteria jarak'),
  li(['Puspiptek tetap menjadi peringkat 1 selama bobot jarak minimal 0,4. Bobot AHP (', f(w[0]), ') berada jauh di atas batas itu, sehingga rekomendasi cukup stabil.']),
  li('Pada bobot jarak 0,3, Puspiptek dan ITI hampir sama dan ITI unggul tipis; pada bobot jarak 0,1–0,2, Stasiun Rawa Buntu yang parkirnya luas menjadi peringkat 1.'),
  li('Jika bobot luas parkir 0,4 atau lebih, peringkat 1 berpindah ke Ocean Park BSD (parkir 20.255 m²). Artinya rekomendasi bergantung pada keputusan bahwa pemerataan lebih penting daripada kapasitas parkir.'),
  h2('4.7 Implementasi Aplikasi'),
  p('Aplikasi web terdiri atas enam halaman. Bagian atas tampilan utama ditunjukkan pada gambar berikut; tampilan lengkap dan panduannya terdapat pada Manual Book.'),
  ...img(SS('01_dashboard'), W, 'Halaman Dashboard: peta dan peringkat TOPSIS'),
  ...img(SS('02_data_lokasi'), W, 'Halaman Data Lokasi: tambah, ubah, dan hapus calon lokasi'),
  ...img(SS('03_bobot_ahp'), W, 'Halaman Bobot AHP: matriks dapat diubah dan CR dihitung ulang'),
  ...img(SS('05_hasil_sensitivitas'), W, 'Halaman Hasil dan Sensitivitas'),
  h2('4.8 Pengujian'),
  p('Pengujian dilakukan dengan dua cara: pengujian fungsi aplikasi (black box) dan pengujian kebenaran perhitungan.'),
  ...table(['No', 'Skenario', 'Hasil yang diharapkan', 'Hasil'], [
    ['1', 'Membuka keenam halaman', 'Semua halaman tampil tanpa galat', 'Sesuai'],
    ['2', 'Menambah calon lokasi baru dengan koordinat valid', 'Lokasi tersimpan, jarak ke SPKLU terdekat dihitung otomatis', 'Sesuai'],
    ['3', 'Mengisi koordinat atau luas parkir dengan huruf', 'Data ditolak dengan pesan kesalahan', 'Sesuai'],
    ['4', 'Menghapus lokasi hingga tersisa 2', 'Penghapusan berikutnya ditolak', 'Sesuai'],
    ['5', 'Mengubah nilai perbandingan AHP', 'Bobot, CR, dan peringkat dihitung ulang', 'Sesuai'],
    ['6', 'Mengisi perbandingan AHP dengan 0', 'Data ditolak (harus > 0)', 'Sesuai'],
    ['7', 'Kembalikan data awal', 'Data dan matriks AHP kembali seperti semula', 'Sesuai'],
  ], [500, 3200, 4026, 1300], 'Pengujian fungsi aplikasi', { left: [1, 2] }),
  p(['Untuk kebenaran perhitungan, bobot AHP dicocokkan dengan nilai jurnal (0,67; 0,09; 0,24) dan hasil aplikasi dicocokkan dengan perhitungan manual. Kelompok juga menghitung ulang jarak, AHP, dan TOPSIS dengan program terpisah langsung dari data mentah. ', b('Selisih jarak terbesar 0,005 km dan selisih nilai TOPSIS terbesar 0,0013'), ', yang berasal dari pembulatan jarak dua desimal di aplikasi. Urutan peringkat teratas tetap sama.']),

  // ---------- 5 ----------
  h1('5. Penutup', true),
  h2('5.1 Kesimpulan'),
  nF(['Bobot AHP dari jurnal konsisten (CR = ', f(A.CR), ') dengan urutan kepentingan jarak (', f(w[0]), '), jenis gedung (', f(w[2]), '), dan luas parkir (', f(w[1]), ').']),
  nF([`Cara rating sub-kriteria jurnal menghasilkan ${seri.length} lokasi seri di peringkat 1, karena skala jarak jurnal tidak sesuai dengan kondisi Tangerang Selatan yang seluruh calon lokasinya berjarak kurang dari 5 km dari SPKLU.`]),
  nF(['TOPSIS dengan nilai asli merekomendasikan ', b(Lk[urut[0]].nama), ` (C = ${f(T.hasil[urut[0]].nilai)}), disusul ${Lk[urut[1]].nama} dan ${Lk[urut[2]].nama}, yaitu wilayah selatan yang paling jauh dari SPKLU yang sudah ada.`]),
  nF('Rekomendasi stabil selama bobot jarak minimal 0,4; jika luas parkir diberi bobot 0,4 atau lebih, rekomendasi berpindah ke Ocean Park BSD.'),
  nF('Aplikasi web berhasil dibangun dan lulus pengujian fungsi. Aplikasi menampilkan seluruh langkah perhitungan, menandai data estimasi, dan menyediakan uji sensitivitas sehingga hasilnya transparan.'),
  h2('5.2 Saran'),
  nG('Memverifikasi luas parkir lima lokasi yang masih estimasi melalui survei lapangan.'),
  nG('Mengganti jarak garis lurus dengan jarak tempuh jalan.'),
  nG('Menambah kriteria permintaan (jumlah kendaraan listrik, volume lalu lintas) dan kelayakan teknis (daya listrik PLN, biaya lahan).'),
  nG('Menyusun ulang bobot AHP bersama PLN, pemerintah kota, dan operator SPKLU di Tangerang Selatan.'),
  nG('Memperbarui data SPKLU secara berkala dan mempertimbangkan pemilihan beberapa lokasi sekaligus agar cakupan layanan lebih merata.'),
  p('Dengan keterbatasan tersebut, hasil sistem ini lebih tepat dipakai sebagai penyaring awal untuk menentukan lokasi yang perlu disurvei, bukan sebagai dasar tunggal keputusan pembangunan SPKLU.'),

  h1('Daftar Pustaka', true),
  ...REF.map(r => new Paragraph({ spacing: { after: 100 }, alignment: AlignmentType.JUSTIFIED, indent: { left: 500, hanging: 500 }, children: [new TextRun({ text: r, size: 22 })] })),

  h1('Lampiran', true),
  h2('Lampiran A. Pembagian Tugas Kelompok'),
  ...table(['No', 'Nama', 'NIM', 'Tugas'], [
    ['1', ANGGOTA[0][0], ANGGOTA[0][1], 'Analisis masalah, studi literatur, dan pemilihan calon lokasi'],
    ['2', ANGGOTA[1][0], ANGGOTA[1][1], 'Penyusunan kriteria dan pembobotan AHP'],
    ['3', ANGGOTA[2][0], ANGGOTA[2][1], 'Perhitungan manual cara jurnal dan TOPSIS'],
    ['4', ANGGOTA[3][0], ANGGOTA[3][1], 'Pengumpulan data jarak dan luas parkir, pengujian, dan uji sensitivitas'],
    ['5', ANGGOTA[4][0], ANGGOTA[4][1], 'Pembuatan aplikasi web, GitHub, manual book, dan presentasi'],
  ], [500, 2700, 1700, 4126], 'Pembagian tugas Kelompok 1', { left: [1, 3] }),
  h2('Lampiran B. Kode Sumber dan Dokumen Pendukung'),
  p(['Repositori GitHub: ', b('https://github.com/solehhudinthaib-source/SPK_Lokasi_SPKLU_Tangsel')], { align: AlignmentType.LEFT }),
  li('Perhitungan Manual SPK SPKLU (AHP dan TOPSIS) – berisi seluruh langkah perhitungan.'),
  li('Manual Book Aplikasi SPK SPKLU – panduan instalasi dan penggunaan aplikasi.'),
  li('CARA_MENJALANKAN_APLIKASI.txt – langkah singkat menjalankan dan menggunakan aplikasi.'),
];

const doc = buatDokumen('Laporan Project SPK Lokasi SPKLU', 'Laporan Project SPK Lokasi SPKLU – Kelompok 1',
  sampul('LAPORAN PROJECT', 'SISTEM PENDUKUNG KEPUTUSAN METODE AHP DAN TOPSIS', ['“Pemilihan Lokasi Stasiun Pengisian Kendaraan Listrik Umum', '(SPKLU) di Kota Tangerang Selatan”']), isi,
  { features: { updateFields: true } });
D.Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('OK', OUT); });
