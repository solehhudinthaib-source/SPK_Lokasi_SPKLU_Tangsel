"""Mesin perhitungan SPK Pemilihan Lokasi SPKLU.

- AHP  : bobot kriteria dari matriks perbandingan berpasangan (cara jurnal:
         normalisasi kolom lalu rata-rata baris), lambda maks, CI, CR.
- Rating sub-kriteria (cara jurnal Krisnayani dkk., 2025):
         nilai = sum( bobot kriteria x bobot sub-kriteria ).
- TOPSIS : normalisasi vektor, matriks terbobot, solusi ideal +/-, jarak, nilai preferensi.
"""
import math
import numpy as np

KRITERIA = [
    {"kode": "C1", "nama": "Jarak ke SPKLU terdekat", "satuan": "km", "jenis": "benefit"},
    {"kode": "C2", "nama": "Luas parkir", "satuan": "m²", "jenis": "benefit"},
    {"kode": "C3", "nama": "Jenis gedung", "satuan": "skor 1–5", "jenis": "benefit"},
]

# Indeks acak (Random Index) Saaty
RI = {1: 0.0, 2: 0.0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49}

# Bobot sub-kriteria dari Tabel 4 jurnal (urut dari terbaik ke terburuk)
SUB_BOBOT = [0.50, 0.26, 0.13, 0.07, 0.03]
SUB_JARAK = ["> 15 km", "10 – 15 km", "5 – 10 km", "1 – 5 km", "< 1 km"]
SUB_PARKIR = ["> 700 m²", "500 – 700 m²", "300 – 500 m²", "100 – 300 m²", "< 100 m²"]
JENIS_GEDUNG = ["Fasilitas Umum", "Tempat Perbelanjaan", "Tempat Rekreasi",
                "Tempat Makan", "Penginapan dan Rumah Sakit"]
# Skor numerik jenis gedung untuk TOPSIS (urutan prioritas jurnal: 5 = terbaik)
SKOR_GEDUNG = {g: 5 - i for i, g in enumerate(JENIS_GEDUNG)}


