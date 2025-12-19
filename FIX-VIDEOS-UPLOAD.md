# 🎬 Fix: Video Upload Error - Unknown Column 'video_url'

## 📋 Masalah

Saat upload video di **Admin → Videos**, muncul error:

```
Unknown column 'video_url' in 'INSERT INTO'
```

## 🔍 Penyebab

Ada **mismatch column name** antara kode dengan database:

| Lokasi                     | Column Name                  |
| -------------------------- | ---------------------------- |
| **Frontend/API** (Correct) | `video_url`, `thumbnail_url` |
| **Database** (Old/Wrong)   | `url`, `thumbnail`           |

Ini terjadi karena database di hosting dibuat dengan schema lama, sedangkan kode sudah di-update.

---

## ✅ Solusi

Ada **3 cara** untuk fix (pilih salah satu):

### **CARA 1: Via Browser** ⚡ **TERMUDAH**

1. **Upload** aplikasi terbaru ke server (folder `dist/` baru)
2. **Akses URL** ini di browser:
   ```
   https://maslak.dikikurniawan.my.id/api/fix-videos
   ```
3. Tunggu sampai muncul respons:
   ```json
   {
     "success": true,
     "message": "Videos table fixed successfully!",
     "fixes": [
       "Renamed 'url' to 'video_url'",
       "Renamed 'thumbnail' to 'thumbnail_url'",
       "Updated status default to 'active'"
     ]
   }
   ```

**SELESAI!** ✅ Sekarang Anda bisa upload video dengan normal.

---

### **CARA 2: Via phpMyAdmin** di cPanel

1. Login **cPanel** → **phpMyAdmin**
2. Pilih database `dikikurn_maslak`
3. Klik tab **SQL**
4. Paste & Execute:

```sql
-- Rename 'url' to 'video_url'
ALTER TABLE videos CHANGE COLUMN url video_url VARCHAR(255) NOT NULL;

-- Rename 'thumbnail' to 'thumbnail_url'
ALTER TABLE videos CHANGE COLUMN thumbnail thumbnail_url VARCHAR(255);

-- Fix default status
ALTER TABLE videos MODIFY COLUMN status VARCHAR(20) DEFAULT 'active';
```

5. Klik **Go**

---

### **CARA 3: Via SSH/Terminal**

```bash
mysql -u dikikurn_maslak -p dikikurn_maslak << 'EOF'
ALTER TABLE videos CHANGE COLUMN url video_url VARCHAR(255) NOT NULL;
ALTER TABLE videos CHANGE COLUMN thumbnail thumbnail_url VARCHAR(255);
ALTER TABLE videos MODIFY COLUMN status VARCHAR(20) DEFAULT 'active';
EOF
```

---

## ✅ Verifikasi Fix

### **Cek Struktur Table**

Via phpMyAdmin atau SSH:

```sql
DESCRIBE videos;
```

**Expected result** (setelah fix):

```
+---------------+--------------+------+-----+-------------------+
| Field         | Type         | Null | Key | Default           |
+---------------+--------------+------+-----+-------------------+
| id            | int          | NO   | PRI | NULL              |
| title         | varchar(255) | NO   |     | NULL              |
| video_url     | varchar(255) | NO   |     | NULL              | ✅
| video_id      | varchar(100) | YES  |     | NULL              |
| thumbnail_url | varchar(255) | YES  |     | NULL              | ✅
| platform      | varchar(50)  | YES  |     | youtube           |
| description   | text         | YES  |     | NULL              |
| status        | varchar(20)  | YES  |     | active            | ✅
| featured      | tinyint(1)   | YES  |     | 0                 |
| created_at    | timestamp    | YES  |     | CURRENT_TIMESTAMP |
| updated_at    | timestamp    | YES  |     | CURRENT_TIMESTAMP |
+---------------+--------------+------+-----+-------------------+
```

---

## 🧪 Test Upload Video

Setelah fix:

1. Login **Admin Panel** → **Videos**
2. Klik **"Add Video"**
3. Isi form:
   - **Title**: Test Video
   - **Video URL**: https://www.youtube.com/watch?v=dQw4w9WgXcQ
   - **Description**: (optional)
4. Klik **"Save Video"**

**Harusnya berhasil tanpa error!** ✅

---

## 📦 File Yang Perlu Di-Deploy

```
✅ dist/                          ← Build terbaru (sudah fixed)
✅ src/pages/api/fix-videos.js    ← API untuk auto-fix
✅ src/pages/api/install.js       ← Schema updated
```

---

## 💡 Penjelasan Teknis

### **Perubahan di Schema**

```sql
-- OLD (Wrong)
CREATE TABLE videos (
  url VARCHAR(255),        ❌
  thumbnail VARCHAR(255),  ❌
  status DEFAULT 'published' ❌
);

-- NEW (Correct)
CREATE TABLE videos (
  video_url VARCHAR(255),     ✅
  thumbnail_url VARCHAR(255), ✅
  status DEFAULT 'active'     ✅
);
```

### **Kenapa Ini Terjadi?**

1. Saat pertama kali install, database dibuat dengan schema lama
2. Kode di-update tapi database tidak ikut di-migrate
3. Hosting masih pakai schema lama → error saat insert

### **Kenapa Tidak Auto-Fix?**

`CREATE TABLE IF NOT EXISTS` tidak update table yang sudah ada. Jadi harus manual ALTER TABLE.

---

## 🚫 Troubleshooting

### **Error: Access Denied**

Jika dapat error saat run ALTER TABLE:

1. **Check user privileges**:

   ```sql
   SHOW GRANTS FOR 'dikikurn_maslak'@'localhost';
   ```

2. **Pastikan punya ALTER privilege**:
   - Login cPanel → MySQL Databases
   - Check user privileges
   - Pastikan ada: `ALTER` permission

### **Error: Table Doesn't Exist**

Jika table `videos` tidak ada:

1. **Re-run install**:
   - Akses: `https://maslak.dikikurniawan.my.id/install`
   - Input database credentials
   - Akan auto-create dengan schema terbaru

### **Data Hilang Setelah ALTER**

**AMAN!** ALTER TABLE CHANGE COLUMN **tidak menghapus data**. Data lama akan tetap ada dengan column name yang baru.

---

## 📚 File Referensi

- **SQL Script**: `fix-videos-table.sql` - Manual SQL jika perlu
- **API Endpoint**: `/api/fix-videos` - Auto-fix via browser
- **Schema**: `src/pages/api/install.js` - Source of truth

---

## 🎯 Quick Fix Summary

```bash
# Fix dalam 3 langkah:
1. Upload dist/ terbaru ke server
2. Akses: https://your-domain.com/api/fix-videos
3. Upload video lagi → DONE! ✅
```

**Dibuat**: 2025-12-14  
**Versi**: CMS Maslak v0.0.1  
**Status**: Fixed ✅
