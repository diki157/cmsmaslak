# 🔧 Cara Mengatasi: Aplikasi Kembali ke /install Setelah Restart

## 📋 Ringkasan Masalah

Ketika Node.js restart di hosting, aplikasi **redirect ke halaman `/install`** padahal database sudah tersetup.

**Penyebab**: File `.env` tidak terbaca dengan baik oleh hosting environment setelah restart.

---

## ✅ Solusi

Ada **3 cara** untuk mengatasi masalah ini (pilih salah satu):

### 🥇 **CARA 1: Set Environment Variables di cPanel (PALING DIREKOMENDASIKAN)**

1. Login ke **cPanel**
2. Pilih **Setup Node.js App**
3. Klik aplikasi Anda
4. Scroll ke bagian **"Environment Variables"**
5. Tambahkan variables berikut:

   | Variable Name | Value                                 |
   | ------------- | ------------------------------------- |
   | `DB_HOST`     | `localhost` (atau IP database Anda)   |
   | `DB_USER`     | `dikikurn_maslak` (username database) |
   | `DB_PASSWORD` | `password_database_anda`              |
   | `DB_NAME`     | `dikikurn_maslak` (nama database)     |

6. Klik **"Save"**
7. **Restart** aplikasi dari cPanel atau via SSH:
   ```bash
   pm2 restart maslak-cms
   ```

**Keuntungan**: Paling aman dan otomatis ter-load setiap restart

---

### 🥈 **CARA 2: Gunakan File config.json (Alternatif)**

Jika cPanel tidak mendukung environment variables dengan baik:

1. **Di komputer lokal**, jalankan script helper:

   ```bash
   node create-config.js
   ```

   Atau buat manual file `config.json` di root project:

   ```json
   {
     "db": {
       "host": "localhost",
       "user": "dikikurn_maslak",
       "password": "your_password_here",
       "database": "dikikurn_maslak"
     }
   }
   ```

2. **Upload** file `config.json` ke server (ke folder yang sama dengan `server.mjs`)

3. **Restart** aplikasi:
   ```bash
   pm2 restart maslak-cms
   ```

**Keuntungan**: Mudah dan portable

---

### 🥉 **CARA 3: Pastikan .env File Ter-load dengan PM2**

Jika ingin tetap menggunakan file `.env`:

1. Pastikan file `.env` ada di server:

   ```bash
   ls -la /home/dikikurn/maslak/.env
   ```

2. Restart PM2 dengan env file:
   ```bash
   pm2 delete maslak-cms
   pm2 start server.mjs --name "maslak-cms" \
     --env production \
     --update-env \
     -e /home/dikikurn/maslak/.env
   pm2 save
   ```

---

## 🔍 Cara Memeriksa Konfigurasi

### Cek Logs untuk Melihat Sumber Konfigurasi

```bash
pm2 logs maslak-cms --lines 20
```

Anda akan melihat salah satu pesan berikut:

- ✅ `Using environment variables for DB config` → Berhasil pakai env vars
- ✅ `Loaded database config from config.json` → Berhasil pakai config.json
- ✅ `Database connection pool created successfully` → Koneksi berhasil
- ❌ `No database configuration found` → Tidak ada konfigurasi (akan redirect ke /install)
- ❌ `Database connection failed` → Config ada tapi koneksi gagal

### Test Koneksi Database Manual

```bash
mysql -h localhost -u dikikurn_maslak -p dikikurn_maslak
```

Jika gagal, berarti masalah ada di database, bukan di aplikasi.

---

## 📝 Prioritas Pembacaan Konfigurasi

Aplikasi sekarang membaca konfigurasi database dengan urutan prioritas:

1. **Environment Variables** (dari cPanel atau PM2) ← **Paling direkomendasikan**
2. **File .env** (jika environment variables tidak ada)
3. **File config.json** (fallback terakhir)

---

## ⚠️ Keamanan

**PENTING**:

- ❌ **JANGAN** commit file `config.json` atau `.env` ke Git/repository!
- ✅ File-file ini sudah ditambahkan ke `.gitignore`
- ✅ Gunakan `config.json.example` atau `.env.example` untuk template
- ✅ Set permissions yang benar di server:
  ```bash
  chmod 600 /home/dikikurn/maslak/config.json
  chmod 600 /home/dikikurn/maslak/.env
  ```

---

## 💡 Tips Deployment

1. **Build di local** terlebih dahulu:

   ```bash
   npm run build
   ```

2. **Upload semua file** termasuk:

   - Folder `dist/` (hasil build)
   - File `config.json` (jika pakai cara 2)
   - Folder `src/` dan `node_modules/`

3. **Test setelah restart**:

   ```bash
   pm2 restart maslak-cms
   pm2 logs maslak-cms
   ```

4. **Akses website** dan pastikan tidak redirect ke `/install`

---

## 📞 Troubleshooting Lanjutan

Jika masih bermasalah setelah mengikuti panduan di atas:

1. **Cek permission file**:

   ```bash
   ls -la /home/dikikurn/maslak/config.json
   ls -la /home/dikikurn/maslak/.env
   ```

2. **Cek isi file**:

   ```bash
   cat /home/dikikurn/maslak/config.json
   cat /home/dikikurn/maslak/.env
   ```

3. **Test manual di terminal**:

   ```bash
   cd /home/dikikurn/maslak
   node -e "console.log(process.env.DB_HOST)"
   ```

4. **Cek PM2 environment**:
   ```bash
   pm2 show maslak-cms
   ```

Jika semua cara di atas tidak berhasil, kemungkinan ada masalah dengan:

- Hosting provider yang tidak support environment variables
- File permissions yang salah
- Database credentials yang tidak valid

---

**Dibuat**: 2025-12-14  
**Versi Aplikasi**: CMS Maslak v0.0.1  
**Status**: Terselesaikan ✅
