# DESIGN.md

# Football Club & Tactical Planner

**Versi:** 1.0.0  
**Status:** Draft  
**Platform:** Web Application  
**Prioritas:** Desktop-first  
**Bahasa UI:** Bahasa Indonesia dengan istilah teknis sepak bola berbahasa Inggris bila lebih natural.

---

## 1. Design Direction

Fotzet menggunakan pendekatan visual **Modern Dark Sports Management Workspace**.

Antarmuka dirancang agar terasa modern, profesional, nyaman digunakan dalam sesi perencanaan yang panjang, dan memiliki identitas visual yang berkaitan dengan dunia sepak bola.

Aplikasi tidak boleh terlihat seperti dashboard administrasi generik. Pengalaman visual harus mendukung dua aktivitas utama:

1. Mengelola klub dan pemain secara efisien.
2. Merancang serta menjelaskan formasi dan strategi sepak bola secara visual maupun teks.

### Prinsip desain

- Dark-first: menggunakan dark theme sebagai tampilan utama.
- Soft geometry: mengutamakan sudut membulat pada card, panel, tombol, input, dan container.
- Spacious layout: menyediakan ruang antar-elemen agar tampilan tidak sesak.
- Visual hierarchy: informasi penting harus mudah ditemukan tanpa dekorasi berlebihan.
- Tactical clarity: elemen pada lapangan harus mudah dibaca dan dibedakan.
- Smooth interaction: transisi dan animasi terasa ringan, tidak mengganggu pekerjaan.
- Desktop-first: memanfaatkan ruang layar desktop secara optimal.
- Consistency: seluruh halaman menggunakan sistem komponen dan visual yang seragam.

Hindari penggunaan bentuk tajam, border tebal, shadow berlebihan, gradient mencolok, serta dekorasi yang tidak memiliki fungsi.

---

## 2. Visual Identity

### 2.1 Color Palette

Palet utama menggunakan kombinasi charcoal, dark slate, dan aksen hijau lapangan.

| Token            | Warna     | Penggunaan                          |
| ---------------- | --------- | ----------------------------------- |
| Background       | `#0B0F0E` | Background utama                    |
| Surface          | `#111715` | Area konten                         |
| Surface Elevated | `#18211D` | Card dan panel                      |
| Surface Hover    | `#202C26` | Hover state                         |
| Border           | `#29352E` | Border halus                        |
| Primary          | `#B7F36B` | Aksen utama                         |
| Primary Hover    | `#C8FF83` | Hover tombol utama                  |
| Text Primary     | `#F2F5F1` | Teks utama                          |
| Text Secondary   | `#A0AAA2` | Teks pendukung                      |
| Text Muted       | `#6E7A71` | Informasi sekunder                  |
| Success          | `#63D69A` | Status berhasil                     |
| Warning          | `#F3BD65` | Peringatan                          |
| Danger           | `#F07878` | Status error atau tindakan berisiko |
| Pitch            | `#183D2B` | Warna dasar lapangan                |
| Pitch Line       | `#8CB99A` | Garis lapangan                      |

Warna aksen hijau digunakan secara terukur untuk menandai tindakan utama, elemen aktif, indikator penting, dan informasi taktis.

Jangan menjadikan seluruh elemen berwarna hijau. Sebagian besar tampilan harus tetap menggunakan warna netral gelap.

### 2.2 Typography

Gunakan font sans-serif modern yang nyaman dibaca pada layar desktop.

Rekomendasi:

- Primary font: Inter.
- Fallback: system-ui, sans-serif.

Hierarki tipografi:

| Elemen          | Ukuran rekomendasi | Weight |
| --------------- | -----------------: | ------ |
| Page Heading    |            28–32px | 700    |
| Section Heading |            20–24px | 600    |
| Card Heading    |            16–18px | 600    |
| Body            |            14–15px | 400    |
| Supporting Text |            12–13px | 400    |
| Small Label     |            11–12px | 500    |

Gunakan angka dengan tampilan yang jelas untuk statistik pemain, jumlah anggota, dan informasi lainnya.

Hindari terlalu banyak variasi ukuran font dalam satu halaman.

### 2.3 Corner Radius

Seluruh elemen menggunakan bentuk rounded sebagai karakter utama desain.

