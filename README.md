# SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan (AHP + TOPSIS)

Project kelompok mata kuliah **Sistem Pengambil Keputusan**, Program Studi Teknik Informatika, Universitas Pamulang, 2026.
Dosen pengampu: Ahmad Fauzi, M.Kom. Kelas 06TPLE003.

![Dashboard](screenshot/01_dashboard.png)

## Kelompok 1
| Nama | NIM |
|---|---|
| Aida Salsabila | 231011450071 |
| Firli Ardiansyah | 231011450424 |
| Miranda Rahma Oktaviani | 231011401143 |
| Riyon Amisela | 231011450530 |
| Solehudin Thaib | 231011450099 |

## Ringkasan
Aplikasi web ini membantu memilih lokasi Stasiun Pengisian Kendaraan Listrik Umum (SPKLU) baru di Kota Tangerang Selatan.

- **Kriteria, skala sub-kriteria, dan matriks AHP** diambil dari Krisnayani dkk. (2025): C1 jarak ke SPKLU terdekat, C2 luas parkir, C3 jenis gedung. Bobotnya 0,6687 / 0,0882 / 0,2431 dengan CR 0,0061.
- **Alternatif**: 15 calon lokasi di Tangerang Selatan, dibandingkan dengan 53 SPKLU yang sudah ada (Google Maps, 10 Des 2026). Luas parkir diambil dari poligon OpenStreetMap; lima lokasi masih berupa estimasi citra satelit.
- **Perangkingan**: cara jurnal (rating sub-kriteria) dan **TOPSIS** dengan nilai asli, dilengkapi uji sensitivitas bobot.
- **Hasil TOPSIS**: 1. Kawasan Puspiptek BRIN (0,8522), 2. Institut Teknologi Indonesia (0,8469), 3. Pasar Jengkol (0,6816).

## Isi repositori
| Folder / file | Isi |
|---|---|
| `aplikasi_spk_spklu/` | Aplikasi Flask (peta Leaflet, CRUD lokasi, AHP, TOPSIS, sensitivitas) |
| `CARA_MENJALANKAN_APLIKASI.txt` | Langkah menjalankan dan menggunakan aplikasi |
| `Laporan_Project_SPK_SPKLU_Kelompok1.pdf/.docx` | Laporan project lengkap |
| `Perhitungan_Excel_SPK_SPKLU_Kelompok1.xlsx` | Perhitungan lengkap di Excel (semua rumus hidup) |
| `ManualBook_...pdf/.docx` | Manual book aplikasi |
| `Perhitungan_Manual_...pdf/.docx` | Perhitungan manual AHP, cara jurnal, dan TOPSIS |
| `Presentasi_SPK_SPKLU_Kelompok1.pptx` | Slide presentasi (12 slide, dengan catatan pembicara) |
| `presentasi/` | Script pembuat slide (pptxgenjs) dan gambar |
| `data/` | Data calon lokasi (CSV) dan koordinat SPKLU yang sudah ada |
| `dokumen/`, `laporan/` | Script pembuat dokumen Word (docx-js) dan gambar laporan |
| `screenshot/` | Tangkapan layar aplikasi |

## Menjalankan
```powershell
cd aplikasi_spk_spklu
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe app.py
```
Lalu buka [http://127.0.0.1:5000](http://127.0.0.1:5000) di browser. Panduan lengkapnya ada di [CARA_MENJALANKAN_APLIKASI.txt](CARA_MENJALANKAN_APLIKASI.txt).

## Daftar pustaka
- Krisnayani, N. M. G. A., dkk. (2025). Perancangan SPKLU sepeda motor listrik dan pemilihan lokasi pemasangan di Bali Selatan. *Jurnal SPEKTRUM*, 12(4).
- Lesmana, A. S., & Gunarta, I K. (2025). Analisis pemilihan lokasi SPKLU di DKI Jakarta menggunakan GIS dan AHP. *Jurnal Impresi Indonesia*, 4(12). https://doi.org/10.58344/jii.v4i12.7258
- Data peta © OpenStreetMap contributors.
