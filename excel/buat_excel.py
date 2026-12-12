# Membuat file Excel perhitungan SPK Lokasi SPKLU (AHP + cara jurnal + TOPSIS + sensitivitas)
# Semua hasil memakai rumus Excel; input hanya data mentah dan matriks AHP.
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter as CL

D = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(D, '..')
OUT = os.path.join(ROOT, 'Perhitungan_Excel_SPK_SPKLU_Kelompok1.xlsx')
data = json.load(open(os.path.join(ROOT, 'aplikasi_spk_spklu', 'data', 'data_awal.json'), encoding='utf-8'))
LOK, SPK = data['lokasi'], data['spklu']
N, M = len(LOK), len(SPK)
R0 = 5                     # baris data pertama
RL = R0 + N - 1            # baris data terakhir lokasi (19)
RS = R0 + M - 1            # baris data terakhir SPKLU (57)

FONT = 'Times New Roman'
f_norm = Font(name=FONT, size=11)
f_bold = Font(name=FONT, size=11, bold=True)
f_head = Font(name=FONT, size=11, bold=True, color='FFFFFF')
f_input = Font(name=FONT, size=11, color='0000FF')
f_link = Font(name=FONT, size=11, color='008000')
f_title = Font(name=FONT, size=14, bold=True, color='1F3864')
f_note = Font(name=FONT, size=10, italic=True, color='595959')
fill_head = PatternFill('solid', fgColor='5B9BD5')
fill_alt = PatternFill('solid', fgColor='DEEAF6')
fill_in = PatternFill('solid', fgColor='FFFF00')
fill_hl = PatternFill('solid', fgColor='E2F3E6')
thin = Side(style='thin', color='9DB0CC')
box = Border(left=thin, right=thin, top=thin, bottom=thin)
center = Alignment(horizontal='center', vertical='center', wrap_text=True)
left = Alignment(horizontal='left', vertical='center', wrap_text=True)

wb = Workbook()


def judul(ws, t, sub=None):
    ws['A1'] = t; ws['A1'].font = f_title
    if sub: ws['A2'] = sub; ws['A2'].font = f_note
    ws.sheet_view.showGridLines = False


def header(ws, row, col, labels):
    for k, t in enumerate(labels):
        c = ws.cell(row=row, column=col + k, value=t)
        c.font, c.fill, c.alignment, c.border = f_head, fill_head, center, box


def tulis(ws, row, col, v, font=f_norm, fmt=None, align=center, fill=None):
    c = ws.cell(row=row, column=col, value=v)
    c.font, c.alignment, c.border = font, align, box
    if fmt: c.number_format = fmt
    if fill: c.fill = fill
    elif (row - R0) % 2 == 0 and row >= R0: c.fill = fill_alt
    return c


def lebar(ws, w):
    for k, x in enumerate(w, 1): ws.column_dimensions[CL(k)].width = x