def haversine_km(lat1, lon1, lat2, lon2):
    r = math.radians
    a = math.sin(r(lat2 - lat1) / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(r(lon2 - lon1) / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(a))


def spklu_terdekat(lat, lon, daftar_spklu):
    """Kembalikan (jarak_km, nama) SPKLU terdekat (jarak garis lurus)."""
    best = min(daftar_spklu, key=lambda s: haversine_km(lat, lon, s["lat"], s["lon"]))
    return round(haversine_km(lat, lon, best["lat"], best["lon"]), 2), best["nama"]


# ------------------------------------------------------------------ AHP
def ahp(matriks):
    A = np.array(matriks, dtype=float)
    n = A.shape[0]
    jumlah_kolom = A.sum(axis=0)
    N = A / jumlah_kolom
    bobot = N.mean(axis=1)
    Aw = A @ bobot
    lam = float((Aw / bobot).mean())
    ci = (lam - n) / (n - 1) if n > 1 else 0.0
    ri = RI.get(n, 1.49)
    cr = ci / ri if ri else 0.0
    return {
        "A": A.tolist(), "jumlah_kolom": jumlah_kolom.tolist(), "N": N.tolist(),
        "bobot": bobot.tolist(), "Aw": Aw.tolist(), "lambda_maks": lam,
        "CI": ci, "RI": ri, "CR": cr, "konsisten": cr < 0.10,
    }


# ------------------------------------------------ Rating sub-kriteria (jurnal)
def kelas_jarak(km):
    if km > 15: return 0
    if km > 10: return 1
    if km > 5: return 2
    if km >= 1: return 3
    return 4


def kelas_parkir(m2):
    if m2 > 700: return 0
    if m2 > 500: return 1
    if m2 > 300: return 2
    if m2 >= 100: return 3
    return 4


def rating_jurnal(lokasi, bobot):
    hasil = []
    for L in lokasi:
        kj, kp, kg = kelas_jarak(L["jarak_km"]), kelas_parkir(L["parkir_m2"]), JENIS_GEDUNG.index(L["jenis_gedung"])
        sub = [SUB_BOBOT[kj], SUB_BOBOT[kp], SUB_BOBOT[kg]]
        nilai = [bobot[i] * sub[i] for i in range(3)]
        hasil.append({"nama": L["nama"], "kelas": [SUB_JARAK[kj], SUB_PARKIR[kp], JENIS_GEDUNG[kg]],
                      "sub": sub, "nilai": nilai, "total": sum(nilai)})
    return _beri_peringkat(hasil, "total")


# ------------------------------------------------------------------ TOPSIS
def matriks_keputusan(lokasi):
    return np.array([[L["jarak_km"], L["parkir_m2"], SKOR_GEDUNG[L["jenis_gedung"]]] for L in lokasi], dtype=float)


def topsis(lokasi, bobot, jenis=("benefit", "benefit", "benefit")):
    X = matriks_keputusan(lokasi)
    pembagi = np.sqrt((X ** 2).sum(axis=0))
    pembagi[pembagi == 0] = 1
    R = X / pembagi
    w = np.array(bobot, dtype=float)
    Y = R * w
    a_plus = np.array([Y[:, j].max() if jenis[j] == "benefit" else Y[:, j].min() for j in range(Y.shape[1])])
    a_min = np.array([Y[:, j].min() if jenis[j] == "benefit" else Y[:, j].max() for j in range(Y.shape[1])])
    d_plus = np.sqrt(((Y - a_plus) ** 2).sum(axis=1))
    d_min = np.sqrt(((Y - a_min) ** 2).sum(axis=1))
    c = d_min / (d_plus + d_min)
    hasil = [{"nama": L["nama"], "d_plus": float(d_plus[i]), "d_min": float(d_min[i]), "nilai": float(c[i])}
             for i, L in enumerate(lokasi)]
    return {
        "X": X.tolist(), "pembagi": pembagi.tolist(), "R": R.tolist(), "Y": Y.tolist(),
        "a_plus": a_plus.tolist(), "a_min": a_min.tolist(),
        "hasil": _beri_peringkat(hasil, "nilai"),
    }


def _beri_peringkat(hasil, kunci):
    urut = sorted(range(len(hasil)), key=lambda i: -hasil[i][kunci])
    for pos, i in enumerate(urut):
        # nilai sama (dibulatkan 4 desimal) -> peringkat sama
        if pos and round(hasil[i][kunci], 4) == round(hasil[urut[pos - 1]][kunci], 4):
            hasil[i]["peringkat"] = hasil[urut[pos - 1]]["peringkat"]
        else:
            hasil[i]["peringkat"] = pos + 1
    return hasil


def spearman(r1, r2):
    n = len(r1)
    if n < 2: return 1.0
    d2 = sum((a - b) ** 2 for a, b in zip(r1, r2))
    return 1 - 6 * d2 / (n * (n ** 2 - 1))


# ------------------------------------------------------- Uji sensitivitas
def sensitivitas(lokasi, bobot, langkah=9):
    """Ubah bobot satu kriteria dari 0,1 s.d. 0,9; bobot lain disesuaikan proporsional."""
    hasil = []
    for k in range(len(bobot)):
        baris = []
        for wk in np.linspace(0.1, 0.9, langkah):
            sisa = 1 - bobot[k]
            w = [bobot[j] * (1 - wk) / sisa if j != k else wk for j in range(len(bobot))]
            t = topsis(lokasi, w)["hasil"]
            terbaik = max(t, key=lambda h: h["nilai"])
            baris.append({"w": float(wk), "bobot": w, "terbaik": terbaik["nama"], "nilai": terbaik["nilai"]})
        hasil.append({"kriteria": KRITERIA[k]["nama"], "baris": baris})
    return hasil