| Elemen            |   Radius |
| ----------------- | -------: |
| Main Content Card |     20px |
| Large Panel       |  20–24px |
| Standard Card     |     16px |
| Input             |     12px |
| Button            |     12px |
| Badge             |    999px |
| Player Marker     | Circular |
| Modal             |     20px |

Hindari sudut tajam pada elemen visual. Namun, radius harus tetap konsisten dan tidak membuat seluruh komponen terlihat seperti kapsul.

### 2.4 Borders and Shadows

Border digunakan untuk membedakan permukaan, bukan sebagai dekorasi.

- Gunakan border tipis dengan warna gelap.
- Hindari outline terang yang terlalu kontras.
- Gunakan shadow lembut hanya untuk elemen elevated.
- Modal dan floating panel boleh memiliki shadow sedikit lebih kuat.
- Gunakan perubahan surface color untuk hover state daripada menambahkan border tebal.

---

## 3. Layout System

### 3.1 Desktop Application Shell

Layout utama menggunakan sidebar permanen di sisi kiri dan area konten di sisi kanan.

Struktur:

- Sidebar navigasi.
- Topbar.
- Main content.
- Optional contextual panel untuk halaman tertentu.

Sidebar memiliki lebar sekitar 248px dalam kondisi normal dan dapat diperkecil menjadi sekitar 76px.

Topbar memiliki tinggi sekitar 68px.

Main content menggunakan padding sekitar 28–32px dengan jarak antar-section yang konsisten.

Konten harus memanfaatkan ruang layar secara optimal tanpa membuat elemen terlalu melebar atau sulit dibaca.

### 3.2 Sidebar

Sidebar menggunakan background sedikit berbeda dari main content.

Struktur navigasi:

**Workspace**

- Dashboard
- Clubs

**Club Workspace**

- Overview
- Players
- Formations
- Tactics

Club Workspace hanya ditampilkan ketika pengguna sedang membuka sebuah klub.

Sidebar memiliki:

- Logo dan nama aplikasi.
- Navigasi dengan icon dan label.
- Active navigation indicator.
- Informasi klub aktif.
- User profile di bagian bawah.

Active navigation menggunakan aksen hijau dengan background transparan atau surface yang sedikit lebih terang.

Hover navigation menggunakan transisi warna yang lembut.

Sidebar dapat di-collapse tanpa mengubah fungsi navigasi.

### 3.3 Topbar

Topbar menampilkan:

- Breadcrumb halaman.
- Nama halaman atau konteks aktif.
- Action button yang relevan.
- User avatar dan menu akun.

Hindari memenuhi topbar dengan terlalu banyak tombol.

Gunakan breadcrumb agar pengguna mengetahui posisi mereka dalam struktur aplikasi.

### 3.4 Content Container

Setiap halaman menggunakan pola:

1. Page heading.
2. Supporting description.
3. Primary action.
4. Main content.
5. Secondary content bila diperlukan.

Jangan memaksakan semua halaman menggunakan pola yang sama apabila kebutuhan informasinya berbeda.

---

## 4. Navigation and Information Architecture

Navigasi utama terdiri dari dua konteks.

### Global Workspace

Digunakan untuk mengelola seluruh klub milik pengguna.

- Dashboard
- Clubs

### Club Workspace

Digunakan untuk mengelola satu klub yang sedang aktif.

- Overview
- Players
- Formations
- Tactics

Halaman Tactics dan Formations harus tetap terpisah karena keduanya memiliki tujuan dan workflow yang berbeda.

---

## 5. Page Design

### 5.1 Dashboard

Dashboard merupakan halaman pertama setelah pengguna berhasil login.

Tujuannya memberikan gambaran singkat mengenai seluruh klub yang dikelola.

Komposisi:

**Welcome Section**

Menampilkan sapaan dan ringkasan aktivitas.

**Overview Statistics**

Card statistik:

- Total Clubs.
- Total Players.
- Total Formations.
- Total Tactical Plans.

**My Clubs**

Menampilkan klub dalam bentuk card.

Setiap card menampilkan:

- Club logo atau placeholder.
- Club name.
- Category.
- Total players.
- Jumlah formation.
- Jumlah tactical plan.
- Quick action untuk membuka klub.

**Recent Activity**

Menampilkan aktivitas terbaru seperti:

- Pemain baru ditambahkan.
- Formasi baru dibuat.
- Tactical plan diperbarui.
- Pemain dipindahkan antar-klub.

