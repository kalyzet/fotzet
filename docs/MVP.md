# MVP Release Changelog — Fotzet

Dokumen ini mencatat riwayat rilis dan perubahan (changelog) untuk MVP (Minimum Viable Product) Fotzet.

## [1.4.20] — 2026-12-22

### Added
- **Ekspor pemain CSV/XLSX** dari halaman `/players`:
  - **Tombol Ekspor** (ikon `Download`, outline) di sebelah kiri **Tambah Pemain** membuka `ExportPlayersDialog` baru (`apps/web/components/players/export-players-dialog.tsx`): checkbox **Semua Tim** (default) → saat dicabut muncul **daftar checkbox multi-tim** (gulir, `max-h-44`) berisi semua klub + Free Agent — **boleh memilih beberapa tim sekaligus**, segmented format **XLSX (default) / CSV**, baris ringkasan jumlah pemain, footer Batal + **Unduh**; pilihan di-reset setiap kali dialog dibuka; tombol Unduh aktif hanya bila cakupan valid dan jumlah baris > 0.
  - **Cakupan selalu seluruh data** — filter/search tabel diabaikan (pemanggilan memakai `players` mentah); keputusan desain sesuai permintaan user.
  - **Modul baru `apps/web/lib/export-players.ts`** (murni, teruji unit): `scopePlayers` (`all` / `selection` — `clubs: Array<number | null>` dengan `null` = Free Agent, multi-tim via Set), `buildExportRows` (13 kolom: No, Nama Pemain, Klub, No, Posisi, Posisi Cadangan, Umur, Tanggal Lahir, Kaki, Kebangsaan, Tinggi, Berat, Kapten; urut per nama; null → `-`), `buildCsv` (UTF-8 BOM + CRLF + quoting RFC4180), `exportCsv` (Blob + anchor), `exportXlsx` (import dinamis exceljs dengan fallback interop `mod.Workbook ?? mod.default?.Workbook` — named export CJS tidak reliable; header tebal gelap, freeze baris 1, autoFilter, lebar kolom otomatis, nama sheet = judul tabel).
  - **Dependensi baru `exceljs@4.4.0`** di `apps/web` (punya `browser` field → aman untuk Turbopack).
  - **Kamus**: +23 key `players.export.*` di `id.ts`/`en.ts` (`MessageKey` tetap compile-guard); label konfirmasi **"Unduh"/"Download"** agar unik dari tombol header saat role-locator testing.

### Verification
- Harness unit ekspor (esbuild bundle + node): **18 assertion lolos** untuk `scopePlayers` multi-tim (all, kombinasi klub+Free Agent, klub tunggal, free saja, selection kosong, id tak dikenal, urutan input bebas) + `buildCsv` (BOM, CRLF, quoting RFC4180, null → `-`, header 13 kolom).
- `pnpm lint` baseline 0 + `pnpm build` Next.js 16.5.1 sukses.
- Smoke browser end-to-end (16 step, semua `completed`, 0 error): login → `/players` → buka dialog Ekspor → uncheck Semua Tim → **centang dua checkbox sekaligus (Garuda United + Free Agent)** → format CSV → Unduh → toast **"Ekspor berhasil"** + dialog tertutup; screenshot memastikan posisi tombol Ekspor di kiri Tambah Pemain dan daftar checkbox tampil benar.

## [1.4.19] — 2026-12-16

### Added
- **Fitur ganti bahasa (Bahasa Indonesia / English)** — pilihan bahasa per akun, default Bahasa Indonesia, tanpa reload:
  - **Penyimpanan & API**: kolom baru `users.locale` (`VARCHAR(5) DEFAULT 'id'`, migrasi `0001_01_01_000016_add_locale_to_users_table`) + field `User.locale` (factory default `id`); endpoint baru `PUT /api/v1/auth/locale` (wajib login, validasi `one_of("id", "en")`, mengembalikan `User`).
  - **Frontend (`apps/web/lib/i18n/`)**: `LanguageProvider` dengan urutan prioritas akun (`me.locale`) → `localStorage fotzet.locale` → `id`; kamus `id`/`en` bertipe `MessageKey = keyof typeof id` (key hilang mengembalikan key-nya); `dateTag()` → `locale` `id-ID`/`en-GB`; `apiFetch` otomatis mengirim `Accept-Language` + `getCurrentLocale()`; skema Zod berupa fungsi per locale; seluruh teks UI disapu ke kamus (termasuk konfirmasi, sheet, workspace, database browser, sidebar `aria-label`, tombol lihat/sembunyikan password); radio **Bahasa Indonesia / English** di halaman Pengaturan — bahasa baru aktif setelah tombol Simpan dan bertahan setelah reload.
  - **Cakupan & keputusan**: label navigasi (Dashboard, Clubs, Players, Global/Club Workspace) tetap Inggris di kedua bahasa; nama data buatan user (klub/pemain/formasi) tidak diterjemahkan; metadata `<head>` Next.js tetap statis (server); komentar kode tetap Bahasa Indonesia.
- **Teks backend terlokalisasi** (mengikuti header `Accept-Language`, default `id`):
  - Modul baru `apps/api/src/i18n.rs`: `enum Locale { Id, En }` + `from_accept_language()`/`from_request()`, `t()`/`tf()` dengan kamus pesan (`invalid!`, rule validasi, 429/403, label field per path — termasuk path bersarang seperti `entries.0.jersey_number`), serta `classify()` yang mengenali ±16 pola pesan validasi Inggris (mengekstrak `min`/`max`) tanpa dependensi regex, dan `localize_invalid()` yang merangkum pesan ` (and N more errors)` terlokalisasi.
  - **15 pesan `invalid!`** kini memakai `t(...)` — handler berubah dari `Valid<T>` menjadi `ValidRequest<T>` agar bisa membaca locale dari request: login (email tidak terdaftar / password salah), restore backup (nama file tidak cocok), tambah/ubah skuad (pemain tidak ditemukan, nomor punggung ganda, entri ganda/non-anggota, peringkat kapten ganda), transfer (Free Agent ganda, klub sama/sama tujuan, nomor punggung tujuan).
  - **Render hook `with_errors` di `src/app.rs`**: renderer `InvalidInput` merender ulang body 422 terlokalisasi (kunci field + `message` ringkasan; pesan yang tidak cocok pola Inggris — mis. `invalid!` yang sudah terlokalisasi — dilewat apa adanya); renderer `TooManyAttempts` → body 429 terlokalisasi berisi detik tunggu; renderer `TokenMismatch` → 403 CSRF terlokalisasi. Renderer hanya mengambil alih ketika `expects_json()`, perilaku browser/redirect bawaan tidak berubah.