# ===================================================================== Petunjuk
ws = wb.active; ws.title = 'Petunjuk'
judul(ws, 'Perhitungan SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan (AHP + TOPSIS)')
baris = [
    ('Kelompok 1 – Sistem Pengambil Keputusan – Kelas 06TPLE003 – Universitas Pamulang 2026', f_bold),
    ('Aida Salsabila (231011450071), Firli Ardiansyah (231011450424), Miranda Rahma Oktaviani (231011401143), Riyon Amisela (231011450530), Solehudin Thaib (231011450099)', f_norm),
    ('', f_norm),
    ('Keterangan warna', f_bold),
    ('Teks biru = data masukan (input). Sel kuning = input yang boleh diubah untuk mencoba skenario (matriks AHP).', f_input),
    ('Teks hitam = rumus Excel (dihitung otomatis). Teks hijau = mengambil nilai dari sheet lain.', f_norm),
    ('', f_norm),
    ('Urutan sheet', f_bold),
    ('1. Data_SPKLU – koordinat 53 SPKLU yang sudah ada (Google Maps, diakses 10 Desember 2026).', f_norm),
    ('2. Jarak – jarak haversine setiap calon lokasi ke setiap SPKLU, lalu diambil yang terkecil (C1).', f_norm),
    ('3. Data_Lokasi – 15 calon lokasi: koordinat, C1 jarak, C2 luas parkir, C3 skor jenis gedung.', f_norm),
    ('4. Sub_Kriteria – bobot sub-kriteria dari Krisnayani dkk. (2025) Tabel 4, dan skor jenis gedung untuk TOPSIS.', f_norm),
    ('5. AHP – matriks perbandingan berpasangan, normalisasi, bobot, dan uji konsistensi (CR).', f_norm),
    ('6. Cara_Jurnal – rating sub-kriteria: V = Σ bobot kriteria × bobot sub-kriteria.', f_norm),
    ('7. TOPSIS – normalisasi vektor, terbobot, solusi ideal, jarak D+ / D−, nilai preferensi C.', f_norm),
    ('8. Sensitivitas – bobot satu kriteria diubah 0,1–0,9, bobot lain disesuaikan proporsional.', f_norm),
    ('9. Hasil – perbandingan peringkat cara jurnal dan TOPSIS, korelasi Spearman.', f_norm),
    ('', f_norm),
    ('Catatan data', f_bold),
    ('• Kriteria, skala sub-kriteria, dan matriks AHP: Krisnayani dkk. (2025), Jurnal SPEKTRUM 12(4).', f_norm),
    ('• Jarak = jarak garis lurus (haversine, R = 6.371 km), dibulatkan 2 desimal seperti di aplikasi.', f_norm),
    ('• Luas parkir dari poligon OpenStreetMap; 5 lokasi bertanda "Estimasi citra satelit" perlu diverifikasi di lapangan.', f_norm),
    ('• Jika C2 luas parkir atau matriks AHP diubah, semua sheet ikut dihitung ulang otomatis.', f_norm),
    ('• Aplikasi dan dokumen: https://github.com/solehhudinthaib-source/SPK_Lokasi_SPKLU_Tangsel', f_norm),
]
for k, (t, fn) in enumerate(baris, 3):
    ws.cell(row=k, column=1, value=t).font = fn
ws.column_dimensions['A'].width = 130

# ===================================================================== Data_SPKLU
ws = wb.create_sheet('Data_SPKLU')
judul(ws, 'Data SPKLU yang Sudah Ada', 'Sumber: Google Maps, pencarian "SPKLU" dan "stasiun pengisian kendaraan listrik", diakses 10 Desember 2026')
header(ws, 4, 1, ['No', 'Nama SPKLU', 'Latitude', 'Longitude'])
for k, s in enumerate(SPK):
    r = R0 + k
    tulis(ws, r, 1, k + 1)
    tulis(ws, r, 2, s['nama'], f_input, align=left)
    tulis(ws, r, 3, s['lat'], f_input, '0.0000000')
    tulis(ws, r, 4, s['lon'], f_input, '0.0000000')
lebar(ws, [6, 52, 14, 14])
ws.freeze_panes = 'A5'

# ===================================================================== Data_Lokasi (input dulu, rumus C1 diisi setelah sheet Jarak)
wl = wb.create_sheet('Data_Lokasi')
judul(wl, 'Data Calon Lokasi SPKLU', 'C1 dihitung dari sheet Jarak; C3 dari sheet Sub_Kriteria. Teks biru adalah data masukan.')
header(wl, 4, 1, ['No', 'Kode', 'Lokasi', 'Kecamatan', 'Jenis gedung', 'Latitude', 'Longitude', 'C1 Jarak ke SPKLU (km)', 'SPKLU terdekat', 'C2 Luas parkir (m²)', 'Sumber luas parkir', 'C3 Skor jenis gedung'])

# ===================================================================== Jarak
wj = wb.create_sheet('Jarak')
judul(wj, 'Jarak Haversine Calon Lokasi ke Setiap SPKLU (km)', 'd = 2R·arcsin√[sin²(Δφ/2) + cos φ1·cos φ2·sin²(Δλ/2)], R = 6.371 km. Baris bawah: jarak minimum = C1.')
header(wj, 4, 1, ['No', 'Nama SPKLU'] + [f'A{i + 1}' for i in range(N)])
for k in range(M):
    r = R0 + k
    tulis(wj, r, 1, k + 1)
    tulis(wj, r, 2, f'=Data_SPKLU!B{r}', f_link, align=left)
    for i in range(N):
        rl = R0 + i
        la1, lo1 = f'Data_Lokasi!$F${rl}', f'Data_Lokasi!$G${rl}'
        la2, lo2 = f'Data_SPKLU!$C${r}', f'Data_SPKLU!$D${r}'
        fml = (f'=2*6371*ASIN(SQRT(SIN(RADIANS({la2}-{la1})/2)^2+COS(RADIANS({la1}))*COS(RADIANS({la2}))'
               f'*SIN(RADIANS({lo2}-{lo1})/2)^2))')
        tulis(wj, r, 3 + i, fml, fmt='0.000')