Dashboard harus informatif tetapi tidak terlalu padat.

### 5.2 Clubs

Halaman Clubs menampilkan seluruh klub yang dikelola.

Gunakan card grid yang fleksibel.

Setiap club card menampilkan:

- Logo klub.
- Nama klub.
- Kategori klub.
- Deskripsi singkat.
- Jumlah pemain.
- Tanggal terakhir diperbarui.

Sediakan:

- Search.
- Filter kategori.
- Sorting.
- Create Club action.

Kategori klub ditampilkan sebagai badge dan tidak menggunakan warna yang terlalu mencolok.

Kategori dapat dibuat dan dikelola secara fleksibel oleh pengguna.

### 5.3 Club Overview

Halaman ini merupakan ringkasan dari klub yang sedang dipilih.

Bagian utama:

**Club Header**

- Club logo.
- Club name.
- Category.
- Description.
- Edit Club action.

**Squad Overview**

- Total Players.
- Goalkeepers.
- Defenders.
- Midfielders.
- Forwards.

**Formation Overview**

Menampilkan beberapa formasi yang terakhir digunakan.

**Tactical Overview**

Menampilkan tactical plan yang terakhir dibuat atau diperbarui.

Gunakan layout dua kolom apabila ruang layar mencukupi.

### 5.4 Players

Halaman Players berfungsi untuk mengelola roster klub.

Gunakan kombinasi toolbar dan data table modern.

Toolbar:

- Search player.
- Filter position.
- Filter status.
- Add Player.
- Transfer Player.

Tabel pemain:

| Kolom          | Informasi             |
| -------------- | --------------------- |
| Player         | Foto/avatar dan nama  |
| Number         | Nomor punggung        |
| Position       | Posisi utama          |
| Age            | Usia                  |
| Preferred Foot | Kaki dominan          |
| Status         | Status keanggotaan    |
| Actions        | Edit dan menu lainnya |

Gunakan row height yang nyaman dan hover state yang halus.

Tabel tidak boleh terasa seperti spreadsheet kaku. Gunakan spacing, typography, dan separator yang lembut.

Klik pemain dapat membuka detail profile dalam halaman tersendiri atau side panel.

**Player Profile**

Menampilkan:

- Foto pemain.
- Nama lengkap.
- Nomor punggung.
- Posisi utama dan alternatif.
- Tanggal lahir.
- Tinggi dan berat badan jika tersedia.
- Preferred foot.
- Catatan pelatih.
- Riwayat klub dan transfer.

Jangan menampilkan informasi yang belum diisi sebagai data palsu. Gunakan empty state atau label belum tersedia.

### 5.5 Formations

Halaman Formations menampilkan kumpulan formasi yang dimiliki klub.

Gunakan card grid dengan mini pitch preview.

Setiap formation card menampilkan:

- Formation name.
- Formation layout, misalnya 4-3-3.
- Jumlah pemain yang sudah ditempatkan.
- Last updated.
- Quick action.

Sediakan preset formasi seperti:

- 4-3-3.
- 4-4-2.
- 4-2-3-1.
- 3-5-2.
- 3-4-3.
- 5-3-2.
- 4-1-4-1.

**Formation Editor**

Formation editor merupakan workspace khusus untuk menyusun posisi pemain.

Layout desktop:

- Main area: football pitch.
- Right panel: daftar pemain dan pengaturan posisi.
- Top toolbar: nama formasi, undo, redo, reset, save.
- Bottom atau contextual toolbar: informasi pemain dan slot posisi.

Football pitch menggunakan tampilan 2D dengan orientasi horizontal.

Player marker ditampilkan sebagai lingkaran dengan:

- Nomor punggung.
- Inisial atau foto kecil jika tersedia.
- Indikator posisi.

Pemain dapat di-drag ke posisi yang diinginkan.

Slot kosong harus tetap terlihat sehingga pelatih dapat memahami susunan formasi meskipun belum seluruh pemain ditempatkan.

Sediakan:

- Drag and drop.
- Reset formation.
- Undo dan redo.
- Save formation.
- Pemilihan pemain.
- Penggantian pemain pada slot.

Gunakan indikator visual yang jelas ketika marker sedang dipindahkan atau ketika posisi tidak valid.

### 5.6 Tactics

Halaman Tactics menampilkan daftar tactical plan milik klub.