### Verification
- `cargo test --jobs 1` lolos seluruhnya: 4 unit test `i18n` (accept-language, klasifikasi pola, label path, ringkasan 422) + test fitur baru (pesan login & 422 validasi `Accept-Language: id` vs `en`, penolakan locale `fr` terlokalisasi) + seluruh suite lama tetap hijau (default `id` mempertahankan pesan lama).
- Smoke live via curl: `403 {"message":"Token CSRF tidak cocok."}`, `422 email wajib diisi.` / `The email field is required.`, login `Password salah.` / `Password is incorrect.` / `Email is not registered.`, dan `429 Terlalu banyak percobaan. Coba lagi dalam 6 detik.`
- Fase frontend terbukti lewat skenario browser: sesi baru → Pengaturan full English (radio English, `15 Des 2026` diganti `15 Dec 2026`), restore → full Indonesia; `npm run build` + ESLint baseline 0.

## [1.4.18] — 2026-12-16

### Changed
- **Lisensi proyek: PolyForm Noncommercial License 1.0.0**:
  - File `LICENSE` baru di root berisi teks lisensi lengkap + `Required Notice: Copyright Muhammad Haikal (https://github.com/kalyzet/fotzet)`.
  - Field `license` (`PolyForm-Noncommercial-1.0.0`) ditambahkan ke `apps/web/package.json`, `apps/api/Cargo.toml`, dan `services/tactical-engine/Cargo.toml`.
  - README mendapat bagian **Lisensi**: penggunaan pribadi/nonkomersial bebas; penggunaan komersial butuh lisensi dari pihak hak cipta.

## [1.4.17] — 2026-12-16

### Changed
- **Pesan error login kini spesifik per field** — sebelumnya `POST /auth/login` selalu mengembalikan pesan generik "These credentials do not match our records." untuk semua kegagalan, sehingga pengguna tidak tahu apakah email-nya salah ketik atau password-nya:
  - **Email tak terdaftar** → 422 dengan `errors.email: ["Email tidak terdaftar."].
  - **Password salah** → 422 dengan `errors.password: ["Password salah."].
  - Handler login di `apps/api` kini mencari user manual (`User::query` + `hash::check`) alih-alih memakai `auth.attempt`; jalur rate-limit 5/menit per email+IP tetap, termasuk `hit` di kedua cabang gagal, plus pembuatan hash dummy pada email tak dikenal agar waktu respons tidak membocorkan email mana yang terdaftar.
  - Auto-rehash bcrypt saat `BCRYPT_ROUNDS` berubah tetap dipertahankan (`hash::needs_rehash` + `update!`).
  - Frontend tidak diubah — `ApiError.fieldError()` yang ada sudah merender pesan merah di bawah input yang sesuai.

## [1.4.16] — 2026-12-16

### Fixed
- **Duplikasi posisi antara Primary dan Sub Position di form pemain** — sebelumnya: memilih posisi sebagai Sub lebih dulu lalu memilihnya juga sebagai Primary menyisakan posisi itu di **kedua field** (chip di daftar Sub disembunyikan oleh filter, tapi nilainya tetap tersimpan → ikut tampil di sheet detail):
  - **Chip posisi utama di daftar Sub kini tampil dinonaktifkan** (abu redup, `disabled`, tooltip "Sudah menjadi posisi utama") alih-alih disembunyikan — semua 12 posisi selalu tampil.
  - **Auto-bersih saat memilih Primary** — `onValueChange` Select Primary otomatis melepas posisi baru dari `secondary_positions`, sehingga data tidak pernah dobel.
  - **Bersih saat load mode Edit** — data lama yang sudah dobel difilter begitu form dibuka (tersimpan bersih saat disimpan ulang).
  - **Sheet detail pemain** — daftar Sub Position memfilter posisi yang sama dengan Primary (menangani data lama yang sudah tersimpan dobel).
  - Chip Sub yang sudah terpilih (biru) tetap bisa diklik untuk batal-pilih (toggle off).

## [1.4.15] — 2026-12-16

### Changed
- **Pembersihan total ESLint `apps/web` — 25 masalah → 0** (sebelumnya 4 error + 21 warning):
  - **16 unused import/variabel dihapus** — `use` dari `react` (5 file halaman), `RotateCcw`, `Shield, Move, Check`, `Label`, `Hash`, `API_URL` di `lib/formations.ts` & `lib/tactics.ts`, serta setter `setPendingName` yang tak pernah dipanggil di `backup-section`.
  - **`watch()` → `useWatch()`** di `player-form-dialog` & `transfer-dialog` — menghapus 2 warning `react-hooks/incompatible-library` sekaligus membuka kedua komponen yang sebelumnya **di-skip total oleh React Compiler** (efek sampingnya: efek `set-state` lama di dalamnya ikut baru terdeteksi, lihat Fixed).
  - **3 warning `@next/next/no-img-element` di-suppress dengan justifikasi** (`club-logo`, `player-avatar`, `player-form-dialog`) — `<img>` dipertahankan karena `photoUrl`/preview memakai URL `data:`/`http` eksternal yang tak didukung `next/image` (butuh `remotePatterns` dan tidak mendukung skema `data:`).
  - **Prop mati `onOpenChangeChange` dihapus** dari `PlayerFormDialog` (deklarasi tanpa pemanggil).