RMIN, RNAMA = RS + 2, RS + 3
tulis(wj, RMIN, 2, 'Jarak minimum (km)', f_bold, align=left, fill=fill_hl)
tulis(wj, RNAMA, 2, 'SPKLU terdekat', f_bold, align=left, fill=fill_hl)
for i in range(N):
    c = CL(3 + i)
    tulis(wj, RMIN, 3 + i, f'=MIN({c}{R0}:{c}{RS})', f_bold, '0.000', fill=fill_hl)
    tulis(wj, RNAMA, 3 + i, f'=INDEX($B${R0}:$B${RS},MATCH({c}{RMIN},{c}{R0}:{c}{RS},0))', align=left, fill=fill_hl)
lebar(wj, [6, 40] + [11] * N)
wj.row_dimensions[RNAMA].height = 60
wj.freeze_panes = 'C5'

# ===================================================================== Sub_Kriteria
wsb = wb.create_sheet('Sub_Kriteria')
judul(wsb, 'Bobot Sub-Kriteria (Krisnayani dkk., 2025, Tabel 4)', 'Skor jenis gedung untuk TOPSIS disusun mengikuti urutan prioritas sub-kriteria jurnal.')
header(wsb, 4, 1, ['Bobot sub', 'C1 Jarak ke SPKLU', 'C2 Luas parkir', 'C3 Jenis gedung', 'Skor C3 (TOPSIS)'])
SUB = [(0.50, '> 15 km', '> 700 m²', 'Fasilitas Umum', 5), (0.26, '10 – 15 km', '500 – 700 m²', 'Tempat Perbelanjaan', 4),
       (0.13, '5 – 10 km', '300 – 500 m²', 'Tempat Rekreasi', 3), (0.07, '1 – 5 km', '100 – 300 m²', 'Tempat Makan', 2),
       (0.03, '< 1 km', '< 100 m²', 'Penginapan dan Rumah Sakit', 1)]
for k, row in enumerate(SUB):
    r = R0 + k
    tulis(wsb, r, 1, row[0], f_input, '0.00')
    for j in range(1, 4): tulis(wsb, r, 1 + j, row[j], f_input)
    tulis(wsb, r, 5, row[4], f_input)
wsb['A5'].comment = Comment('Sumber: Krisnayani dkk. (2025), Jurnal SPEKTRUM 12(4), Tabel 4.', 'Kelompok 1')
wsb.cell(row=11, column=1, value='Batas kelas: jarak > 15, > 10, > 5, ≥ 1 km, sisanya < 1 km. Parkir > 700, > 500, > 300, ≥ 100 m², sisanya < 100 m².').font = f_note
lebar(wsb, [12, 20, 18, 30, 18])
SB = 'Sub_Kriteria!'

# isi Data_Lokasi
for i, l in enumerate(LOK):
    r = R0 + i
    c = CL(3 + i)
    tulis(wl, r, 1, i + 1)
    tulis(wl, r, 2, f'A{i + 1}')
    tulis(wl, r, 3, l['nama'], f_input, align=left)
    tulis(wl, r, 4, l['kecamatan'], f_input)
    tulis(wl, r, 5, l['jenis_gedung'], f_input)
    tulis(wl, r, 6, l['lat'], f_input, '0.0000000')
    tulis(wl, r, 7, l['lon'], f_input, '0.0000000')
    tulis(wl, r, 8, f'=ROUND(Jarak!{c}{RMIN},2)', f_link, '0.00')
    tulis(wl, r, 9, f'=Jarak!{c}{RNAMA}', f_link, align=left)
    tulis(wl, r, 10, l['parkir_m2'], f_input, '#,##0', fill=fill_in if 'Estimasi' in l['sumber_parkir'] else None)
    tulis(wl, r, 11, l['sumber_parkir'], f_input)
    tulis(wl, r, 12, f'=INDEX({SB}$E$5:$E$9,MATCH(E{r},{SB}$D$5:$D$9,0))')