Setiap card menampilkan:

- Tactical plan name.
- Formation yang digunakan.
- Deskripsi singkat.
- Jumlah scenario atau variasi.
- Last updated.

Sediakan:

- Create Tactical Plan.
- Search.
- Filter berdasarkan formasi.
- Duplicate.
- Edit.
- Delete.

Tactical plan harus dapat memiliki beberapa scenario atau variasi.

### 5.7 Tactical Workspace

Tactical Workspace merupakan fitur utama aplikasi dan harus mendapatkan perhatian visual paling besar.

Workspace ini dirancang sebagai ruang kerja interaktif untuk menyusun strategi secara manual.

**Layout**

- Top toolbar.
- Main tactical board.
- Side panel.
- Optional bottom timeline untuk animasi.

Tactical board mendapatkan porsi ruang paling besar.

Side panel dapat menampilkan:

- Selected player.
- Player instructions.
- Tactical annotations.
- Scenario list.
- Ball settings.
- Movement settings.

**Football Pitch**

Gunakan lapangan sepak bola 2D dengan warna hijau gelap.

Karakteristik:

- Garis lapangan memiliki kontras cukup.
- Center circle.
- Penalty area.
- Goal area.
- Center line.
- Corner arcs.
- Optional grid atau coordinate overlay untuk mode editing.

Garis lapangan tidak boleh terlalu terang hingga mengganggu marker pemain.

**Player Markers**

Pemain ditampilkan menggunakan marker berbentuk lingkaran.

Marker memiliki:

- Nomor punggung.
- Identitas visual yang mudah dibedakan.
- Selected state.
- Hover state.
- Optional label nama pemain.

Selected marker menggunakan aksen visual yang lebih terang dan ring di sekelilingnya.

Marker harus tetap mudah dikenali ketika dipindahkan atau ketika banyak instruksi ditampilkan.

**Ball Marker**

Bola memiliki marker tersendiri yang berbeda dari marker pemain.

Ball toggle dapat mengaktifkan atau menonaktifkan visibilitas bola.

Ketika bola dinonaktifkan, posisi terakhirnya tetap disimpan sehingga dapat ditampilkan kembali tanpa kehilangan koordinat.

**Movement and Passing**

Gunakan visual yang berbeda untuk setiap jenis instruksi:

- Movement arrow: menunjukkan arah pergerakan pemain.
- Passing line: menunjukkan arah umpan.
- Dashed line: menunjukkan pergerakan atau jalur alternatif.
- Zone highlight: menandai area tertentu.
- Annotation: memberikan penjelasan tambahan.

Warna instruksi harus konsisten dan tidak menggunakan terlalu banyak warna.

Sediakan legend untuk menjelaskan arti setiap garis dan marker.

**Instructions Panel**

Panel instruksi digunakan untuk menambahkan keterangan seperti:

- Pressing.
- Build-up.
- Overlap.
- Underlap.
- Defensive positioning.
- Counter attack.
- Custom instruction.

Istilah di atas merupakan contoh label yang dapat digunakan, bukan daftar instruksi yang wajib dibatasi.

Instruksi dapat dibuat dan diedit secara manual.

**Animation and Timeline**

Tactical animation digunakan untuk menunjukkan urutan pergerakan pemain dan bola.

Timeline harus mendukung:

- Play.
- Pause.
- Stop.
- Previous step.
- Next step.
- Playback progress.
- Step duration.
- Scenario switching.

Animasi harus berjalan secara smooth dan tidak membuat interaksi editing terganggu.

Pergerakan marker dapat dianimasikan secara bertahap sesuai keyframe yang disimpan.

Pengguna tetap menjadi pengendali seluruh pergerakan dan instruksi.

**Scenario Management**

Sediakan kemampuan untuk:

- Membuat scenario.
- Menggandakan scenario.
- Mengganti nama.
- Menghapus.
- Berpindah scenario.
- Menyimpan variasi strategi.

Contoh scenario:

- Initial Position.
- Attacking Phase.
- Defensive Phase.
- Counter Attack.

Nama scenario dapat ditentukan sendiri oleh pengguna.

**Tactical Interpretation**

Jika tersedia, hasil analisis taktis ditampilkan pada panel terpisah.

Interpretasi harus menggunakan bahasa yang mudah dipahami dan dapat diedit oleh pelatih.

