# OfisTab

Penyesuaian di atas [Collabora Office for Android](https://www.collaboraoffice.org/post/build-code-android/)
untuk tablet Android arm64. Kode Collabora tidak disalin ke sini: workflow mengunduh tag di
`upstream.env`, menerapkan `patches/` dan `overlay/`, lalu membangun APK.

## Membangun

Tab **Actions** → **Build OfisTab APK** → **Run workflow**. Hasilnya artefak `OfisTab-arm64`.

Satu build memakan sekitar 2 sampai 3 jam. Kalau gagal karena waktu habis, jalankan lagi: hasil
kompilasi tersimpan di cache.

## Tanda tangan APK

Tanpa secret, tiap build memakai kunci sementara sehingga aplikasi lama harus dihapus dulu sebelum
memasang yang baru. Untuk kunci tetap, buat keystore dengan alias `ofistab`, lalu isi secret
`KEYSTORE_B64` (keystore dalam base64) dan `KEYSTORE_PASS`.

## Templat naskah dinas

Beranda → **Official Templates**. Susunannya umum, belum dicocokkan dengan Peraturan ANRI maupun
tata naskah dinas instansi; periksa sebelum surat dikirim. Kop dan penandatangan bisa disimpan,
logo belum ada.

## Status terhadap PRD

| Item | Status |
|---|---|
| Fase 0: build di GitHub Actions | APK terbangun, belum diuji di tablet |
| Nama OfisTab, id paket, ikon sendiri | masuk APK, belum dilihat di perangkat |
| Tanpa izin INTERNET | diperiksa pada APK |
| Antarmuka Inggris saja | masuk APK, belum dilihat di perangkat |
| Beranda tablet (kartu New, daftar Recent, sidebar) | terkompilasi, belum dilihat di perangkat |
| Bilah judul berwarna, Quick Access Toolbar, tombol File | diperiksa di halaman uji, belum di perangkat |
| Halaman File: Info, Save, Save As, Export PDF, Print | diperiksa di halaman uji, belum di perangkat |
| Tab ribbon tanpa Format dan Help | masuk APK, belum dilihat di perangkat |
| Tab Design (Word), Mailings, Animations | belum |
| Touch/Mouse Mode, kotak Search di bilah judul, Pinned/Downloads | belum |
| Templat naskah dinas (9 jenis) dengan formulir isian | masuk APK; dokumen dibuka di Word, formulir diuji di browser, belum dilihat di perangkat |
| Ukuran kertas F4 di Layout > Size | masuk APK, belum dilihat di perangkat |
| TERBILANG, format Rupiah dan lokal id-ID, impor font (Fase 2) | belum |
| Mail merge, KeyTips, Presenter View (Fase 3) | belum |

## Lisensi

Turunan Collabora Office, MPL-2.0.