wl.cell(row=RL + 2, column=1, value='Sel kuning pada C2 = luas parkir masih estimasi citra satelit; ganti dengan hasil survei bila sudah ada.').font = f_note
lebar(wl, [6, 7, 44, 14, 24, 13, 13, 14, 32, 13, 22, 12])
wl.freeze_panes = 'D5'

# ===================================================================== AHP
wa = wb.create_sheet('AHP')
judul(wa, 'Pembobotan Kriteria dengan AHP', 'Isi hanya sel kuning (skala Saaty 1–9); kebalikannya terisi otomatis. Matriks awal: Krisnayani dkk. (2025), Tabel 1.')
header(wa, 4, 1, ['Kriteria', 'C1 Jarak', 'C2 Parkir', 'C3 Gedung'])
header(wa, 4, 6, ['Normalisasi C1', 'Normalisasi C2', 'Normalisasi C3', 'Jumlah baris', 'Bobot (w)', '(A·w)', '(A·w) / w'])
lab = ['C1 Jarak ke SPKLU', 'C2 Luas parkir', 'C3 Jenis gedung']
for k in range(3):
    tulis(wa, 5 + k, 1, lab[k], f_bold, align=left)
# matriks
M_ = {(5, 2): 1, (5, 3): 7, (5, 4): 3, (6, 2): '=1/C5', (6, 3): 1, (6, 4): '=1/3', (7, 2): '=1/D5', (7, 3): '=1/D6', (7, 4): 1}
for (r, c), v in M_.items():
    inp = (r, c) in [(5, 3), (5, 4), (6, 4)]
    tulis(wa, r, c, v, f_input if inp else f_norm, '0.0000', fill=fill_in if inp else None)
wa['C5'].comment = Comment('Input: C1 terhadap C2 = 7 (Krisnayani dkk., 2025).', 'Kelompok 1')
wa['D5'].comment = Comment('Input: C1 terhadap C3 = 3 (Krisnayani dkk., 2025).', 'Kelompok 1')
wa['D6'].comment = Comment('Input: C2 terhadap C3 = 1/3 (Krisnayani dkk., 2025).', 'Kelompok 1')
tulis(wa, 8, 1, 'Jumlah kolom', f_bold, align=left, fill=fill_hl)
for c in 'BCD':
    tulis(wa, 8, ' ABCD'.index(c), f'=SUM({c}5:{c}7)', f_bold, '0.0000', fill=fill_hl)
for k in range(3):
    r = 5 + k
    for j, c in enumerate('BCD'):
        tulis(wa, r, 6 + j, f'={c}{r}/{c}$8', fmt='0.0000')
    tulis(wa, r, 9, f'=SUM(F{r}:H{r})', fmt='0.0000')
    tulis(wa, r, 10, f'=AVERAGE(F{r}:H{r})', f_bold, '0.0000')
    tulis(wa, r, 11, f'=B{r}*$J$5+C{r}*$J$6+D{r}*$J$7', fmt='0.0000')
    tulis(wa, r, 12, f'=K{r}/J{r}', fmt='0.0000')
tulis(wa, 8, 10, '=SUM(J5:J7)', f_bold, '0.0000', fill=fill_hl)
kons = [('n (jumlah kriteria)', '=COUNTA(A5:A7)', '0'), ('λ maks', '=AVERAGE(L5:L7)', '0.0000'),
        ('CI = (λmaks − n) / (n − 1)', '=(B12-B11)/(B11-1)', '0.00000'), ('RI (n = 3)', 0.58, '0.00'),
        ('CR = CI / RI', '=B13/B14', '0.0000'), ('Kesimpulan', '=IF(B15<0.1,"Konsisten (CR < 0,10)","Tidak konsisten, perbaiki matriks")', None)]
for k, (t, v, fm) in enumerate(kons):
    r = 11 + k
    tulis(wa, r, 1, t, f_bold, align=left, fill=fill_hl)
    tulis(wa, r, 2, v, f_input if k == 3 else (f_bold if k >= 4 else f_norm), fm, fill=fill_hl)
wa['B14'].comment = Comment('Random Index Saaty untuk n = 3.', 'Kelompok 1')
wa.merge_cells('B16:D16')
lebar(wa, [28, 12, 12, 12, 3, 15, 15, 15, 13, 12, 11, 11])

W1, W2, W3 = 'AHP!$J$5', 'AHP!$J$6', 'AHP!$J$7'

