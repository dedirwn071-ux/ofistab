# OfisTab

Penyesuaian di atas [Collabora Office for Android](https://www.collaboraoffice.org/post/build-code-android/)
untuk tablet Android arm64. Kode Collabora tidak disalin ke sini: workflow mengunduh tag di
`upstream.env`, menerapkan `patches/` dan `overlay/`, lalu membangun APK.

## Membangun

Tab **Actions** → **Build OfisTab APK** → **Run workflow**. Hasilnya artefak `OfisTab-arm64`.

Build pertama bisa berjam-jam. Kalau gagal karena waktu habis, jalankan lagi: hasil kompilasi
tersimpan di cache.

## Tanda tangan APK

Tanpa secret, tiap build memakai kunci sementara sehingga aplikasi lama harus dihapus dulu sebelum
memasang yang baru. Untuk kunci tetap, buat keystore dengan alias `ofistab`, lalu isi secret
`KEYSTORE_B64` (keystore dalam base64) dan `KEYSTORE_PASS`.

## Status terhadap PRD

| Item | Status |
|---|---|
| Fase 0: build Collabora di GitHub Actions | disiapkan, belum pernah dijalankan |
| Nama OfisTab, id paket, ikon sendiri | disiapkan |
| Tanpa izin INTERNET, antarmuka Inggris saja | disiapkan |
| Beranda tablet (kartu New, daftar Recent, sidebar) | ditulis, belum pernah dikompilasi |
| Bilah judul berwarna, Quick Access Toolbar, tombol File | ditulis, diperiksa di halaman uji |
| Halaman File: Info, Save, Save As, Export PDF, Print | ditulis, diperiksa di halaman uji |
| Tab ribbon tanpa Format dan Help | ditulis, belum dilihat di aplikasi |
| Tab Design (Word), Mailings, Animations | belum |
| Touch/Mouse Mode, kotak Search di bilah judul, Pinned/Downloads | belum |
| Templat naskah dinas, TERBILANG, Rupiah, F4 (Fase 2) | belum |
| Mail merge, KeyTips, Presenter View (Fase 3) | belum |

## Lisensi

Turunan Collabora Office, MPL-2.0.