### Fixed
- **4 error `react-hooks/set-state-in-effect` diperbaiki dengan pola resmi React "adjusting state during render" / promise chain:**
  - `edit-squad-dialog` — reset `rows` saat `open`/`squad` berubah pindah dari `useEffect` ke render-adjustment (`prevOpen`/`prevSquad`).
  - `backup-section` — `refresh()` diubah dari `async/await` menjadi promise chain (`.then/.catch/.finally`) agar setState hanya tercapai di callback.
  - `database-browser` — `loadTables` diubah ke promise chain (auto-select tabel pertama sekalian menyalakan loading baris); `setRowsLoading`/`setRowsError` keluar dari body effect dan pindah ke `selectTable()` + helper baru `changeOffset()` (pagination).
  - `player-form-dialog` (efek hitung umur dari tanggal lahir + efek reset form saat buka/tutup) dan `transfer-dialog` (efek reset saat tutup) → render-adjustment dengan sentinel `prevOpen`/`prevPlayer`/`prevDateOfBirth` — efek-efek ini sebelumnya lolos karena komponen di-skip React Compiler akibat `watch()`; perilaku dijaga identik dengan versi `useEffect` lama.

## [1.4.14] — 2026-12-15

### Changed
- **Mode Presentasi (`Mode Presentasi`) dirombak total**:
  - **Sidebar aplikasi ikut tersembunyi** — overlay presentasi dinaikkan ke `z-[300]` (sidebar memakai `--z-sidebar: 200` sehingga sebelumnya tampil di atas overlay).
  - **Lapangan diganti dengan tactical board sungguhan** — placeholder horizontal "Skenario Taktik Berjalan" dihapus; kini memakai `TacticalBoard` **read-only** (prop baru `readOnly` → `pointer-events-none`) dengan tampilan identik halaman workspace (pitch vertikal `aspect-[3/4]`, avatar pemain + jersey + nama, bidak lawan bordir merah, marker bola).
  - **Data bidak sinkron real-time** — memakai `pieces`/`opponents`/`ball` dari Langkah aktif yang sama dengan workspace (bergerak/geser frame langsung terlihat di kedua tempat).
  - **Kontrol playback lengkap**: tombol `◀`/`▶` untuk **slide manual per langkah** (bebas maju/mundur tanpa aturan "langkah kosong" dan tanpa membuat langkah baru — read-only), **Putar/Jeda** (maju), **Mundur/Jeda** (playback balik arah), dan **Reset** (lompat instan ke Langkah 1).
  - State baru `playDirection: 1 | -1` — efek playback kini berjalan dua arah (berhenti otomatis di ujung arah, Langkah kosong tetap dilewati); tombol Play toolbar utama juga arah-aware (`togglePlay(1)`).

### Fixed
- **Presentasi kini menutup layar secara penuh** — overlay di-portal ke `document.body` (`createPortal`) sehingga `fixed inset-0` selalu menutup viewport tanpa bergantung pada ancestor, dan latar diubah menjadi **solid `bg-black`** (sebelumnya `bg-black/95 backdrop-blur` masih menyisakan bayangan halaman di belakang).
- **Bagian atas lapangan tidak lagi tertimpa header** — area lapangan presentasi memakai alignment tanpa `items-center` + `pt-5` (jarak ke header), dan board diberi prop `className` baru (`h-full w-auto max-w-full`) agar **fit tinggi area** (rasio 3/4 dijaga) — lapangan selalu tampil penuh tanpa scroll dan tanpa terpotong.

## [1.4.13] — 2026-12-15

### Added
- **Sistem "Langkah" (keyframe) di Tactical Workspace** — bar tipis `Langkah n / total` dengan tombol `◀`/`▶` tepat di atas lapangan (selebar board `max-w-lg`), masing-masing Langkah adalah **frame snapshot** posisi bidak pemain, bidak lawan, dan bola:
  - **Data**: field baru `doc.steps[]` (`{ players, opponents, ball }` per Langkah) — **maksimal 10**; dokumen lama otomatis dinormalisasi jadi 1 Langkah dari snapshot top-level; field top-level `players`/`opponents`/`ball` selalu di-mirror ke Langkah aktif saat **Simpan Taktik** & **Export JSON** (kompatibilitas mundur). Tanpa perubahan backend (JSONB bebas).
  - **Panah `▶`**: maju 1 Langkah; di Langkah terakhir (bila < 10) **membuat Langkah baru berupa clone** Langkah sekarang (tinggal drag ke posisi baru); **dinonaktifkan bila Langkah sekarang kosong** (harus ada minimal 1 bidak pemain/lawan — bola tidak dihitung) atau sudah di Langkah ke-10.
  - **Panah `◀`**: mundur 1 Langkah (boleh dari Langkah kosong), nonaktif di Langkah 1.
  - **Playback nyata** (mengganti timer simulasi 0–3): `Putar` maju ke Langkah terisi berikutnya tiap 1,5 dtk — **Langkah kosong tidak dibaca/dilewati**, berhenti otomatis di Langkah terisi terakhir (no-op bila sudah di akhir); **Reset** = stop + **lompat instan** ke Langkah 1 (tanpa animasi); slider & label `Langkah n/total` di toolbar kini memakai Langkah sungguhan, `Durasi` dihitung dinamis `(nLangkahTerisi − 1) × 1,5 dtk`; mode Presentasi ikut menampilkan Langkah nyata.
  - **Animasi**: transisi CSS `left/top` **900 ms ease-in-out** pada bidak pemain, bidak lawan, dan bola **hanya untuk perubahan posisi** — kemunculan/hilangnya objek (pemain masuk/keluar, lawan ditambah/dihapus, bola on/off) tampil **instan** (mount/unmount, tanpa animasi); transisi dimatikan selama drag (bidak ikut kursor 1:1) dan saat lompatan instan (Reset/ganti skenario) via prop baru `instant` pada `TacticalBoard`.
  - Semua edit bidak/bola kini ditulis ke **Langkah aktif** saja (Langkah lain tidak tersentuh); `isDirty` tetap menandai perubahan posisi.

## [1.4.12] — 2026-12-14

