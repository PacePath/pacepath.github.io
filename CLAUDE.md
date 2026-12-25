# PacePath

Aplikasi pencatat lari dan olahraga, tanpa framework. Pemilik berbahasa Indonesia: balas dalam bahasa Indonesia yang sederhana.

- Halaman depan: https://pacepath.github.io/ , aplikasi: /app/ , contoh berisi data rekaan: /app/?demo=1
- **Ubah hanya isi `sumber/src/`.** `index.html`, `app/`, `sw.js`, `shots/`, dan `audio/` di akar repositori adalah hasil bangun dan akan tertimpa.

## Membangun dan menerbitkan
```
cd sumber && python3 build.py          # menghasilkan sumber/site/ dan sumber/index.html
python3 -m http.server 8123 --directory site   # lihat di http://127.0.0.1:8123/app/?demo=1
cp -r site/. ..                        # salin hasil ke akar repositori, lalu commit
```
GitHub Pages menerbitkan cabang `main`. Perubahan di cabang lain baru tampil setelah digabung ke `main`.
Opsional: `shots.py` (gambar halaman depan; server 8123 harus hidup, lalu bangun lagi) dan `music.py` (musik; perlu Chrome, Playwright, ffmpeg, lalu bangun lagi).

## Peta kode (`sumber/src/`)
- `shell.html` kerangka; `app0`-`app4`, `appz` logika; `result.js` hasil latihan; `course.js` grafik rute; `audio.js` musik, efek suara, layar pembuka, kartu bilah sisi; `sync.js` sinkronisasi Supabase; `versi.js` muat ulang otomatis saat ada versi baru; `i18n.js` kamus Inggris
- `tokens.css` warna dan huruf; `style.css` dasar; `skin.css` tampilan terbaru, termasuk bagian "bilah sisi"
- `landing.*` halaman depan; `sw.js` mode tanpa internet
- Teks ditulis dalam bahasa Indonesia; terjemahan ditambahkan di `i18n.js` atau lewat `Q(id,en)`

## Aturan
- Jenis latihan hanya: lari, kekuatan, sepeda, renang, badminton, aktivitas luar
- Mengetuk hari di Beranda harus tetap di Beranda
- Jangan membuat data GPS atau kalori palsu; pertahankan label Dicatat/Dihitung; data contoh diberi tanda jelas
- Teks mode gelap harus terang; tampilan laptop tidak boleh terpotong; volume musik pelan dan bisa dimatikan
- Jangan pernah menyimpan kunci `service_role` atau kata sandi. Kunci di `sync.cfg.json` memang publik
- Jangan ubah `apk-build.txt` tanpa perlu: itu membangun APK baru dengan tanda tangan berbeda

## Uji
Di Windows pakai `.venv\Scripts\python.exe` (perintah `python3` mengarah ke Microsoft Store). Server 8123 harus hidup, lalu jalankan dari `sumber/`: `au`, `day`, `e2e`, `rs`, `rv`, `sp` (`.py`) dan `sync.js`, `test3.js` (Node + jsdom).
Jalankan `uji/siap.py` dulu sekali (membuat `uji/hasil/`). `e2e.py alur` dan `e2e.py layar 1 4` sampai `4 4` bisa dijalankan bersamaan supaya cepat.
`uji/versi.py` menguji muat ulang otomatis dengan server tiruannya sendiri (`situs_tiruan.py`).
Data uji adalah data rekaan dari `uji/siap.py`; hasil dan gambar masuk `uji/hasil/` (diabaikan Git). `shots.py` dan `music.py` masih memakai path Chrome Linux.

## Pekerjaan terbuka
Bilah sisi baru terbit 25 Des 2026 11.10, tetapi pemilik masih melihat versi lama (datar, putih) pukul 13.00. Penerbitannya sendiri benar. Tiga sebab sudah terbukti lewat tiruan: tab yang dibiarkan terbuka tidak pernah memeriksa versi, jaringan lambat (>3 detik) menampilkan simpanan, dan tab yang dibuka lewat "kembali" memakai simpanan browser tanpa bertanya ke server. Yang mana yang dialami pemilik tidak bisa dipastikan. Perbaikannya ada di `versi.js` dan `sw.js`, BELUM TERBIT; pendapat pemilik tentang bilah sisi baru belum ada.

Musik ditunda atas permintaan pemilik (25 Des 2026), dipasang lagi setelah semua selesai: ubah `MUSIK` menjadi `true` di `sumber/src/audio.js`. Sebelum itu periksa `musik.mp3`: ffmpeg bisa membacanya, tetapi Chrome 159 tanpa jendela di Windows menolak ("Unable to decode audio data") sehingga aplikasi merakit musik sendiri dan menjadi berat.