# ===================================================================== Cara_Jurnal
wc = wb.create_sheet('Cara_Jurnal')
judul(wc, 'Perangkingan Cara Jurnal (Rating Sub-Kriteria)', 'V = w1·s1 + w2·s2 + w3·s3, dengan s = bobot sub-kriteria (sheet Sub_Kriteria) dan w = bobot AHP.')
header(wc, 4, 1, ['Kode', 'Lokasi', 'C1 Jarak (km)', 'Kelas C1', 's1', 'C2 Parkir (m²)', 'Kelas C2', 's2', 'Jenis gedung', 's3', 'Nilai V', 'Peringkat'])
for i in range(N):
    r = R0 + i
    tulis(wc, r, 1, f'=Data_Lokasi!B{r}', f_link)
    tulis(wc, r, 2, f'=Data_Lokasi!C{r}', f_link, align=left)
    tulis(wc, r, 3, f'=Data_Lokasi!H{r}', f_link, '0.00')
    tulis(wc, r, 4, f'=IF(C{r}>15,{SB}$B$5,IF(C{r}>10,{SB}$B$6,IF(C{r}>5,{SB}$B$7,IF(C{r}>=1,{SB}$B$8,{SB}$B$9))))')
    tulis(wc, r, 5, f'=IF(C{r}>15,{SB}$A$5,IF(C{r}>10,{SB}$A$6,IF(C{r}>5,{SB}$A$7,IF(C{r}>=1,{SB}$A$8,{SB}$A$9))))', fmt='0.00')
    tulis(wc, r, 6, f'=Data_Lokasi!J{r}', f_link, '#,##0')
    tulis(wc, r, 7, f'=IF(F{r}>700,{SB}$C$5,IF(F{r}>500,{SB}$C$6,IF(F{r}>300,{SB}$C$7,IF(F{r}>=100,{SB}$C$8,{SB}$C$9))))')
    tulis(wc, r, 8, f'=IF(F{r}>700,{SB}$A$5,IF(F{r}>500,{SB}$A$6,IF(F{r}>300,{SB}$A$7,IF(F{r}>=100,{SB}$A$8,{SB}$A$9))))', fmt='0.00')
    tulis(wc, r, 9, f'=Data_Lokasi!E{r}', f_link)
    tulis(wc, r, 10, f'=INDEX({SB}$A$5:$A$9,MATCH(I{r},{SB}$D$5:$D$9,0))', fmt='0.00')
    tulis(wc, r, 11, f'={W1}*E{r}+{W2}*H{r}+{W3}*J{r}', f_bold, '0.0000')
    tulis(wc, r, 12, f'=RANK(ROUND(K{r},4),$N${R0}:$N${RL},0)', f_bold)
    c = wc.cell(row=r, column=14, value=f'=ROUND(K{r},4)'); c.font = f_note; c.number_format = '0.0000'
wc.cell(row=4, column=14, value='V dibulatkan (bantu)').font = f_note
wc.cell(row=RL + 2, column=1, value='Lokasi dengan nilai V sama mendapat peringkat yang sama.').font = f_note
lebar(wc, [7, 44, 12, 12, 7, 13, 14, 7, 24, 7, 10, 10, 3, 12])
wc.freeze_panes = 'C5'

# ===================================================================== TOPSIS
wt = wb.create_sheet('TOPSIS')
judul(wt, 'Perangkingan dengan TOPSIS', 'Semua kriteria benefit. r = x/√Σx²;  y = w·r;  A+ = maks, A− = min;  C = D−/(D+ + D−).')
header(wt, 4, 1, ['Kode', 'Lokasi', 'x1 Jarak', 'x2 Parkir', 'x3 Skor', 'x1²', 'x2²', 'x3²', 'r1', 'r2', 'r3', 'y1', 'y2', 'y3', 'D+', 'D−', 'C (preferensi)', 'Peringkat'])
for i in range(N):
    r = R0 + i
    tulis(wt, r, 1, f'=Data_Lokasi!B{r}', f_link)
    tulis(wt, r, 2, f'=Data_Lokasi!C{r}', f_link, align=left)
    tulis(wt, r, 3, f'=Data_Lokasi!H{r}', f_link, '0.00')
    tulis(wt, r, 4, f'=Data_Lokasi!J{r}', f_link, '#,##0')
    tulis(wt, r, 5, f'=Data_Lokasi!L{r}', f_link, '0')
    for j, c in enumerate('CDE'):
        tulis(wt, r, 6 + j, f'={c}{r}^2', fmt='#,##0.00')
        tulis(wt, r, 9 + j, f'={c}{r}/{c}${RL + 2}', fmt='0.0000')
    for j, (c, ww) in enumerate(zip('IJK', (W1, W2, W3))):
        tulis(wt, r, 12 + j, f'={ww}*{c}{r}', fmt='0.0000')
    tulis(wt, r, 15, f'=SQRT((L{r}-L${RL + 3})^2+(M{r}-M${RL + 3})^2+(N{r}-N${RL + 3})^2)', fmt='0.0000')
    tulis(wt, r, 16, f'=SQRT((L{r}-L${RL + 4})^2+(M{r}-M${RL + 4})^2+(N{r}-N${RL + 4})^2)', fmt='0.0000')
    tulis(wt, r, 17, f'=P{r}/(O{r}+P{r})', f_bold, '0.0000')
    tulis(wt, r, 18, f'=RANK(Q{r},$Q${R0}:$Q${RL},0)', f_bold)