### Changed
- **Lapangan tactical board dibersihkan total** — label "Skenario: …" (sisa overlay terakhir di pojok katas lapangan) dihapus; kini lapangan **bersih tanpa teks apa pun**, hanya berisi pitch SVG + bidak pemain + bidak lawan + bola. Nama skenario tetap terlihat di tab Skenario (kiri) dan section "Pengaturan Skenario".

## [1.4.11] — 2026-12-14

### Changed
- **Tombol on/off bola dipindahkan dari lapangan ke container Squad** — kini berada di **samping kiri tombol tambah lawan (UserPlus)**, urutan header: `Squad … [⚽][+ lawan][badge "n di lapangan"]`.
  - Tampilan sama seperti sebelumnya: gambar bola lingkaran (crop `scale-1.75`) — saat **ON** menyala (`ring-primary` + glow hijau), saat **OFF** redup grayscale.
  - Ukuran menyesuaikan header panel (`h-7 w-7` sejajar `size="icon-sm"`).
  - Overlay header lapangan kini hanya berisi label "Skenario: …" (tombol ⚽ dihapus dari sana).
  - `SquadListPanel` mendapat props opsional `ballVisible` / `onToggleBall` — halaman formations tidak mengirimnya sehingga tidak ikut berubah.

## [1.4.10] — 2026-12-14

### Added
- **Rename skenario inline** — tab skenario aktif kini menampilkan ikon **Pencil** di samping kiri tombol ×:
  - Klik pensil → nama berubah jadi input inline (`autoFocus` + select-all, `maxLength` 50, latar `background` agar kontras di tab aktif).
  - **Enter** atau klik di luar (blur) = simpan via `PUT /tactical_scenarios/{id}` (`updateScenario`), **Esc** = batal; nama kosong/tanpa perubahan = disimpan apa adanya (tanpa request).
  - Sukses/gagal ditandai toast; nama baru langsung ter-update di tab, header lapangan, dan section "Pengaturan Skenario".
  - Ikon pensil tampil pada tab **aktif** (termasuk saat hanya ada 1 skenario — rename tetap bisa, hanya × yang tetap disembunyikan); saat mode edit, pensil & × disembunyikan.

### Fixed
- Klik tab skenario yang **sudah aktif** tidak lagi memicu dialog "perubahan belum disimpan" / reload dokumen (guard `scenario.id === activeScenarioId` early-return) — sekaligus mencegah konfirmasi muncul saat klik area tab saat sedang rename.

## [1.4.9] — 2026-12-14

### Added
- **Bidak lawan (opponent) di Tactical Board** — tombol `UserPlus` merah (`variant="destructive"`, `size="icon-sm"`) di panel Squad, **di kiri label badge "n di lapangan"**:
  - Klik menambah 1 bidak lawan; maksimal **11** (tombol nonaktif + title "Maksimal 11 bidak lawan" saat penuh).
  - Tampilan: avatar `default_player.png` (`PlayerAvatar` tanpa foto) dikelilingi **bordir merah** `ring-2 ring-destructive` — tanpa label.
  - Posisi awal berupa **grid bertahap** (`x = 30 + (n%4)·15`, `y = 35 + ⌊n/4⌋·20`) agar tidak menumpuk.
  - **Drag bebas** dengan sistem yang sama persis bidak lain (pointer capture, threshold 16px, clamp % 5–95); tidak memicu highlight panel squad.
  - **Hapus**: lepaskan kursor **di luar area lapangan** (termasuk di atas panel Squad) setelah digeser → bidak lawan hilang; klik tanpa geser = tidak terhapus.
  - Disimpan di field baru `doc.opponents[]` (`{ id, position }`, opsional agar dokumen lama tetap valid) — ikut **Simpan Taktik** & **Export JSON**; tanpa perubahan backend (JSONB bebas).
- `SquadListPanel` mendapat props opsional `onAddOpponent` / `opponentCount` — halaman formations tidak mengirimnya sehingga tampilan & perilaku formations tidak berubah.
- Badge "n di lapangan" tetap hanya menghitung bidak pemain skuad (bukan bidak lawan).

## [1.4.8] — 2026-12-14

### Changed
- **Konfirmasi di halaman `/tactics` tidak lagi memakai dialog bawaan browser** ("localhost:3000 menyatakan…") — diganti AlertDialog terpusat (Base UI, muncul di tengah layar) yang konsisten dengan halaman lain:
  - `/tactics` — hapus taktik (`Hapus taktik "…"?` + deskripsi, tombol **Hapus** merah/`destructive`, Batal).
  - Workspace taktik — pindah skenario saat ada perubahan belum disimpan (tombol **Pindah tanpa simpan**) dan hapus skenario (tombol **Hapus** merah).
- Komponen baru `components/ui/confirm-dialog.tsx` — hook `useConfirm()` pengganti `window.confirm()`: `await confirm(pesan, { title, confirmLabel, destructive })` → `Promise<boolean>`, dirender sekali via `{dialog}` di tree (tanpa perlu provider di layout).

## [1.4.7] — 2026-12-14

