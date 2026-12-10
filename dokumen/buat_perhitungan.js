const L = require('./lib');
const { fs, path, ROOT, H, p, b, it, h1, h2, h3, eq, li, newNum, table, f, ribu, sampul, buatDokumen, refs, AlignmentType } = L;

const OUT = path.join(ROOT, 'Perhitungan_Manual_SPK_SPKLU_AHP_TOPSIS_Kelompok1.docx');
const Lk = H.lokasi, A = H.ahp, T = H.topsis, J = H.jurnal, w = A.bobot;
const n = Lk.length;
const alt = i => 'A' + (i + 1);
const KR = ['C1', 'C2', 'C3'];
const frac = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : '1/' + Math.round(1 / v);
const SK = { 'Fasilitas Umum': 5, 'Tempat Perbelanjaan': 4, 'Tempat Rekreasi': 3, 'Tempat Makan': 2, 'Penginapan dan Rumah Sakit': 1 };
const urutT = [...T.hasil.keys()].sort((a, c) => T.hasil[a].peringkat - T.hasil[c].peringkat);
const iTop = urutT[0];
const seri = J.filter(h => h.peringkat === 1).length;
const nA = newNum(), nB = newNum(), nC = newNum();

// contoh hitung untuk alternatif terbaik
const X = T.X, R = T.R, Y = T.Y;
const ex = iTop;
const dPlusParts = [0, 1, 2].map(j => (Y[ex][j] - T.a_plus[j]) ** 2), dMinParts = [0, 1, 2].map(j => (Y[ex][j] - T.a_min[j]) ** 2);

