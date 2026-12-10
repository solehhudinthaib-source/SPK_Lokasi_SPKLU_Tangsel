const L = require('./lib');
const { fs, path, ROOT, H, p, b, it, h1, h2, h3, li, newNum, table, img, f, sampul, buatDokumen, refs } = L;

const OUT = path.join(ROOT, 'ManualBook_Aplikasi_SPK_SPKLU_Kelompok1.docx');
const SS = path.join(ROOT, 'screenshot');
const s = n => path.join(SS, n + '.png');
const T = H.topsis, Lk = H.lokasi;
const urut = [...T.hasil.keys()].sort((a, c) => T.hasil[a].peringkat - T.hasil[c].peringkat);
const n1 = newNum(), n2 = newNum(), n3 = newNum(), n4 = newNum(), n5 = newNum(), n6 = newNum();
const W = 590;

const isi = [
  h1('1. Pendahuluan'),
  h2('1.1 Tentang Aplikasi'),
  p(['Aplikasi ', b('SPK Pemilihan Lokasi SPKLU'), ' adalah aplikasi web untuk membantu memilih lokasi pemasangan Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) baru di Kota Tangerang Selatan. Aplikasi memakai metode ', b('AHP'), ' untuk menentukan bobot kriteria dan metode ', b('TOPSIS'), ' untuk menyusun peringkat calon lokasi. Sebagai pembanding, aplikasi juga menampilkan perhitungan rating sub-kriteria sesuai jurnal acuan Krisnayani dkk. (2025).']),
  p('Kriteria yang dipakai ada tiga: C1 jarak ke SPKLU terdekat (km), C2 luas parkir (m²), dan C3 jenis gedung. Jarak ke SPKLU terdekat dihitung otomatis oleh aplikasi dari koordinat calon lokasi dan koordinat 53 SPKLU yang sudah ada.'),
  h2('1.2 Fitur Utama'),
  ...table(['Menu', 'Fungsi'], [
    ['Dashboard', 'Ringkasan data, peta persebaran SPKLU dan calon lokasi, serta peringkat TOPSIS'],
    ['Data Lokasi', 'Menambah, mengubah, dan menghapus calon lokasi; jarak ke SPKLU terdekat dihitung otomatis'],
    ['Bobot AHP', 'Menampilkan dan mengubah matriks perbandingan berpasangan, bobot, serta uji konsistensi (CR)'],
    ['Perhitungan', 'Langkah lengkap cara jurnal (rating sub-kriteria) dan TOPSIS'],
    ['Hasil & Sensitivitas', 'Perbandingan peringkat kedua cara, korelasi Spearman, uji sensitivitas bobot, dan cetak laporan'],
    ['Tentang', 'Identitas kelompok, sumber data, dan keterbatasan'],
  ], [2300, 6726], 'Menu aplikasi', { left: [0, 1] }),
  h2('1.3 Kebutuhan Sistem'),
  ...table(['Komponen', 'Keterangan'], [
    ['Sistem operasi', 'Windows 10/11 (dapat juga Linux/macOS)'],
    ['Python', 'Versi 3.10 atau lebih baru'],
    ['Pustaka Python', 'Flask dan NumPy (tercantum di requirements.txt)'],
    ['Peramban', 'Google Chrome, Microsoft Edge, atau Firefox versi terbaru'],
    ['Internet', 'Diperlukan untuk menampilkan peta (OpenStreetMap dan Leaflet); perhitungan tetap berjalan tanpa internet'],
  ], [2300, 6726], 'Kebutuhan sistem', { left: [0, 1] }),

  h1('2. Instalasi dan Menjalankan Aplikasi'),
  p(['Folder aplikasi berada di ', b('Project_SPKLU_Tangsel\\aplikasi_spk_spklu'), '. Langkah menjalankan:']),
  n1(['Buka folder ', b('aplikasi_spk_spklu'), ' di File Explorer, klik kolom alamat, ketik ', b('powershell'), ', lalu tekan Enter.']),
  n1(['Jika folder ', b('.venv'), ' belum ada (misalnya aplikasi baru disalin ke komputer lain), buat lingkungan Python terlebih dahulu:']),
  p([b('python -m venv .venv'), '  lalu  ', b('.venv\\Scripts\\python.exe -m pip install -r requirements.txt')], { align: L.AlignmentType.CENTER }),
  n1(['Jalankan aplikasi dengan perintah ', b('.venv\\Scripts\\python.exe app.py'), '.']),
  n1(['Buka peramban dan akses alamat ', b('http://127.0.0.1:5000'), '.']),
  n1(['Untuk menghentikan aplikasi, kembali ke jendela PowerShell lalu tekan ', b('Ctrl + C'), '.']),
  p([it('Catatan: data yang diubah melalui aplikasi disimpan di file data\\data.json. Data awal (15 calon lokasi dan 53 SPKLU) tersimpan di data\\data_awal.json dan dapat dikembalikan dengan tombol Kembalikan data awal di halaman Data Lokasi.')]),

  h1('3. Panduan Penggunaan'),
  h2('3.1 Dashboard'),
  p('Halaman pertama yang tampil adalah Dashboard. Bagian atas berisi empat kartu ringkasan: jumlah calon lokasi, jumlah SPKLU yang sudah ada, konsistensi AHP (CR), dan rekomendasi utama TOPSIS beserta nilai preferensinya. Di bawahnya terdapat peta interaktif dan grafik batang peringkat TOPSIS.'),
  ...img(s('01_dashboard'), W, 'Halaman Dashboard'),
  li([b('Penanda merah'), ' adalah SPKLU yang sudah ada, ', b('penanda biru'), ' adalah calon lokasi, dan ', b('penanda kuning'), ' adalah lokasi peringkat 1.']),
  li('Klik penanda untuk melihat nama lokasi, jarak ke SPKLU terdekat, luas parkir, dan nilai TOPSIS. Peta dapat diperbesar dengan roda tetikus.'),
  li('Kotak catatan analisis di bagian bawah menjelaskan secara singkat alasan lokasi teratas terpilih.'),

  h2('3.2 Data Lokasi'),
  p('Halaman Data Lokasi menampilkan seluruh calon lokasi beserta nilai kriterianya. Lokasi yang luas parkirnya masih berupa perkiraan diberi label Estimasi.'),
  ...img(s('02_data_lokasi'), W, 'Halaman Data Lokasi'),
  h3('Menambah lokasi'),
  n2('Isi formulir di bagian atas: nama lokasi, kecamatan, jenis gedung, garis lintang (latitude), garis bujur (longitude), luas parkir, dan sumber data parkir.'),
  n2('Koordinat dapat diambil dari Google Maps: klik kanan pada lokasi, lalu klik angka koordinat yang muncul untuk menyalinnya.'),
  n2(['Klik tombol ', b('Simpan'), '. Aplikasi otomatis menghitung jarak ke SPKLU terdekat dengan rumus haversine, lalu memperbarui semua peringkat.']),
  h3('Mengubah dan menghapus lokasi'),
  n3(['Klik tombol ', b('Ubah'), ' pada baris lokasi. Data akan muncul di formulir; perbaiki nilainya, lalu klik Simpan.']),
  n3(['Klik tombol ', b('Hapus'), ' lalu konfirmasi. Aplikasi menolak penghapusan jika calon lokasi tinggal 2, karena perangkingan membutuhkan minimal dua alternatif.']),
  n3(['Tombol ', b('Kembalikan data awal'), ' mengembalikan seluruh data ke kondisi awal penelitian.']),
  n3(['Tombol ', b('Batal'), ' mengosongkan formulir tanpa menyimpan perubahan.']),
  p([it('Validasi: koordinat dan luas parkir harus berupa angka, sedangkan nama, jenis gedung, dan luas parkir wajib diisi dengan benar. Jika ada isian yang salah, aplikasi menampilkan pesan merah dan data tidak disimpan. Jika berhasil, muncul pesan hijau berisi jarak ke SPKLU terdekat hasil perhitungan.')]),

  h2('3.3 Bobot AHP'),
  p('Halaman ini menampilkan matriks perbandingan berpasangan dari jurnal, hasil normalisasi, bobot setiap kriteria, dan uji konsistensi (λ maksimum, CI, CR).'),
  ...img(s('03_bobot_ahp'), W, 'Halaman Bobot AHP'),
  n4('Untuk mencoba penilaian lain, isi tiga nilai perbandingan pada formulir: C1 terhadap C2, C1 terhadap C3, dan C2 terhadap C3 (skala Saaty 1–9; gunakan pecahan seperti 0,333 untuk 1/3).'),
  n4(['Klik ', b('Hitung ulang'), '. Nilai kebalikannya diisi otomatis, lalu bobot dan CR dihitung ulang.']),
  n4('Jika CR ≥ 0,10, aplikasi menampilkan label merah "penilaian perlu diperbaiki". Nilai perbandingan harus angka lebih dari 0; isian lain akan ditolak.'),

  h2('3.4 Perhitungan'),
  p('Halaman Perhitungan menampilkan seluruh langkah perhitungan agar hasil aplikasi dapat dicocokkan dengan perhitungan manual.'),
  ...img(path.join(SS, '04a_perhitungan_jurnal.png'), W, 'Bagian A: perhitungan cara jurnal (rating sub-kriteria)'),
  ...img(path.join(SS, '04b_topsis_matriks.png'), W, 'Bagian B.1: matriks keputusan TOPSIS'),
  ...img(path.join(SS, '04c_topsis_normalisasi.png'), W, 'Bagian B.2–B.3: normalisasi, pembobotan, dan solusi ideal'),
  ...img(path.join(SS, '04d_topsis_hasil.png'), W, 'Bagian B.4: jarak solusi ideal dan nilai preferensi'),

  h2('3.5 Hasil dan Sensitivitas'),
  p('Halaman ini membandingkan peringkat cara jurnal dan TOPSIS, menampilkan korelasi Spearman, serta hasil uji sensitivitas ketika bobot setiap kriteria diubah dari 0,1 sampai 0,9.'),
  ...img(s('05_hasil_sensitivitas'), W, 'Halaman Hasil dan Sensitivitas'),
  n5(['Klik tombol ', b('Cetak / Simpan PDF'), ' untuk mencetak hasil. Pada jendela cetak, pilih tujuan ', b('Save as PDF'), ' bila ingin menyimpannya sebagai file.']),
  n5('Menu navigasi dan tombol otomatis disembunyikan saat dicetak.'),

  h2('3.6 Tentang'),
  p('Halaman Tentang berisi identitas Kelompok 1, jurnal acuan, sumber data, dan keterbatasan aplikasi.'),
  ...img(s('06_tentang'), W, 'Halaman Tentang'),

  h1('4. Contoh Hasil'),
  p('Dengan data awal dan bobot AHP dari jurnal, aplikasi menghasilkan lima peringkat teratas berikut:'),
  ...table(['Peringkat', 'Lokasi', 'Jarak (km)', 'Parkir (m²)', 'Jenis gedung', 'Nilai C_{i}'],
    urut.slice(0, 5).map(i => [T.hasil[i].peringkat, Lk[i].nama, f(Lk[i].jarak_km, 2), L.ribu(Lk[i].parkir_m2), Lk[i].jenis_gedung, f(T.hasil[i].nilai)]),
    [1000, 3000, 1100, 1200, 1700, 1026], 'Lima peringkat teratas TOPSIS', { left: [1], size: 18, hl: [0] }),
  p(['Lokasi yang direkomendasikan adalah ', b(Lk[urut[0]].nama), '. Lokasi ini paling jauh dari SPKLU yang sudah ada, memiliki lahan parkir cukup, dan termasuk fasilitas umum. Perhitungan lengkapnya ada di dokumen Perhitungan Manual.']),

  h1('5. Pemecahan Masalah'),
  ...table(['Masalah', 'Penyebab', 'Solusi'], [
    ['"python" tidak dikenali', 'Python belum terpasang atau belum masuk PATH', 'Pasang Python dari python.org dan centang "Add python.exe to PATH"'],
    ['ModuleNotFoundError: flask', 'Pustaka belum terpasang di .venv', 'Jalankan .venv\\Scripts\\python.exe -m pip install -r requirements.txt'],
    ['Halaman tidak terbuka', 'Aplikasi belum dijalankan atau jendela PowerShell tertutup', 'Jalankan ulang app.py dan biarkan jendelanya terbuka'],
    ['Peta kosong/abu-abu', 'Tidak ada koneksi internet', 'Sambungkan internet lalu muat ulang halaman; tabel tetap dapat dipakai'],
    ['Port 5000 sudah dipakai', 'Ada aplikasi lain di port yang sama', 'Tutup aplikasi lain tersebut atau jalankan ulang komputer'],
    ['Data kacau setelah uji coba', 'Data sudah banyak diubah', 'Klik Kembalikan data awal di halaman Data Lokasi'],
  ], [2400, 3000, 3626], 'Pemecahan masalah umum', { left: [0, 1, 2], size: 18 }),

  h1('6. Keterbatasan'),
  li('Jarak ke SPKLU dihitung sebagai garis lurus (haversine), bukan jarak tempuh di jalan.'),
  li('Luas parkir lima lokasi (Unpam Kampus Viktor, Situ Gintung, Situ Pamulang, UIN Syarif Hidayatullah, Pasar Jengkol) masih berupa estimasi dari citra satelit dan perlu diverifikasi di lapangan.'),
  li('Data SPKLU diambil dari Google Maps pada 10 Desember 2026; SPKLU baru setelah tanggal itu belum tercatat.'),
  li('Bobot AHP berasal dari jurnal di Bali Selatan; untuk keputusan nyata sebaiknya disusun ulang bersama pemangku kepentingan di Tangerang Selatan.'),

  h1('Daftar Pustaka'),
  ...refs(),
];

const doc = buatDokumen('Manual Book Aplikasi SPK Lokasi SPKLU', 'Manual Book Aplikasi SPK Lokasi SPKLU – Kelompok 1',
  sampul('MANUAL BOOK', 'APLIKASI SISTEM PENDUKUNG KEPUTUSAN', ['“Pemilihan Lokasi Stasiun Pengisian Kendaraan Listrik Umum', '(SPKLU) di Kota Tangerang Selatan Metode AHP dan TOPSIS”']), isi);
L.D.Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('OK', OUT); });
