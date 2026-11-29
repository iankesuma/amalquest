"""validasi_konten.py — cek kualitas konten AmalQuest sebelum rilis.
Pakai: python validasi_konten.py
Output: ringkasan masalah + berkas REVIEW-USTADZ.md untuk ditandatangani reviewer.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KARTU = os.path.join(ROOT, "data", "kartu.json")
AYAT = os.path.join(ROOT, "data", "ayat.json")
OUT = os.path.join(ROOT, "REVIEW-USTADZ.md")

ARAB = re.compile(r"[\u0600-\u06FF]")

def main():
    kartu = json.load(open(KARTU, encoding="utf-8"))["kartu"]
    ayat = json.load(open(AYAT, encoding="utf-8"))["ayat"]
    masalah = []

    ids = {}
    for c in kartu:
        if c["id"] in ids:
            masalah.append(f"id ganda: {c['id']}")
        ids[c["id"]] = True
        if not c.get("judul"):
            masalah.append(f"{c['id']}: judul kosong")
        if not c.get("arti"):
            masalah.append(f"{c['id']}: arti kosong")
        if not c.get("sumber"):
            masalah.append(f"{c['id']}: sumber kosong")
        if c["tipe"] in ("doa", "hadis"):
            if not c.get("arab"):
                masalah.append(f"{c['id']}: teks Arab kosong")
            elif not ARAB.search(c["arab"]):
                masalah.append(f"{c['id']}: teks Arab tidak mengandung huruf Arab")
        if c["tipe"] == "adab" and len(c["arti"]) > 140:
            masalah.append(f"{c['id']}: adab terlalu panjang ({len(c['arti'])} char)")

    for a in ayat:
        for k in ("surah", "ayah", "globalAyah", "ar", "arti"):
            if not a.get(k):
                masalah.append(f"ayat {a.get('id','?')}: field {k} kosong")
        if not ARAB.search(a.get("ar", "")):
            masalah.append(f"ayat {a.get('id','?')}: teks Arab tidak valid")

    tipe = {}
    for c in kartu:
        tipe[c["tipe"]] = tipe.get(c["tipe"], 0) + 1

    print(f"kartu: {len(kartu)} ({tipe}) · ayat: {len(ayat)}")
    print(f"masalah: {len(masalah)}")
    for m in masalah[:20]:
        print(" -", m)
    if len(masalah) > 20:
        print(f" ... dan {len(masalah)-20} lainnya")

    lines = ["# Checklist review konten — AmalQuest", "",
             f"Total: **{len(kartu)} kartu** ({tipe}) + **{len(ayat)} ayat**. "
             f"Temuan otomatis: **{len(masalah)}**.", "",
             "Cara pakai: reviewer membuka app (Album & Ayat harian), lalu menandai tiap baris.", "",
             "| # | Jenis | Judul / Ayat | Sumber | Arab benar | Arti benar | Sumber benar |",
             "|---|-------|--------------|--------|-----------|-----------|--------------|"]
    i = 0
    for c in kartu:
        i += 1
        lines.append(f"| {i} | {c['tipe']} | {c['judul'][:44]} | {str(c.get('sumber',''))[:34]} | ☐ | ☐ | ☐ |")
    for a in ayat:
        i += 1
        lines.append(f"| {i} | ayat | {a['nama']} : {a['ayah']} | Qur'an/Kemenag | ☐ | ☐ | ☐ |")
    lines += ["", "---", "", "Setelah semua baris dicentang, tambahkan `\"reviewed\": true` pada "
              "`data/kartu.json` dan `data/ayat.json`, lalu naikkan versi."]
    open(OUT, "w", encoding="utf-8").write("\n".join(lines))
    print(f"checklist ditulis: {OUT}")
    return 1 if masalah else 0

if __name__ == "__main__":
    sys.exit(main())