Hasil analisis tidak boleh menyatakan bahwa suatu strategi pasti efektif hanya berdasarkan koordinat marker.

---

## 6. Component Design

Seluruh halaman harus menggunakan reusable component.

Komponen utama:

- AppSidebar.
- AppTopbar.
- PageHeader.
- Breadcrumb.
- StatCard.
- ClubCard.
- PlayerAvatar.
- PlayerCard.
- DataTable.
- SearchInput.
- FilterDropdown.
- StatusBadge.
- PrimaryButton.
- SecondaryButton.
- IconButton.
- DropdownMenu.
- Modal.
- Sheet / SidePanel.
- EmptyState.
- LoadingState.
- ConfirmDialog.
- FootballPitch.
- PlayerMarker.
- BallMarker.
- MovementArrow.
- PassingLine.
- TacticalAnnotation.
- TacticalTimeline.

Komponen harus memiliki konsistensi dalam ukuran, radius, spacing, typography, dan interaction state.

Jangan membuat komponen baru apabila fungsi yang sama sudah dapat ditangani oleh komponen yang tersedia.

---

## 7. Interaction and Motion

Animasi digunakan untuk meningkatkan feedback dan kenyamanan interaksi, bukan sekadar hiasan.

### Transition

Rekomendasi durasi:

- Hover: 120–180ms.
- Button interaction: 120–160ms.
- Card interaction: 160–220ms.
- Sidebar transition: 200–260ms.
- Modal transition: 180–240ms.
- Page transition: 160–220ms.

Gunakan easing yang natural dan hindari animasi yang terlalu lambat.

### Hover State

Card:

- Surface sedikit lebih terang.
- Shadow lembut jika diperlukan.
- Sedikit perubahan posisi hanya jika sesuai konteks.

Button:

- Perubahan warna.
- Subtle brightness.
- Active press feedback.

Navigation:

- Background transition.
- Active indicator.

### Drag Interaction

Pada formation dan tactical workspace:

- Marker mengikuti pointer secara responsif.
- Selected marker memiliki visual highlight.
- Valid drop area memiliki feedback.
- Marker tidak boleh mengalami animasi yang mengganggu ketika sedang di-drag.

### Loading State

Gunakan skeleton loading pada:

- Club cards.
- Player table.
- Formation cards.
- Tactical plan cards.

Loading tidak boleh menyebabkan layout bergeser secara drastis.

### Reduced Motion

Hormati preferensi `prefers-reduced-motion`.

Animasi dekoratif harus dapat dikurangi tanpa menghilangkan feedback penting.

---

## 8. Responsive Design

Aplikasi menggunakan desktop-first approach.

### Desktop: 1280px ke atas

- Sidebar permanen.
- Main content memanfaatkan ruang lebar.
- Dashboard menggunakan multi-column grid.
- Formation editor dan tactical workspace mendapatkan ruang kerja maksimal.
- Side panel dapat ditampilkan bersamaan dengan pitch.

### Laptop: 1024px–1279px

- Sidebar dapat di-collapse.
- Card grid menyesuaikan jumlah kolom.
- Tactical side panel dapat dipersempit.
- Toolbar dapat mengelompokkan action tambahan ke dropdown.

### Tablet: 768px–1023px

- Sidebar dapat berubah menjadi drawer.
- Dashboard dan management page menggunakan layout yang lebih sederhana.
- Tactical workspace tetap dapat dibuka, tetapi beberapa panel harus dapat disembunyikan.

### Mobile: di bawah 768px

Mobile merupakan pengalaman pendukung, bukan prioritas utama.

- Navigasi menggunakan drawer atau bottom navigation sesuai konteks.
- Tabel pemain dapat berubah menjadi list card.
- Form dapat disusun satu kolom.
- Detail pemain menggunakan full-screen sheet.
- Tactical workspace menggunakan layout adaptif.

Tactical workspace pada mobile harus tetap fungsional, tetapi tidak perlu memaksakan semua panel desktop tampil bersamaan.

Pengguna harus dapat membuka pitch secara luas dan mengakses panel tambahan melalui drawer atau bottom sheet.

---

## 9. Forms and Feedback

Form harus mudah dipahami dan tidak terlalu padat.

Gunakan:

- Label yang jelas.
- Helper text jika diperlukan.
- Input dengan radius konsisten.
- Validation message dekat dengan input.
- Focus state yang mudah terlihat.