### Added
- **Panel Squad di sebelah kanan Tactical Board** — daftar pemain skuad (diurutkan per posisi) tampil di samping lapangan; badge `{n} di lapangan`. Pemain yang sudah menjadi bidak otomatis hilang dari list dan **kembali muncul** saat bidak-nya di-drop ke panel.
- **Drag pemain squad → lapangan menjadi bidak** — sistem drag sama persis halaman formations (pointer capture, threshold 16px, ghost mengikuti kursor, deteksi drop via `elementFromPoint`); drop bebas di mana pun di lapangan (koordinat % 5–95) membuat bidak baru di titik tersebut. Bidak tersimpan di `doc.players[]` dokumen skenario (ikut tersimpan saat **Simpan Taktik**).
- **Drag bidak** — geser posisi bebas (tanpa tukar pemain); drop ke panel squad mengembalikan pemain ke list dan menghapus bidak. Pemain yang sudah di lapangan tidak bisa didrag dari list (anti-duplikat).
- **Bola dapat digeser** — marker bola kini draggable dengan sistem drag yang sama (threshold + clamp 5–95, tahan koordinat saat di atas panel squad); toggle bola berupa **gambar bola (`public/ball.jpg`, crop lingkaran + zoom `scale-1.75` agar bola penuh tanpa latar putih) di pojok kanan atas lapangan** — saat aktif tombol menyala (glow `ring-primary`, warna penuh) dan bola muncul di lapangan, saat nonaktif tombol redup grayscale dan bola tersembunyi. Marker bola di lapangan juga memakai gambar yang sama (crop lingkaran, tanpa latar putih).
- **Drag bola diperbaiki** — `<img>` bola kini `draggable={false}` + `onDragStart` dibatalkan (mencegah drag native browser yang menampilkan ghost gambar dan memicu `pointercancel` yang membatalkan drag pointer), pointer capture dipasang di elemen target seperti bidak. `PlayerAvatar` juga diberi `draggable={false}` agar drag bidak (formations & workspace) bebas dari efek drag native yang sama.
- Komponen baru `components/tactics/tactical-board.tsx` — tactical board interaktif (bidak + bola) yang memakai `PitchField` bersama halaman formations.

### Changed
- `SquadListPanel` (formations) mendapat props opsional `onDropOnBoard`, `badgeLabel`, `hint` — perilaku halaman formations tidak berubah (default tetap slot `data-slot-index` + badge "n/11 BEST XI").
- **Teks overlay di lapangan dibersihkan** — "Schema Version", "Orientasi", "Tactical Board Active", dan pesan "Seret pemain dari panel…" dihapus; overlay header kini `pointer-events-none` (hanya tombol ⚽ yang `pointer-events-auto`) agar area atas lapangan bebas untuk drag.

## [1.4.6] — 2026-12-14

### Changed
- **Tactical Board workspace taktik dibuat vertikal** — lapangan simulasi (grid sederhana) diganti lapangan vertikal `aspect-[3/4]` dengan markup SVG yang **sama persis** halaman formations (stripes, garis tengah, kotak penalti, gawang, sudut). Overlay tetap ada di dalam lapangan: label skenario + toggle Bola (atas), pesan bantu (tengah), Schema Version/Orientasi (bawah).
- **Layout workspace ditukar** — mengikuti pola halaman formations (`xl:grid-cols-3`):
  - **Kiri (1 kolom):** section **Skenario** (tabs + form "Tambah Skenario" — sebelumnya baris full-width di atas), **Instruksi Taktik**, dan **Pengaturan Skenario**.
  - **Kanan (2 kolom):** Tactical Board vertikal + toolbar animasi timeline.
  - Toolbar atas (Kembali/Simpan/Export/Mode Presentasi) tidak berubah.
- **Komponen baru `components/formations/pitch-field.tsx`** — SVG lapangan bersama; `FootballPitch` (formations) kini memakai komponen ini sehingga tampilan lapangan formations & taktik dijamin identik.

## [1.4.5] — 2026-12-14

### Added
- **Pengelompokan pemain per status/klub di halaman `/players`** — daftar pemain tidak lagi satu tabel panjang (halaman lebih lega):
  - **Card memanjang per grup** urut: **Free Agent di paling atas** (pemain baru otomatis masuk sini), lalu satu card per **klub** urut A–Z. Card berisi logo klub (`ClubLogo`) atau ikon Free Agent, nama, badge jumlah pemain, dan chevron.
  - **Klik card → accordion** tabel `PlayerTable` muncul di bawahnya (default **semua tertutup**); klik lagi menutup. Tabel, baris, menu Detail/Edit/Delete, dan seluruh fitur lain (search, filter posisi/status, dialog add/edit/transfer/delete, empty state) **persis seperti sebelumnya** — pengelompokan murni frontend dari `club_id`/`status` yang sudah ada, tanpa ubah API.
  - Grup yang kosong akibat search/filter tidak ditampilkan; bila seluruh hasil filter kosong, pesan "Tidak ada pemain ditemukan" tampil seperti biasa. Klub yang tak ada di daftar klub (mis. terhapus) diberi label fallback `Klub #id`.
  - Setelah **create player sukses**, grup Free Agent dibuka otomatis sehingga pemain baru langsung terlihat.
  - **Filter status di toolbar dihapus** (chip "All Status / Active / Free Agent") — pengelompokan per grup sudah mewakilinya; search dan filter posisi tetap ada.
  - **Sorting di setiap tabel** — chip dropdown `ArrowUpDown` di kolom terakhir header tabel (menampilkan urutan aktif) dengan opsi: **Nama A–Z**, **Nama Z–A**, **Umur Termuda → Tertua**, **Umur Tertua → Termuda**. Berlaku sama untuk semua grup (state bersama di halaman), pemain tanpa umur selalu di urutan paling bawah, dan hasil sort dipakai sebelum pengelompokan.
  - Komponen baru `components/players/player-group-list.tsx`; `PlayerTable` kini punya prop opsional `bare` (tanpa bungkus card) agar menyatu dengan chrome card grup.

## [1.4.4] — 2026-12-14

### Fixed
- **Korupsi `player.attributes` (objek indeks-karakter "0: {, 1: \"" di Atribut Tambahan)** — akar masalah ditemukan di dua lapis:
  - **Backend:** field form (multipart/urlencoded, dipakai frontend via FormData) selalu didekode framework menjadi `Value::String` berisi teks mentah — `serde_json::Value` tidak pernah di-parse dari teks form. Handler `store`/`update` pemain kini menjalankan `parse_form_json` sehingga `attributes` dan `secondary_positions` tersimpan sebagai **objek/array JSON asli**, bukan string terbungkus. Request JSON body (seperti pada test) tetap berjalan normal.
  - **Frontend:** karena API pernah mengembalikan `attributes` sebagai string, `{ ...(player?.attributes ?? {}) }` pada form dialog meng-*spread* string menjadi objek `{0:'{',1:'"',...}` yang ikut tersimpan (dan terus membesar tiap simpan-ulang). Perbaikan:
    - Helper baru `parseAttributes()` (`lib/types/player.ts`): menormalkan string JSON (maks. 3 tingkat bungkusan) menjadi objek; nilai non-objek → `{}`.
    - `visibleAttributes()` kini memakai `parseAttributes` dan **membuang key numerik** (sisa korupsi) selain kunci internal — section "Atribut Tambahan" kembali bersih tanpa data lama perlu dihapus manual.
    - `resolveAge()` membaca umur kunci lewat `parseAttributes` (aman terhadap data string).
    - Form dialog (baca & simpan): status Kunci Umur dipulihkan dari `parseAttributes`; saat simpan, hanya atribut custom yang disalin (key internal diisi ulang dari form, key numerik korupsi dibuang) — **self-healing**: pemain tersimpan ulang otomatis membersihkan datanya.
    - Tipe `Player.attributes` dilebarkan menjadi `Record<string, unknown> | string | null`.