const isi = [
  h1('1. Pendahuluan'),
  h2('1.1 Identitas Tugas'),
  ...table(['Keterangan', 'Isi'], [
    ['Mata kuliah', 'Sistem Pengambil Keputusan'],
    ['Jenis tugas', 'Project kelompok (Kelompok 1) – metode bebas, data dari jurnal, disertai aplikasi'],
    ['Judul', 'Sistem Pendukung Keputusan Pemilihan Lokasi SPKLU di Kota Tangerang Selatan Menggunakan Metode AHP dan TOPSIS'],
    ['Pengambil keputusan', 'Investor/mitra PLN yang akan membangun Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) baru'],
    ['Jurnal acuan', 'Krisnayani dkk. (2025), Jurnal SPEKTRUM 12(4): kriteria, skala sub-kriteria, dan matriks perbandingan AHP'],
    ['Alternatif', `${n} calon lokasi di Kota Tangerang Selatan (A1–A${n})`],
    ['Metode', 'AHP (bobot kriteria) → rating sub-kriteria cara jurnal dan TOPSIS (perangkingan) → uji sensitivitas'],
  ], [2400, 6626], 'Identitas tugas', { left: [0, 1] }),
  h2('1.2 Latar Belakang Singkat'),
  p(['Jumlah kendaraan listrik terus bertambah, tetapi persebaran SPKLU belum merata. Hasil penelusuran Google Maps (10 Desember 2026) menemukan ', b(`${H.nspklu} titik SPKLU`), ' di Tangerang Selatan dan sekitarnya. Sebagian besar titik itu menumpuk di kawasan BSD, Bintaro, dan Ciputat, sedangkan wilayah selatan seperti Setu masih jarang. Karena itu diperlukan alat bantu keputusan untuk menentukan lokasi SPKLU baru yang paling tepat.']),
  p(['Jurnal Krisnayani dkk. (2025) memilih lokasi SPKLU di Bali Selatan dengan AHP memakai tiga kriteria: jarak ke SPKLU yang sudah ada, luas parkir, dan jenis gedung. Kelompok kami memakai ', b('kriteria, skala sub-kriteria, dan matriks AHP dari jurnal tersebut'), ', lalu menerapkannya pada calon lokasi di Tangerang Selatan dengan cara pengukuran yang sama seperti di jurnal (Google Maps). Selain cara jurnal, kami menambahkan metode ', b('TOPSIS'), ' agar perangkingan memakai nilai asli setiap kriteria.']),

  h1('2. Data Penelitian'),
  h2('2.1 Kriteria dan Bobot Sub-Kriteria'),
  ...table(['Kode', 'Kriteria', 'Satuan', 'Jenis', 'Alasan (Krisnayani dkk., 2025)'], [
    ['C1', 'Jarak ke SPKLU terdekat', 'km', 'Benefit', 'Tujuan pemerataan: makin jauh dari SPKLU lama makin diprioritaskan'],
    ['C2', 'Luas parkir', 'm²', 'Benefit', 'Ruang untuk unit SPKLU dan antrean (PLN mensyaratkan minimal 42 m²)'],
    ['C3', 'Jenis gedung', 'kategori', 'Benefit', 'Kenyamanan pengguna yang datang hanya untuk mengisi daya'],
  ], [700, 2200, 900, 1000, 4226], 'Kriteria penilaian', { left: [1, 4] }),
  ...table(['Bobot sub', 'C1 Jarak', 'C2 Luas parkir', 'C3 Jenis gedung', 'Skor C3 untuk TOPSIS'], [
    ['0,50', '> 15 km', '> 700 m²', 'Fasilitas Umum', '5'],
    ['0,26', '10 – 15 km', '500 – 700 m²', 'Tempat Perbelanjaan', '4'],
    ['0,13', '5 – 10 km', '300 – 500 m²', 'Tempat Rekreasi', '3'],
    ['0,07', '1 – 5 km', '100 – 300 m²', 'Tempat Makan', '2'],
    ['0,03', '< 1 km', '< 100 m²', 'Penginapan dan Rumah Sakit', '1'],
  ], [1300, 1700, 1900, 2526, 1600], 'Bobot sub-kriteria (Tabel 4 jurnal) dan skor jenis gedung untuk TOPSIS'),
  p('Skor C3 untuk TOPSIS (1–5) disusun mengikuti urutan prioritas sub-kriteria jenis gedung pada jurnal, sehingga urutannya tetap sama dengan jurnal.'),
  h2('2.2 Data Calon Lokasi'),
  p(['Jarak (C1) adalah jarak garis lurus dari koordinat calon lokasi ke SPKLU terdekat, dihitung dengan rumus haversine dari koordinat Google Maps. Luas parkir (C2) diukur dari poligon area parkir OpenStreetMap. Untuk lokasi yang belum memiliki poligon parkir, luasnya diestimasi dari citra satelit (ditandai ', b('*'), ').']),
  ...table(['Alt', 'Lokasi', 'Kecamatan', 'Jenis gedung (C3)', 'C1 (km)', 'C2 (m²)', 'SPKLU terdekat'],
    Lk.map((l, i) => [alt(i), l.nama, l.kecamatan, l.jenis_gedung, f(l.jarak_km, 2), ribu(l.parkir_m2) + (l.sumber_parkir.includes('Estimasi') ? '*' : ''), l.spklu_terdekat]),
    [550, 2300, 1100, 1500, 750, 850, 1976], 'Data calon lokasi SPKLU di Kota Tangerang Selatan', { left: [1, 6], size: 17 }),
  p([it('* Estimasi dari citra satelit (Esri World Imagery). Nilai ini perlu diverifikasi dengan survei lapangan.')]),

  h1('3. Pembobotan Kriteria dengan AHP'),
  h2('3.1 Matriks Perbandingan Berpasangan'),
  p('Matriks perbandingan diambil dari Tabel 1 jurnal. Jarak dinilai 7 kali lebih penting daripada luas parkir dan 3 kali lebih penting daripada jenis gedung. Jenis gedung dinilai 3 kali lebih penting daripada luas parkir.'),
  ...table(['Kriteria', 'C1', 'C2', 'C3'], [
    ...A.A.map((r, i) => [KR[i], ...r.map(frac)]),
    ['Jumlah kolom', ...A.jumlah_kolom.map(v => f(v))],
  ], [2600, 2142, 2142, 2142], 'Matriks perbandingan berpasangan kriteria', { hl: [3] }),
  h2('3.2 Normalisasi Matriks dan Bobot Prioritas'),
  eq('a_{ij}\' = a_{ij} / Σ_{i} a_{ij}          w_{i} = (1/n) × Σ_{j} a_{ij}\''),
  p(['Contoh: a_{11}\' = 1 / ', f(A.jumlah_kolom[0]), ' = ', f(A.N[0][0]), '; bobot C1 = (', A.N[0].map(v => f(v)).join(' + '), ') / 3 = ', b(f(w[0])), '.']),
  ...table(['Kriteria', 'C1', 'C2', 'C3', 'Jumlah', 'Bobot (w)'],
    A.N.map((r, i) => [KR[i], ...r.map(v => f(v)), f(r.reduce((a, c) => a + c)), f(w[i])]),
    [1600, 1400, 1400, 1400, 1500, 1726], 'Normalisasi matriks dan bobot prioritas'),
  h2('3.3 Uji Konsistensi'),
  eq('λ_{maks} = (1/n) × Σ (A·w)_{i} / w_{i}        CI = (λ_{maks} − n) / (n − 1)        CR = CI / RI'),
  ...table(['Kriteria', '(A·w)_{i}', 'w_{i}', '(A·w)_{i} / w_{i}'],
    [0, 1, 2].map(i => [KR[i], f(A.Aw[i]), f(w[i]), f(A.Aw[i] / w[i])]), [2400, 2200, 2200, 2226], 'Perhitungan λ maksimum'),
  p(['Contoh (A·w)_{1} = 1 × ', f(w[0]), ' + 7 × ', f(w[1]), ' + 3 × ', f(w[2]), ' = ', f(A.Aw[0]), '.']),
  p(['λ_{maks} = ', b(f(A.lambda_maks)), '; CI = (', f(A.lambda_maks), ' − 3) / 2 = ', b(f(A.CI, 5)), '; RI (n = 3) = 0,58; CR = ', f(A.CI, 5), ' / 0,58 = ', b(f(A.CR)), '. Karena CR < 0,10, penilaian ', b('konsisten'), ' dan bobot dapat dipakai.']),
  p(['Jurnal menuliskan bobot 0,67; 0,09; 0,24 dan CR = 0,0068 karena pembulatan dua desimal pada setiap langkah. Perhitungan ini tidak membulatkan nilai tengah, sehingga CR = ', f(A.CR), '. Keduanya menyatakan matriks konsisten. Jurnal juga menuliskan batas CR "1"; batas yang benar menurut Saaty adalah 0,10, dan matriks ini tetap memenuhinya.']),

  h1('4. Perangkingan Cara Jurnal (Rating Sub-Kriteria)'),
  p('Pada cara jurnal, setiap nilai kriteria dikelompokkan ke sub-kriteria, lalu dihitung:'),
  eq('V_{i} = Σ_{j} w_{j} × s_{ij}'),
  p(['dengan s_{ij} = bobot sub-kriteria (Tabel 3). Contoh A7 (Kawasan Puspiptek): jarak 4,56 km masuk kelas 1–5 km (0,07), parkir 1.155 m² masuk kelas > 700 m² (0,50), Fasilitas Umum (0,50). V = ', f(w[0]), ' × 0,07 + ', f(w[1]), ' × 0,50 + ', f(w[2]), ' × 0,50 = ', b(f(J[6].total)), '.']),
  ...table(['Alt', 'Lokasi', 'Kelas C1', 'Kelas C2', 's_{1}', 's_{2}', 's_{3}', 'V_{i}', 'Rank'],
    J.map((h, i) => [alt(i), h.nama, h.kelas[0], h.kelas[1], f(h.sub[0], 2), f(h.sub[1], 2), f(h.sub[2], 2), f(h.total), h.peringkat]),
    [500, 2500, 1000, 1200, 650, 650, 650, 900, 976], 'Hasil perhitungan cara jurnal', { left: [1], size: 17, hl: J.map((h, i) => h.peringkat === 1 ? i : -1).filter(x => x >= 0) }),
  p([b(`Temuan: ${seri} lokasi mendapat nilai yang sama persis (${f(J.find(h => h.peringkat === 1).total)})`), '. Penyebabnya, skala jarak pada jurnal dibuat untuk Bali Selatan (sampai > 15 km), sedangkan di Tangerang Selatan semua calon lokasi berjarak kurang dari 5 km dari SPKLU terdekat. Akibatnya, kriteria dengan bobot terbesar (jarak) hampir tidak membedakan lokasi. Inilah alasan kelompok menambahkan metode TOPSIS yang memakai nilai asli.']),

  h1('5. Perangkingan dengan TOPSIS'),
  h2('5.1 Matriks Keputusan (X)'),
  p('Matriks keputusan memakai nilai asli: C1 dalam km, C2 dalam m², dan C3 berupa skor 1–5. Ketiga kriteria bertipe benefit.'),
  ...table(['Alt', 'Lokasi', 'C1 (km)', 'C2 (m²)', 'C3 (skor)'],
    [...Lk.map((l, i) => [alt(i), l.nama, f(X[i][0], 2), ribu(X[i][1]), X[i][2]]),
     ['', '√(Σ x_{ij}²)', f(T.pembagi[0]), f(T.pembagi[1]), f(T.pembagi[2])]],
    [700, 3826, 1500, 1500, 1500], 'Matriks keputusan dan pembagi normalisasi', { left: [1], size: 18, hl: [n] }),
  p(['Contoh pembagi C1: √(1,99² + 3,02² + … + 3,27²) = √', f(T.pembagi[0] ** 2), ' = ', b(f(T.pembagi[0])), '.']),
  h2('5.2 Matriks Ternormalisasi (R) dan Terbobot (Y)'),
  eq('r_{ij} = x_{ij} / √(Σ_{i} x_{ij}²)          y_{ij} = w_{j} × r_{ij}'),
  ...table(['Alt', 'r_{1}', 'r_{2}', 'r_{3}', 'y_{1}', 'y_{2}', 'y_{3}'],
    [...R.map((r, i) => [alt(i), ...r.map(v => f(v)), ...Y[i].map(v => f(v))]),
     ['A⁺ (maks)', '', '', '', ...T.a_plus.map(v => f(v))],
     ['A⁻ (min)', '', '', '', ...T.a_min.map(v => f(v))]],
    [1300, 1287, 1287, 1287, 1287, 1287, 1291], 'Matriks ternormalisasi, terbobot, dan solusi ideal', { size: 18, hl: [n, n + 1] }),
  p('Karena semua kriteria bertipe benefit, solusi ideal positif (A⁺) adalah nilai maksimum setiap kolom Y, dan solusi ideal negatif (A⁻) adalah nilai minimumnya.'),
  h2('5.3 Jarak ke Solusi Ideal dan Nilai Preferensi'),
  eq('D_{i}⁺ = √Σ_{j}(y_{ij} − A_{j}⁺)²        D_{i}⁻ = √Σ_{j}(y_{ij} − A_{j}⁻)²        C_{i} = D_{i}⁻ / (D_{i}⁺ + D_{i}⁻)'),
  ...table(['Alt', 'Lokasi', 'D⁺', 'D⁻', 'C_{i}', 'Peringkat'],
    T.hasil.map((h, i) => [alt(i), h.nama, f(h.d_plus), f(h.d_min), f(h.nilai), h.peringkat]),
    [600, 3626, 1200, 1200, 1200, 1200], 'Jarak solusi ideal dan nilai preferensi TOPSIS', { left: [1], size: 18, hl: [iTop] }),
  h2(`5.4 Contoh Perhitungan Lengkap: ${alt(ex)} ${Lk[ex].nama}`),
  nA(['Normalisasi: r_{1} = ', f(X[ex][0], 2), ' / ', f(T.pembagi[0]), ' = ', f(R[ex][0]), '; r_{2} = ', ribu(X[ex][1]), ' / ', f(T.pembagi[1]), ' = ', f(R[ex][1]), '; r_{3} = ', String(X[ex][2]), ' / ', f(T.pembagi[2]), ' = ', f(R[ex][2]), '.']),
  nA(['Terbobot: y_{1} = ', f(w[0]), ' × ', f(R[ex][0]), ' = ', f(Y[ex][0]), '; y_{2} = ', f(w[1]), ' × ', f(R[ex][1]), ' = ', f(Y[ex][1]), '; y_{3} = ', f(w[2]), ' × ', f(R[ex][2]), ' = ', f(Y[ex][2]), '.']),
  nA(['D⁺ = √[(', f(Y[ex][0]), ' − ', f(T.a_plus[0]), ')² + (', f(Y[ex][1]), ' − ', f(T.a_plus[1]), ')² + (', f(Y[ex][2]), ' − ', f(T.a_plus[2]), ')²] = √', f(dPlusParts.reduce((a, c) => a + c), 6), ' = ', b(f(T.hasil[ex].d_plus)), '.']),
  nA(['D⁻ = √[(', f(Y[ex][0]), ' − ', f(T.a_min[0]), ')² + (', f(Y[ex][1]), ' − ', f(T.a_min[1]), ')² + (', f(Y[ex][2]), ' − ', f(T.a_min[2]), ')²] = √', f(dMinParts.reduce((a, c) => a + c), 6), ' = ', b(f(T.hasil[ex].d_min)), '.']),
  nA(['C = ', f(T.hasil[ex].d_min), ' / (', f(T.hasil[ex].d_plus), ' + ', f(T.hasil[ex].d_min), ') = ', b(f(T.hasil[ex].nilai)), '.']),
  p([it('Catatan: seluruh nilai ditampilkan 4 desimal, tetapi perhitungan memakai nilai tanpa pembulatan. Jika dihitung manual dengan pembulatan di setiap langkah, dapat muncul selisih di desimal keempat tanpa mengubah peringkat.')]),

  h1('6. Perbandingan Hasil dan Uji Sensitivitas'),
  h2('6.1 Perbandingan Cara Jurnal dan TOPSIS'),
  ...table(['Rank TOPSIS', 'Lokasi', 'Jarak (km)', 'C_{i} TOPSIS', 'V_{i} jurnal', 'Rank jurnal'],
    urutT.map(i => [T.hasil[i].peringkat, Lk[i].nama, f(Lk[i].jarak_km, 2), f(T.hasil[i].nilai), f(J[i].total), J[i].peringkat]),
    [1100, 3426, 1100, 1200, 1200, 1000], 'Perbandingan peringkat TOPSIS dan cara jurnal', { left: [1], size: 18, hl: [0] }),
  p(['Korelasi peringkat Spearman kedua cara adalah r_{s} = ', b(f(H.rs, 3)), ', yang tergolong lemah. Perbedaan terbesar ada pada lokasi yang seri di cara jurnal. TOPSIS membedakannya berdasarkan jarak sebenarnya: Kawasan Puspiptek (4,56 km) dan ITI (4,35 km) naik ke posisi teratas, sedangkan Stasiun Rawa Buntu (1,33 km) dan Universitas Terbuka (1,20 km) turun. Kedua cara sepakat bahwa lokasi yang sudah memiliki SPKLU (Bintaro Jaya Xchange, UIN) dan lokasi wisata atau rumah sakit kurang diprioritaskan.']),
  h2('6.2 Uji Sensitivitas Bobot'),
  p('Bobot satu kriteria diubah dari 0,1 sampai 0,9, sedangkan dua kriteria lain disesuaikan secara proporsional agar jumlah bobot tetap 1. Tabel berikut menunjukkan lokasi peringkat 1 TOPSIS pada setiap skenario.'),
  ...table(['Kriteria diubah', ...H.sens[0].baris.map(r => f(r.w, 1))],
    H.sens.map(s => [s.kriteria.replace(' ke SPKLU terdekat', ''), ...s.baris.map(r => r.terbaik.replace('Kawasan ', '').replace('Institut Teknologi Indonesia', 'ITI').replace(' BRIN', '').replace('Stasiun ', 'St. '))]),
    [1450, ...Array(9).fill(842)], 'Lokasi peringkat 1 pada uji sensitivitas', { size: 15 }),
  li(['Puspiptek tetap menjadi peringkat 1 selama bobot jarak minimal 0,4 (bobot AHP = ', f(w[0]), '). Rekomendasi ini cukup stabil terhadap perubahan bobot jarak.']),
  li('Jika luas parkir diberi bobot 0,4 atau lebih, peringkat 1 berpindah ke Ocean Park BSD (parkir 20.255 m²). Artinya, rekomendasi bergantung pada keputusan bahwa pemerataan (jarak) lebih penting daripada kapasitas parkir.'),
  li('Perubahan bobot jenis gedung hampir tidak mengubah juara; hanya pada bobot 0,9 juaranya berganti ke ITI, yang juga berjenis Fasilitas Umum.'),

  h1('7. Kesimpulan'),
  nB(['Bobot AHP dari jurnal konsisten (CR = ', f(A.CR), ') dengan urutan kepentingan jarak (', f(w[0]), '), jenis gedung (', f(w[2]), '), dan luas parkir (', f(w[1]), ').']),
  nB([`Cara rating sub-kriteria jurnal menghasilkan ${seri} lokasi seri di peringkat 1, karena skala jaraknya tidak cocok untuk wilayah Tangerang Selatan yang jarak antar-SPKLU-nya kurang dari 5 km.`]),
  nB(['TOPSIS dengan nilai asli merekomendasikan ', b(`${Lk[iTop].nama}`), ` (C = ${f(T.hasil[iTop].nilai)}), disusul ${Lk[urutT[1]].nama} (${f(T.hasil[urutT[1]].nilai)}) dan ${Lk[urutT[2]].nama} (${f(T.hasil[urutT[2]].nilai)}). Ketiganya berada di wilayah Setu dan Serpong selatan yang paling jauh dari SPKLU yang sudah ada, sesuai tujuan pemerataan.`]),
  nB('Rekomendasi stabil selama bobot jarak minimal 0,4. Sebelum dipakai untuk keputusan nyata, luas parkir lima lokasi yang masih berupa estimasi perlu diverifikasi, jarak sebaiknya diganti dengan jarak tempuh jalan, dan bobot AHP sebaiknya disusun ulang bersama pemangku kepentingan di Tangerang Selatan.'),

  h1('Daftar Pustaka'),
  ...refs(),
];

const doc = buatDokumen('Perhitungan Manual SPK Lokasi SPKLU', 'Perhitungan Manual SPK Lokasi SPKLU – Kelompok 1',
  sampul('PERHITUNGAN MANUAL', 'SISTEM PENDUKUNG KEPUTUSAN METODE AHP DAN TOPSIS', ['“Pemilihan Lokasi Stasiun Pengisian Kendaraan Listrik Umum', '(SPKLU) di Kota Tangerang Selatan”']), isi);
L.D.Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('OK', OUT); });
