# Membuat gambar untuk laporan: diagram alur, grafik TOPSIS, grafik sensitivitas
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'aplikasi_spk_spklu'))
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from core import engine as E

D = os.path.dirname(__file__); G = os.path.join(D, 'gambar')
data = json.load(open(os.path.join(D, '..', 'aplikasi_spk_spklu', 'data', 'data_awal.json'), encoding='utf-8'))
L = data['lokasi']; w = E.ahp(data['ahp'])['bobot']
plt.rcParams['font.family'] = 'Times New Roman'

# 1. Diagram alur penelitian
langkah = ['Identifikasi masalah\n& studi literatur', 'Pengumpulan data\n(Google Maps, OSM)', 'Pembobotan\nkriteria (AHP)',
           'Perangkingan\ncara jurnal & TOPSIS', 'Uji sensitivitas\n& perbandingan', 'Implementasi\naplikasi web', 'Pengujian &\nkesimpulan']
fig, ax = plt.subplots(figsize=(10, 4.2)); ax.axis('off'); ax.set_xlim(0, 12); ax.set_ylim(0, 6.2)
pos = [(0.2, 3.6), (3.2, 3.6), (6.2, 3.6), (9.2, 3.6), (9.2, 0.4), (6.2, 0.4), (3.2, 0.4)]
for i, (t, (x, y)) in enumerate(zip(langkah, pos)):
    c = '#F6C90E' if i in (2, 3) else '#DEEAF6'
    ax.add_patch(FancyBboxPatch((x, y), 2.5, 1.9, boxstyle='round,pad=0.05', fc=c, ec='#1F3864', lw=1.3))
    ax.text(x + 1.25, y + 0.95, f'{i + 1}. ' + t, ha='center', va='center', fontsize=11.5)
for i in range(6):
    (x1, y1), (x2, y2) = pos[i], pos[i + 1]
    if y1 == y2: s0, e0 = ((x1 + 2.55, y1 + 0.95), (x2 - 0.05, y2 + 0.95)) if x2 > x1 else ((x1 - 0.05, y1 + 0.95), (x2 + 2.55, y2 + 0.95))
    else: s0, e0 = (x1 + 1.25, y1 - 0.05), (x2 + 1.25, y2 + 1.95)
    ax.annotate('', xy=e0, xytext=s0, arrowprops=dict(arrowstyle='->', lw=1.6, color='#1F3864'))
fig.savefig(os.path.join(G, 'alur_penelitian.png'), dpi=200, bbox_inches='tight'); plt.close(fig)

# 2. Grafik nilai preferensi TOPSIS
T = E.topsis(L, w)['hasil']
urut = sorted(range(len(L)), key=lambda i: T[i]['nilai'])
nm = lambda s: s.replace(' (Jl. Surya Kencana)', '').replace('Universitas Pamulang', 'Unpam').replace(' Kota Tangerang Selatan', '').replace(' Syarif Hidayatullah Jakarta', '')
fig, ax = plt.subplots(figsize=(8, 5.2))
col = ['#F6C90E' if T[i]['peringkat'] == 1 else '#1F6FEB' if T[i]['peringkat'] <= 3 else '#9DB0CC' for i in urut]
ax.barh([nm(L[i]['nama']) for i in urut], [T[i]['nilai'] for i in urut], color=col)
for k, i in enumerate(urut): ax.text(T[i]['nilai'] + 0.01, k, f"{T[i]['nilai']:.4f}".replace('.', ','), va='center', fontsize=9)
ax.set_xlim(0, 1); ax.set_xlabel('Nilai preferensi (C)'); ax.spines[['top', 'right']].set_visible(False)
fig.savefig(os.path.join(G, 'grafik_topsis.png'), dpi=200, bbox_inches='tight'); plt.close(fig)

# 3. Grafik sensitivitas bobot jarak (bobot lain disesuaikan proporsional)
pilih = {'Kawasan Puspiptek BRIN': '#C9A100', 'Institut Teknologi Indonesia': '#2BA471', 'Ocean Park BSD': '#1F6FEB', 'Stasiun Rawa Buntu': '#E5484D'}
idx = {l['nama']: i for i, l in enumerate(L)}
xs = [round(0.1 * k, 1) for k in range(1, 10)]
fig, ax = plt.subplots(figsize=(8, 4))
for n, c in pilih.items():
    ys = []
    for x in xs:
        sisa = w[1] + w[2]; ww = [x, (1 - x) * w[1] / sisa, (1 - x) * w[2] / sisa]
        ys.append(E.topsis(L, ww)['hasil'][idx[n]]['nilai'])
    ax.plot(xs, ys, marker='o', color=c, label=nm(n))
ax.axvline(w[0], ls='--', color='gray'); ax.text(w[0] + 0.01, 0.05, 'bobot AHP', color='gray', fontsize=9)
ax.set_xlabel('Bobot kriteria jarak (C1)'); ax.set_ylabel('Nilai preferensi (C)'); ax.set_ylim(0, 1)
ax.legend(fontsize=9, frameon=False); ax.spines[['top', 'right']].set_visible(False)
fig.savefig(os.path.join(G, 'grafik_sensitivitas.png'), dpi=200, bbox_inches='tight'); plt.close(fig)
print('ok')