- **Dialog Add Player masih terisi data pemain terakhir yang diedit** — akar masalah: `reset(values)` pada react-hook-form **menjadikan values tersebut defaultValues baru** (lihat `_reset`: `_defaultValues = updatedValues`), sehingga `reset()` tanpa argumen saat dialog ditutup justru mengembalikan data pemain terakhir, dan saat Add Player dibuka form tidak di-reset (tidak ada branch yang cocok). Perbaikan di `player-form-dialog.tsx`:
  - Saat edit: `reset(data, { keepDefaultValues: true })` agar data pemain tidak pernah menggantikan defaultValues.
      - Efek dirapikan jadi tiga cabang eksplisit: tutup → reset; buka-edit → isi data; buka-Add → `reset()` ke defaultValues kosong + bersihkan pratinjau foto/umur.

### Changed
- **Avatar Daftar Pemain Skuad (halaman detail klub)** — pemain **dengan nomor punggung** tetap menampilkan nomornya di lingkaran avatar; pemain **tanpa nomor punggung** kini menampilkan foto profil (`PlayerAvatar`: foto pemain bila ada, jika tidak `/default_player.png`) — sebelumnya menampilkan inisial huruf pertama nama.
- **Posisi tombol close notifikasi** — tombol `X` pada toast (sonner `closeButton`) kini berada di **pojok kanan atas** notifikasi (bawaan sonner: pojok kiri atas). Override variabel CSS `--toast-close-button-*` di `app/globals.css` dengan selector lebih spesifik agar menang atas CSS sonner yang disuntik runtime.

### Tests
- Test feature baru `form_encoded_json_fields_are_stored_as_real_json` (`apps/api/tests/players.rs`): POST + PUT via `.form()` (urlencoded, meniru FormData) dengan `attributes`/`secondary_positions` sebagai teks JSON — respons wajib berupa objek/array asli. 13 test players lolos.

## [1.4.3] — 2026-12-14

### Added
- **Tombol Close pada Notifikasi** — `<Toaster />` (sonner) kini memakai `closeButton`, sehingga semua toast (success/error/warning) punya tombol `X` di pojok kanan atas untuk menutup lebih cepat.
- **Fitur Kunci Umur pada Form Pemain** — checkbox "Kunci umur" di dekat kolom Age pada dialog Add/Edit Player:
  - Saat aktif, angka umur tidak lagi tersinkronisasi otomatis dengan Tanggal Lahir (edit umur tidak mengubah tanggal lahir, dan sebaliknya); saat dinonaktifkan, umur kembali sinkron dari tanggal lahir.
  - Status kunci + umur manual disimpan ke kolom JSON `attributes` pemain (`age_locked`, `manual_age`) — tanpa migrasi database.
  - Umur kunci dipakai saat tampil di tabel pemain dan Detail Pemain (`resolveAge`), bukan dihitung ulang dari tanggal lahir.
  - Kunci internal (`age_locked`, `manual_age`) tidak ditampilkan di section "Atribut Tambahan" Detail Pemain (`visibleAttributes`); section disembunyikan bila hanya berisi kunci internal.

### Changed
- **Avatar Recent Players di Dashboard** — daftar Recent Players pada halaman dashboard kini memakai komponen `PlayerAvatar` (foto pemain atau `/default_player.png`), sebelumnya memakai lingkaran inisial huruf manual.
- **Status Detail Pemain** — badge status di Detail Pemain kini menampilkan **nama klub** tempat pemain aktif (sebelumnya teks generik "Aktif di Klub"); tanpa klub tetap "Free Agent".
- **Urutan Squad Berdasarkan Posisi** — daftar pemain di Squad Overview halaman detail klub dan panel Squad pada editor formasi kini diurutkan posisi standar **GK → Defender → Midfielder → Forward (GK ke ST)**, dengan tie-break nama (`sortByPosition` di `lib/types/player.ts`).

## [1.4.2] — 2026-12-13

### Added
- **Transfer Free Agent + From Club Otomatis** — perbaikan menyeluruh dialog Transfer Player:
  - **From Club otomatis**: klien tidak lagi mengirim `from_club_id` — backend menurunkannya dari keanggotaan aktif pemain (mustahil salah catat). Di UI, From Club menjadi tampilan read-only (nama klub atau "Free Agent") yang terisi begitu pemain dipilih.
  - `GET /api/v1/players` kini menyertakan `club_id` (klub aktif pemain, `null` = Free Agent) pada tiap baris daftar pemain.
  - Opsi **Free Agent** pada dropdown To Club (nilai `0` di UI, dikirim sebagai `null` ke API); opsi dinonaktifkan bila pemain sudah Free Agent atau klub tujuan sama dengan klub asal.
  - Backend `POST /api/v1/players/{player}/transfer`: `to_club_id` bertipe **nullable** (migrasi `0001_01_01_000015_make_player_transfers_to_club_nullable.rs`):
    - Transfer **ke Free Agent** (`to_club_id: null`) menonaktifkan keanggotaan aktif pemain tanpa membuat keanggotaan baru.
    - Transfer **dari Free Agent** (pemain tanpa keanggotaan aktif) otomatis tercatat sebagai `from_club_id: null` lalu membuat keanggotaan baru + validasi nomor punggung.
    - Transfer tanpa perubahan (pemain Free Agent → Free Agent) dan klub asal = klub tujuan ditolak `422`.
  - Field **Jersey Number** pada dialog hanya ditampilkan bila tujuan transfer adalah klub nyata.
  - Label riwayat transfer menampilkan **"Free Agent"** untuk klub `null` (detail sheet pemain & tabel riwayat).
