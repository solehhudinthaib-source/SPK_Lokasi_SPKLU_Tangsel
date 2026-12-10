"""SPK Pemilihan Lokasi SPKLU di Kota Tangerang Selatan (AHP + TOPSIS).

Jalankan:  .venv\\Scripts\\python.exe app.py   lalu buka http://127.0.0.1:5000
"""
import json
import os
import shutil

from flask import Flask, flash, redirect, render_template, request, url_for

from core import engine as E

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data", "data.json")
DATA_AWAL = os.path.join(BASE, "data", "data_awal.json")

app = Flask(__name__)
app.secret_key = "spk-spklu-tangsel"


def muat():
    if not os.path.exists(DATA):
        shutil.copy(DATA_AWAL, DATA)
    with open(DATA, encoding="utf-8") as f:
        return json.load(f)


def simpan(d):
    with open(DATA, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)


def hitung(d):
    ahp = E.ahp(d["ahp"])
    w = ahp["bobot"]
    jurnal = E.rating_jurnal(d["lokasi"], w)
    tp = E.topsis(d["lokasi"], w)
    rs = E.spearman([h["peringkat"] for h in jurnal], [h["peringkat"] for h in tp["hasil"]])
    return ahp, jurnal, tp, rs


@app.context_processor
def global_ctx():
    return {"KRITERIA": E.KRITERIA, "JENIS_GEDUNG": E.JENIS_GEDUNG}


@app.route("/")
def dashboard():
    d = muat()
    ahp, jurnal, tp, rs = hitung(d)
    urut = sorted(tp["hasil"], key=lambda h: h["peringkat"])
    lok = {L["nama"]: L for L in d["lokasi"]}
    seri = sum(1 for h in jurnal if h["peringkat"] == 1)
    return render_template("dashboard.html", d=d, ahp=ahp, urut=urut, lok=lok, rs=rs, seri=seri,
                           peta=json.dumps({"lokasi": [dict(L, nilai=next(h["nilai"] for h in tp["hasil"] if h["nama"] == L["nama"])) for L in d["lokasi"]],
                                            "spklu": d["spklu"]}))


@app.route("/lokasi")
def lokasi():
    d = muat()
    return render_template("lokasi.html", d=d)


@app.route("/lokasi/simpan", methods=["POST"])
def lokasi_simpan():
    d = muat()
    f = request.form
    try:
        lat, lon = float(f["lat"]), float(f["lon"])
        parkir = float(f["parkir_m2"])
    except ValueError:
        flash("Koordinat dan luas parkir harus berupa angka.", "error")
        return redirect(url_for("lokasi"))
    if not f["nama"].strip() or f["jenis_gedung"] not in E.JENIS_GEDUNG or parkir < 0:
        flash("Nama, jenis gedung, dan luas parkir wajib diisi dengan benar.", "error")
        return redirect(url_for("lokasi"))
    jarak, terdekat = E.spklu_terdekat(lat, lon, d["spklu"])
    data = {"nama": f["nama"].strip(), "kecamatan": f.get("kecamatan", "").strip(), "jenis_gedung": f["jenis_gedung"],
            "lat": lat, "lon": lon, "jarak_km": jarak, "spklu_terdekat": terdekat,
            "parkir_m2": parkir, "sumber_parkir": f.get("sumber_parkir", "").strip() or "Input pengguna"}
    if f.get("id"):
        for L in d["lokasi"]:
            if L["id"] == int(f["id"]):
                L.update(data)
        flash(f"Data '{data['nama']}' diperbarui. Jarak ke SPKLU terdekat dihitung ulang: {jarak} km.", "ok")
    else:
        data["id"] = max([L["id"] for L in d["lokasi"]] or [0]) + 1
        d["lokasi"].append(data)
        flash(f"Lokasi '{data['nama']}' ditambahkan. Jarak ke SPKLU terdekat: {jarak} km ({terdekat}).", "ok")
    simpan(d)
    return redirect(url_for("lokasi"))


@app.route("/lokasi/hapus/<int:i>", methods=["POST"])
def lokasi_hapus(i):
    d = muat()
    if len(d["lokasi"]) <= 2:
        flash("Minimal harus ada 2 lokasi.", "error")
    else:
        d["lokasi"] = [L for L in d["lokasi"] if L["id"] != i]
        simpan(d)
        flash("Lokasi dihapus.", "ok")
    return redirect(url_for("lokasi"))


@app.route("/reset", methods=["POST"])
def reset():
    shutil.copy(DATA_AWAL, DATA)
    flash("Data dikembalikan ke data awal penelitian.", "ok")
    return redirect(request.referrer or url_for("dashboard"))


@app.route("/ahp", methods=["GET", "POST"])
def ahp():
    d = muat()
    if request.method == "POST":
        try:
            a12, a13, a23 = (float(request.form[k]) for k in ("a12", "a13", "a23"))
            if min(a12, a13, a23) <= 0:
                raise ValueError
        except (KeyError, ValueError):
            flash("Nilai perbandingan harus angka lebih dari 0 (skala Saaty 1/9 – 9).", "error")
            return redirect(url_for("ahp"))
        d["ahp"] = [[1, a12, a13], [1 / a12, 1, a23], [1 / a13, 1 / a23, 1]]
        simpan(d)
        flash("Matriks perbandingan diperbarui.", "ok")
        return redirect(url_for("ahp"))
    return render_template("ahp.html", d=d, ahp=E.ahp(d["ahp"]))


@app.route("/perhitungan")
def perhitungan():
    d = muat()
    ahp, jurnal, tp, rs = hitung(d)
    return render_template("perhitungan.html", d=d, ahp=ahp, jurnal=jurnal, tp=tp,
                           SUB_BOBOT=E.SUB_BOBOT, SUB_JARAK=E.SUB_JARAK, SUB_PARKIR=E.SUB_PARKIR,
                           SKOR_GEDUNG=E.SKOR_GEDUNG)


@app.route("/hasil")
def hasil():
    d = muat()
    ahp, jurnal, tp, rs = hitung(d)
    baris = []
    for i, L in enumerate(d["lokasi"]):
        baris.append({"L": L, "j": jurnal[i], "t": tp["hasil"][i]})
    baris.sort(key=lambda b: b["t"]["peringkat"])
    sens = E.sensitivitas(d["lokasi"], ahp["bobot"])
    return render_template("hasil.html", d=d, ahp=ahp, baris=baris, rs=rs, sens=sens)


@app.route("/tentang")
def tentang():
    return render_template("tentang.html", d=muat())


if __name__ == "__main__":
    app.run(debug=True)