RSUM, RPB, RAP, RAM = RL + 1, RL + 2, RL + 3, RL + 4
tulis(wt, RSUM, 2, 'Σx²', f_bold, align=left, fill=fill_hl)
tulis(wt, RPB, 2, 'Pembagi √Σx²', f_bold, align=left, fill=fill_hl)
for j, c in enumerate('CDE'):
    tulis(wt, RSUM, 3 + j, f'=SUM({"FGH"[j]}{R0}:{"FGH"[j]}{RL})', f_bold, '#,##0.00', fill=fill_hl)
    tulis(wt, RPB, 3 + j, f'=SQRT({c}{RSUM})', f_bold, '#,##0.0000', fill=fill_hl)
tulis(wt, RAP, 11, 'A+ (maks)', f_bold, fill=fill_hl)
tulis(wt, RAM, 11, 'A− (min)', f_bold, fill=fill_hl)
for c in 'LMN':
    tulis(wt, RAP, ' ABCDEFGHIJKLMN'.index(c), f'=MAX({c}{R0}:{c}{RL})', f_bold, '0.0000', fill=fill_hl)
    tulis(wt, RAM, ' ABCDEFGHIJKLMN'.index(c), f'=MIN({c}{R0}:{c}{RL})', f_bold, '0.0000', fill=fill_hl)
RRX, RRN = RL + 6, RL + 7
tulis(wt, RRX, 8, 'r maks', f_bold, fill=fill_hl)
tulis(wt, RRN, 8, 'r min', f_bold, fill=fill_hl)
for c in 'IJK':
    tulis(wt, RRX, ' ABCDEFGHIJK'.index(c), f'=MAX({c}{R0}:{c}{RL})', f_bold, '0.0000', fill=fill_hl)
    tulis(wt, RRN, ' ABCDEFGHIJK'.index(c), f'=MIN({c}{R0}:{c}{RL})', f_bold, '0.0000', fill=fill_hl)
wt.cell(row=RRN + 1, column=8, value='r maks / r min dipakai di sheet Sensitivitas.').font = f_note
lebar(wt, [7, 40, 11, 16, 11, 11, 18, 9, 9, 9, 11, 9, 9, 9, 9, 9, 12, 10])
wt.freeze_panes = 'C5'

# ===================================================================== Sensitivitas
we = wb.create_sheet('Sensitivitas')
judul(we, 'Uji Sensitivitas Bobot (TOPSIS)', 'Bobot satu kriteria diubah 0,1–0,9; dua kriteria lain = bobot AHP × (1 − w baru) / (1 − w AHP kriteria itu).')
header(we, 4, 1, ['Kriteria diubah', 'w baru', 'w1', 'w2', 'w3'] + [f'C A{i + 1}' for i in range(N)] + ['Peringkat 1', 'Nilai C'])
krit = ['C1 Jarak', 'C2 Luas parkir', 'C3 Jenis gedung']
WA = [W1, W2, W3]
r = R0
for k in range(3):
    for s in range(1, 10):
        tulis(we, r, 1, krit[k], align=left)
        tulis(we, r, 2, round(s / 10, 1), f_input, '0.0')
        for j in range(3):
            fml = f'=B{r}' if j == k else f'={WA[j]}*(1-B{r})/(1-{WA[k]})'
            tulis(we, r, 3 + j, fml, fmt='0.0000')
        for i in range(N):
            ri = R0 + i
            dp = '+'.join(f'({w_}{r}*(TOPSIS!${c}${ri}-TOPSIS!${c}${RRX}))^2' for w_, c in zip('CDE', 'IJK'))
            dm = '+'.join(f'({w_}{r}*(TOPSIS!${c}${ri}-TOPSIS!${c}${RRN}))^2' for w_, c in zip('CDE', 'IJK'))
            tulis(we, r, 6 + i, f'=SQRT({dm})/(SQRT({dp})+SQRT({dm}))', fmt='0.0000')
        cA, cZ = CL(6), CL(5 + N)
        tulis(we, r, 6 + N, f'=INDEX(Data_Lokasi!$C${R0}:$C${RL},MATCH(MAX({cA}{r}:{cZ}{r}),{cA}{r}:{cZ}{r},0))', f_bold, align=left)
        tulis(we, r, 7 + N, f'=MAX({cA}{r}:{cZ}{r})', f_bold, '0.0000')
        r += 1