- **Perbaikan label select Transfer Player** — dropdown pemain/To Club kini menampilkan **nama** (sebelumnya ID mentah). Penyebab: `SelectValue` Base UI membaca prop `items` pada `Select.Root`, bukan children `SelectItem`.

### Fixed
- **Select terkontrol/tidak terkontrol** — error console terkait perubahan input tak terkontrol → terkontrol pada select transfer diselesaikan dengan `value={... || null}` (pada Base UI, `null` = terkontrol "tanpa pilihan", `undefined` = uncontrolled).

### Tests
- 12 test feature (`apps/api/tests/players.rs`) termasuk 3 baru: transfer ke Free Agent menonaktifkan keanggotaan, transfer dari Free Agent bergabung ke klub, dan transfer tanpa perubahan (Free Agent → Free Agent) ditolak `422`.

## [1.4.1] — 2026-12-13

### Added
- **Avatar Default Klub** — `assets/default_club.jpg` disalin ke `apps/web/public/default_club.jpg` dan ditampilkan sebagai gambar alternatif untuk klub yang belum memiliki logo (sebelumnya inisial huruf/huruf pertama).
- Komponen baru `ClubLogo` (`components/clubs/club-logo.tsx`): profil **lingkaran** (`rounded-full`, meniru avatar pemain) berukuran `sm`/`md`/`lg`, memakai logo klub bila ada, jika tidak memakai `/default_club.jpg`.
- Penerapan di kartu klub (`ClubCard`), daftar klub dashboard, header detail klub (ukuran `lg`), dan pratinjau logo pada form edit club ikut dipotong lingkaran.

## [1.4.0] — 2026-12-13

### Added
- **Database Browser** (halaman `/database`, akses via item "Database" di dropdown akun pada sidebar — Pengaturan, Database, Keluar):
  - `GET /api/v1/database/tables` — daftar tabel skema `public` lengkap dengan jumlah baris per tabel.
  - `GET /api/v1/database/tables/{table}/rows?limit=&offset=` — metadata kolom (nama, tipe data, nullable), total baris, dan isi baris sebagai JSON (limit default 50, di-cap maks. 100, offset ≥ 0).
  - **Read-only penuh:** tidak ada endpoint yang mengubah atau menghapus data apa pun.
  - Keamanan: nama tabel divalidasi terhadap `information_schema.tables` sebelum di-embed ke SQL (escape identifier `"`), seluruh endpoint wajib autentikasi, dan nilai kolom bernama `password` selalu ditampilkan sebagai `•••`.
  - UI: panel kiri daftar tabel + badge jumlah baris; panel kanan menampilkan nama tabel, badge total, chip kolom (`nama · tipe`), tabel data (scroll horizontal, header sticky, sel ter-truncate dengan tooltip, `NULL` miring, nilai object/JSON di-stringify), dan footer paginasi "Baris X–Y dari N" dengan tombol Sebelumnya/Berikutnya; state loading (skeleton), empty state, dan error via toast.

### Tests
- 6 test feature baru (`apps/api/tests/database.rs`): tamu ditolak (401), daftar tabel + row count, respons rows (kolom/data/total), tabel tak dikenal (404), limit di-cap 100, dan masking password.

## [1.3.0] — 2026-12-13

### Added
- **Squad List + Drag & Drop di Tactical Board** (halaman buat/edit formasi):
  - Panel **Squad** di sisi kanan Tactical Board berisi daftar pemain klub yang **belum** berada di lapangan, dilengkapi badge progres **`n/11 BEST XI`** dan hint seret-and-drop.
  - **List → lapangan:** seret pemain dari list ke bidak slot — slot kosong langsung terisi; slot terisi penghuni lama otomatis kembali ke list (model swap, tidak mungkin ada pemain dobel).
  - **Lapangan → list:** seret bidak ke panel Squad untuk mengosongkannya — bidak tetap di posisinya dengan status kosong dan pemain muncul kembali di list.
  - **Lapangan → lapangan:** jatuhkan pada bidak lain untuk tukar posisi; jatuhkan pada area kosong untuk geser koordinat (perilaku lama tetap ada).
  - Highlight ring pada semua bidak saat drag aktif + highlight panel Squad saat bidak lapangan di-drag.
  - Marker bidak berisi pemain kini menampilkan **profil lingkaran (foto/default)**, **nomor punggung**, dan **label nama maks. 15 karakter** dengan animasi marquee (teks bergeser ke kiri) saat hover sehingga nama lengkap tetap terbaca.
  - Dropdown "Pemain di Slot Ini" di panel kiri memakai aturan swap yang sama dan menandai pemain yang sudah di lapangan.
- **Tactical Overview Dinamis** (halaman detail klub): section kini menampilkan tactical plan terakhir (nama, kategori, jumlah scenario, tanggal update) dengan tombol "Buka Workspace"; tombol "Kelola Tactics" di header section; EmptyState kini punya action "Buat Tactical Plan" yang mengarah ke halaman tactics (sebelumnya statis tanpa aksi).

## [1.2.1] — 2026-12-13

### Added
- **Fitur Edit Squad (Nomor Punggung & Ban Kapten)** — dialog "Edit Squad" di halaman detail klub (`/clubs/[id]`):
  - Tombol chip **Edit Squad** di samping kiri tombol "Kelola Pemain" pada bagian Squad Overview.
  - Pengaturan nomor punggung pemain di skuad (1–99, divalidasi unik per klub) dan ban kapten hierarki (Kapten Utama / Kapten 1 hingga Kapten 5, satu peran per pemain, unik per klub).
  - Backend endpoint `PUT /api/v1/clubs/{club}/squad` untuk menyimpan perubahan skuad secara massal (bulk) dengan validasi integritas ketat (422 untuk duplikat nomor/kapten).
  - Tampilan badge kapten (mis. `C1`–`C5`) di daftar Squad Overview klub.
