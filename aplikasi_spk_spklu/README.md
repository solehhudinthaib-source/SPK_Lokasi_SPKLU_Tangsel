# SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan (AHP + TOPSIS)

Aplikasi web (Flask) untuk membantu memilih lokasi pemasangan Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) baru di Kota Tangerang Selatan.
Dibuat oleh Kelompok 1, mata kuliah Sistem Pengambil Keputusan, Universitas Pamulang 2026.

## Metode
- **AHP**: bobot kriteria dari matriks perbandingan berpasangan jurnal Krisnayani dkk. (2025). Hasilnya C1 jarak 0,6687, C2 luas parkir 0,0882, C3 jenis gedung 0,2431, dengan CR 0,0061 (konsisten).
- **Rating sub-kriteria (cara jurnal)**: nilai = bobot kriteria × bobot sub-kriteria (Tabel 4 jurnal).
- **TOPSIS**: memakai nilai asli (km, m², skor jenis gedung 1–5) dengan bobot AHP.
- **Uji sensitivitas**: bobot setiap kriteria diubah dari 0,1 sampai 0,9.

## Data
- 15 calon lokasi di Tangerang Selatan, disimpan di `data/data_awal.json`.
- 53 SPKLU yang sudah ada, diambil dari Google Maps (10 Des 2026). Jarak dihitung sebagai garis lurus (haversine).
- Luas parkir diambil dari poligon parkir OpenStreetMap. Lima lokasi diestimasi dari citra satelit Esri dan perlu diverifikasi.

## Menjalankan
```
.venv\Scripts\python.exe app.py
```
Lalu buka [http://127.0.0.1:5000](http://127.0.0.1:5000) di browser

Jika folder `.venv` belum ada, buat dulu:
```
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## Halaman
Dashboard (peta dan peringkat) · Data Lokasi (tambah/ubah/hapus, jarak dihitung otomatis) · Bobot AHP · Perhitungan (langkah lengkap) · Hasil & Sensitivitas · Tentang.