we.cell(row=r + 1, column=1, value='Karena w > 0, solusi ideal y = w × r maks (A+) dan w × r min (A−), sehingga D+ = √Σ(w·(r − r maks))² dan D− = √Σ(w·(r − r min))².').font = f_note
lebar(we, [17, 8, 8, 8, 8] + [8] * N + [32, 9])
we.freeze_panes = 'F5'

# ===================================================================== Hasil
wh = wb.create_sheet('Hasil')
judul(wh, 'Perbandingan Hasil Cara Jurnal dan TOPSIS', 'Spearman: rs = 1 − 6Σd² / (n(n² − 1)), d = selisih peringkat.')
header(wh, 4, 1, ['Kode', 'Lokasi', 'V cara jurnal', 'Peringkat jurnal', 'C TOPSIS', 'Peringkat TOPSIS', 'd', 'd²'])
for i in range(N):
    r = R0 + i
    tulis(wh, r, 1, f'=Data_Lokasi!B{r}', f_link)
    tulis(wh, r, 2, f'=Data_Lokasi!C{r}', f_link, align=left)
    tulis(wh, r, 3, f'=Cara_Jurnal!K{r}', f_link, '0.0000')
    tulis(wh, r, 4, f'=Cara_Jurnal!L{r}', f_link)
    tulis(wh, r, 5, f'=TOPSIS!Q{r}', f_link, '0.0000')
    tulis(wh, r, 6, f'=TOPSIS!R{r}', f_link)
    tulis(wh, r, 7, f'=D{r}-F{r}')
    tulis(wh, r, 8, f'=G{r}^2')
rr = RL + 1
tulis(wh, rr, 7, 'Σd²', f_bold, fill=fill_hl); tulis(wh, rr, 8, f'=SUM(H{R0}:H{RL})', f_bold, fill=fill_hl)
tulis(wh, rr + 1, 7, 'n', f_bold, fill=fill_hl); tulis(wh, rr + 1, 8, f'=COUNT(H{R0}:H{RL})', f_bold, fill=fill_hl)
tulis(wh, rr + 2, 7, 'rs', f_bold, fill=fill_hl); tulis(wh, rr + 2, 8, f'=1-6*H{rr}/(H{rr + 1}*(H{rr + 1}^2-1))', f_bold, '0.000', fill=fill_hl)
r3 = rr + 5
wh.cell(row=r3 - 1, column=1, value='Tiga peringkat teratas TOPSIS').font = f_bold
header(wh, r3, 1, ['Peringkat', 'Lokasi', 'C TOPSIS', 'Jarak (km)'])
for k in range(1, 4):
    r = r3 + k
    tulis(wh, r, 1, k, f_input)
    tulis(wh, r, 2, f'=INDEX($B${R0}:$B${RL},MATCH(A{r},$F${R0}:$F${RL},0))', f_bold, align=left, fill=fill_hl if k == 1 else None)
    tulis(wh, r, 3, f'=INDEX($E${R0}:$E${RL},MATCH(A{r},$F${R0}:$F${RL},0))', fmt='0.0000')
    tulis(wh, r, 4, f'=INDEX(Data_Lokasi!$H${R0}:$H${RL},MATCH(A{r},$F${R0}:$F${RL},0))', fmt='0.00')
lebar(wh, [10, 44, 13, 14, 12, 14, 7, 8])

wb.save(OUT)
print('OK', OUT)