Dialog konfirmasi hanya digunakan untuk tindakan penting seperti:

- Menghapus klub.
- Menghapus pemain.
- Menghapus formation.
- Menghapus tactical plan.
- Transfer pemain.

Gunakan toast untuk feedback singkat:

- Data berhasil disimpan.
- Pemain berhasil ditambahkan.
- Formasi berhasil diperbarui.
- Tactical plan berhasil dihapus.

Hindari notifikasi yang terlalu sering atau menghalangi pekerjaan.

---

## 10. Empty, Error, and Loading States

Setiap halaman harus memiliki state yang dirancang dengan baik.

**Empty State**

Contoh:

- Belum ada klub.
- Belum ada pemain.
- Belum ada formasi.
- Belum ada tactical plan.

Empty state harus memberikan penjelasan singkat dan action yang relevan.

**Error State**

Tampilkan pesan yang menjelaskan masalah dan tindakan yang dapat dilakukan pengguna.

Jangan hanya menampilkan pesan error teknis dari backend.

**Loading State**

Gunakan skeleton atau loading indicator sesuai konteks.

**Unsaved Changes**

Pada Formation Editor dan Tactical Workspace, pengguna harus mendapatkan indikator ketika terdapat perubahan yang belum disimpan.

Sediakan konfirmasi ketika pengguna meninggalkan workspace dengan perubahan yang belum tersimpan.

---

## 11. Accessibility

- Pastikan kontras teks dan background memadai.
- Seluruh tombol memiliki label atau accessible name.
- Navigasi mendukung keyboard.
- Focus state harus terlihat.
- Status tidak boleh dibedakan hanya melalui warna.
- Player marker harus memiliki identitas yang dapat dibaca.
- Drag-and-drop sebaiknya memiliki alternatif pemilihan posisi melalui interaksi keyboard atau kontrol yang tersedia.
- Informasi penting tidak boleh hanya tersedia melalui hover.

---

## 12. Design Implementation Guidelines

### Frontend

Teknologi yang digunakan:

- Next.js.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- React Konva.
- Motion.

Gunakan Tailwind untuk design tokens dan layout.

Gunakan shadcn/ui sebagai fondasi komponen interaktif, kemudian sesuaikan visualnya agar konsisten dengan identitas aplikasi.

Gunakan React Konva untuk:

- Football pitch.
- Player markers.
- Ball marker.
- Movement arrows.
- Passing lines.
- Tactical annotations.
- Drag interactions.

Gunakan Motion untuk transisi antarmuka dan animasi komponen non-canvas.

Jangan menggunakan Motion dan Konva secara berlebihan untuk menangani pekerjaan yang sama.

### Design Tokens

Buat token terpusat untuk:

- Colors.
- Typography.
- Radius.
- Spacing.
- Shadows.
- Transitions.
- Z-index.

Jangan menyebarkan nilai warna dan radius secara acak di setiap komponen.

### Consistency

Semua halaman harus mengikuti sistem desain yang sama.

Jika sebuah komponen sudah memiliki style dan behavior tertentu, gunakan kembali komponen tersebut.

Hindari implementasi visual berbeda untuk komponen yang memiliki fungsi sama.

---

## 13. Final Design Goals

Hasil akhir aplikasi harus memiliki karakteristik berikut:

1. Modern, profesional, dan memiliki identitas visual sepak bola.
2. Dark theme yang nyaman digunakan dalam waktu lama.
3. Rounded interface tanpa bentuk kaku dan sudut tajam.
4. Desktop-first dengan penggunaan ruang layar yang optimal.
5. Dashboard dan halaman manajemen yang rapi serta mudah dipahami.
6. Formation editor yang intuitif untuk menyusun pemain.
7. Tactical workspace yang menjadi pusat pengalaman visual aplikasi.
8. Animasi yang smooth, ringan, dan memiliki tujuan.
9. Bahasa Indonesia yang natural dengan istilah sepak bola dan teknologi dalam bahasa Inggris ketika lebih tepat.
10. Konsistensi visual dan interaksi pada seluruh halaman.

**Design philosophy:** Aplikasi harus terasa seperti ruang kerja modern milik seorang pelatih sepak bola, tempat seluruh informasi klub dapat dikelola dan setiap ide taktik dapat divisualisasikan dengan jelas.
