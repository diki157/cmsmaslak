# Perbaikan SEO Score Indicator

## Masalah

SEO score yang ditampilkan di tabel articles (60%) tidak sama dengan yang di halaman edit (53%). Ini terjadi karena:

1. Perhitungan SEO score dilakukan berulang kali setiap kali halaman dimuat
2. Kemungkinan ada perbedaan kecil dalam perhitungan antara client-side dan server-side
3. Tidak efisien karena harus menghitung ulang setiap kali

## Solusi

Menyimpan SEO score di database sebagai field `seo_score` yang dihitung saat artikel dibuat/diupdate.

## Perubahan yang Dilakukan

### 1. Database Schema

- Menambahkan field `seo_score` (INT) ke tabel `articles`
- Default value: 0

### 2. Backend (API)

**File:** `src/pages/api/articles.js`

- Import fungsi `calculateSEOScore` dari `seo-helper`
- Menghitung SEO score saat artikel dibuat (POST)
- Menghitung SEO score saat artikel diupdate (PUT)
- Menyimpan score ke database

### 3. Frontend (Table View)

**File:** `src/pages/admin/articles/index.astro`

- Menggunakan `article.seo_score` dari database
- Tidak lagi menghitung ulang dengan `calculateSEOScore()`
- Lebih cepat dan konsisten

### 4. Type Definitions

**File:** `src/lib/types.ts`

- Menambahkan field `seo_score?: number` ke interface `Article`

### 5. Admin Tools

Dibuat 2 halaman admin untuk memudahkan migrasi:

**a. `/admin/add-seo-field`**

- Menambahkan field `seo_score` ke database
- Aman untuk dijalankan (cek field exist terlebih dahulu)

**b. `/admin/recalculate-seo`**

- Menghitung ulang SEO score untuk semua artikel yang sudah ada
- Update semua artikel dengan score yang benar

## Langkah-Langkah Setup

### Opsi 1: Melalui Web Interface (Recommended)

1. Buka browser dan akses: `http://localhost:4321/admin/add-seo-field`
2. Klik tombol "Add SEO Score Field to Database"
3. Setelah berhasil, akses: `http://localhost:4321/admin/recalculate-seo`
4. Klik tombol "Recalculate All SEO Scores"
5. Selesai! Refresh halaman articles untuk melihat hasilnya

### Opsi 2: Manual via SQL

Jalankan query SQL berikut di database Anda:

```sql
-- Add seo_score field to articles table
ALTER TABLE articles ADD COLUMN seo_score INT DEFAULT 0;

-- Set default value for existing articles
UPDATE articles SET seo_score = 0 WHERE seo_score IS NULL;
```

Kemudian akses `/admin/recalculate-seo` untuk menghitung score yang benar.

## Keuntungan

✅ **Konsistensi:** SEO score yang sama di semua tempat
✅ **Performa:** Tidak perlu menghitung ulang setiap kali
✅ **Akurasi:** Menggunakan perhitungan yang sama dari `seo-helper.ts`
✅ **Real-time:** SEO score diupdate otomatis saat artikel dibuat/diedit
✅ **Mudah dimaintain:** Satu source of truth untuk SEO calculation

## Testing

Setelah setup:

1. Buka `/admin/articles` - lihat SEO score di tabel
2. Edit salah satu artikel
3. SEO Analyzer di sidebar menunjukkan score yang sama
4. Update artikel (ubah title/content)
5. SEO score di tabel akan terupdate otomatis dengan nilai yang benar

## File yang Diubah

- ✏️ `src/lib/types.ts` - Tambah field seo_score
- ✏️ `src/pages/api/articles.js` - Calculate & save SEO score
- ✏️ `src/pages/admin/articles/index.astro` - Gunakan stored score
- ➕ `src/pages/admin/add-seo-field.astro` - Admin tool untuk add field
- ➕ `src/pages/admin/recalculate-seo.astro` - Admin tool untuk recalculate
- ➕ `add-seo-score-field.sql` - SQL migration file

## Catatan

- Artikel baru akan otomatis mendapat SEO score yang benar
- Artikel lama perlu direcalculate dengan `/admin/recalculate-seo`
- SEO score akan terupdate setiap kali artikel diedit
- Score berkisar dari 0-100