- **Avatar Default Transparan** — ikon silhouette pemain transparan (`default_player.png`) sebagai fallback pemain tanpa foto.

### Tests
- 7 test feature baru (`apps/api/tests/edit_squad.rs`) untuk pengujian simpan skuad, pencegahan duplikasi nomor punggung & kapten, range kapten 1–5, dan otorisasi.

## [1.2.0] — 2026-12-13

### Added
- **Backup & Restore Data** — fitur perlindungan data di halaman `/settings`:
  - `POST /api/v1/backup` — dump seluruh database PostgreSQL ke file SQL (`pg_dump --clean --if-exists --no-owner --no-privileges`) di `apps/api/storage/backups/`, respons `201` berisi nama file, ukuran, dan timestamp.
  - `GET /api/v1/backup` — daftar file backup terbaru.
  - `GET /api/v1/backup/{filename}/download` — unduh file backup.
  - `DELETE /api/v1/backup/{filename}` — hapus file backup.
  - `POST /api/v1/backup/{filename}/restore` — pulihkan database dari file backup; berlapis pengaman: (1) wajib ketik nama file yang persis sama (`confirm`), (2) backup otomatis pra-restore (`backup-pra-restore-*.sql`) sebelum `psql` dijalankan.
  - Validasi ketat nama file (hanya `[A-Za-z0-9._-]`, wajib `.sql`, tolak traversal path) → `404` untuk nama invalid.
  - UI section "Backup Data" di `/settings`: tombol "Buat Backup Sekarang", tabel daftar backup (nama, ukuran, tanggal), aksi Unduh / Restore / Hapus dengan `AlertDialog` konfirmasi.
- **Pencarian Binary PostgreSQL** — `pg_dump`/`psql` ditemukan otomatis via env `PG_BIN`, `PATH`, atau instalasi `C:\Program Files\PostgreSQL\*\bin`.
- **Aturan Proteksi Data User** — `AGENTS.md` §3: dilarang `migrate:fresh`/`db:seed`/truncate/penghapusan data user tanpa izin eksplisit; backup wajib sebelum aksi berisiko.

### Removed
- **Database Seeder** — folder `apps/api/database/seeders/` dihapus permanen dan wiring `#[path]` di `src/lib.rs` dilepas, sehingga `db:seed` / `migrate:fresh --seed` tidak bisa lagi dijalankan (melindungi data user dari reset tak sengaja).

### Tests
- 4 test feature baru (`apps/api/tests/backup.rs`): tamu ditolak (401), create → list → download → delete, restore wajib konfirmasi nama file persis (422), nama file invalid/traversal ditolak (404).

## [1.1.0] — 2026-12-12

### Added
- **Profile Management** — `PUT /api/v1/auth/profile` (update name & email), `PUT /api/v1/auth/password` (change password with `current_password` + `confirmed` validation), halaman `/settings` dengan form profil & ganti password, link "Pengaturan" di dropdown menu topbar.
- **API Conventions** — Prefix `/api/v1` konsisten di semua endpoint, response JSON seragam (`Json`/`Created`/`NoContent`), HTTP status codes tepat (200/201/204/401/404/422).
- **OpenAPI Spec** — `docs/openapi.json` mendokumentasikan seluruh endpoint API (Auth, Profile, Clubs, Players, Squads, Transfers, Formations, Tactics).
- **Backend Validation** — Attribute `#[validate(...)]` diterapkan di semua input struct handler (required, email, max_length, min_value, current_password, password, confirmed).

### Tests
- 8 test feature baru untuk profile & password (`apps/api/tests/profile.rs`): update profil, validasi email, ganti password, tolak password salah/pendek/tidak cocok.

## [1.0.0] — 2026-12-12 (MVP Release)

### Ringkasan Fitur & Modul
- **Phase 1 (Foundation):** Setup monorepo (`apps/web`, `apps/api`, `services/`), Next.js 16 + TypeScript + Tailwind CSS 4 + shadcn/ui, Laravel Rust backend, PostgreSQL, autentikasi session-based, dan layout shell dashboard.
- **Phase 2 (Club Management):** CRUD klub, upload logo klub (secure storage), kategori tim custom, dan workspace klub.
- **Phase 3 (Player Management):** Manajemen skuad pemain, validasi aturan bisnis (1 keanggotaan klub aktif, nomor punggung unik per skuad), sistem transfer antarklub dalam transaksi database tunggal, profil pemain, dan riwayat transfer.
- **Phase 4 (Formation Management):** 32 template formasi default (4-3-3, 4-4-2, 4-2-3-1, dll.), komponen lapangan sepak bola interaktif (`FootballPitch`), editor posisi pemain, penugasan pemain skuad ke slot formasi, dan manajemen formasi default klub.
- **Phase 5 (Tactical Workspace):** Skema dokumen taktik JSONB (`schemaVersion: 1`), tabel relasional `tactics`, `tactical_scenarios`, `tactical_documents`, editor taktik multi-skenario, instruksi taktik, dan penyimpanan snapshot lineup mandiri.
- **Phase 6 (Tactical Engine - Rust):** Layanan Axum microservice terdedikasi (`services/tactical-engine`) untuk analisis spasial dan interpretasi taktik (`POST /api/v1/analyze`), terintegrasi melalui HTTP client di Laravel Rust.
- **Phase 7 (Animation & Presentation):** Kontrol playback timeline animasi skenario (play/pause/reset/scrubber) dan mode presentasi layar penuh (Fullscreen Presentation Mode) untuk instruksi taktik di hadapan pemain.
- **Phase 8 (Finalization):** Ekspor dokumen taktik ke format JSON (`Export JSON`), pengujian menyeluruh (backend Rust test suite & frontend Next.js production build), serta finalisasi dokumentasi.
