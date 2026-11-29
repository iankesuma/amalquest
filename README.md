# AmalQuest

Tamagotchi islami untuk anak 5–9 tahun. Hewan peliharaan hanya tumbuh dari amal yang **diverifikasi orang tua**:
sholat 5 waktu, baca ayat, hafal doa, satu adab, sedekah.

- 15 hewan x 2 gaya (Roblox / Gemas) x 4 tahap evolusi
- Quest harian + PIN orang tua (3 mode: harian / ketat / longgar)
- Waktu sholat dihitung offline di HP (tanpa internet, tanpa API)
- Album 90 kartu (doa, adab, hadis)
- Raport mingguan + piagam bulanan
- 2 mini-game: Terbang ke Masjid, Bersih-bersih Kandang
- Offline, tanpa iklan, tanpa akun, data hanya di HP

## Build

```bash
node sync_www.js
# APK dibangun otomatis oleh GitHub Actions (.github/workflows/build-apk.yml)
```

Halaman QA: `?demo=1` menyemai data contoh, `?test=1` menjalankan 14 tes otomatis (judul dokumen berisi PASS/FAIL).

Dokumen produk: `PLAN.md`, `ASSETS.md`, `GAMES.md`, `karakter/` (di repo lokal Documents/AmalQuest).

## Konten

`python tools/validasi_konten.py` — memeriksa 83 kartu + 40 ayat (teks Arab, sumber, duplikat, panjang teks)
dan menulis `REVIEW-USTADZ.md`, checklist yang ditandatangani reviewer sebelum rilis.
Setelah semua dicentang, set `"reviewed": true` di `data/kartu.json` dan `data/ayat.json`.
