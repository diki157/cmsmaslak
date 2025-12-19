# Panduan Deployment CMS Maslak

## 🚀 Cara Deploy (Upload Saja!)

### Langkah 1: Build di Local (Windows)

Di komputer development Anda:

```bash
# Pastikan di folder project
cd d:\project study\cmsislami\cmsislami

# Install dependencies (jika belum)
npm install

# Build project
npm run build
```

Setelah build berhasil, folder `dist/` akan dibuat.

### Langkah 2: Upload ke Server

Upload **SEMUA file** ke server hosting:

- ✅ Folder `src/`
- ✅ Folder `dist/` (hasil build)
- ✅ Folder `node_modules/` (atau run `npm install` di server)
- ✅ Folder `public/`
- ✅ File `server.mjs`
- ✅ File `package.json`
- ✅ File `astro.config.mjs`
- ✅ File `tailwind.config.cjs`
- ✅ File `tsconfig.json`

Upload ke: `/home/dikikurn/maslak/`

### Langkah 3: Install Dependencies di Server (Jika Belum Upload node_modules)

```bash
cd /home/dikikurn/maslak
npm install --production
```

**Catatan**: Jika Anda sudah upload folder `node_modules/` maka skip langkah ini.

### Langkah 4: Jalankan Server

```bash
cd /home/dikikurn/maslak
npm run server
```

Atau dengan PM2 (recommended):

```bash
pm2 start server.mjs --name "maslak-cms"
pm2 save
```

### Langkah 5: Setup Database via Browser

Buka browser dan akses:

```
http://your-domain.com/install
```

Isi form instalasi dan klik **Install CMS**.

**Selesai!** ✅

---

## 📦 Checklist File yang Harus Di-Upload

```
/home/dikikurn/maslak/
├── dist/                  ✅ (hasil npm run build)
├── node_modules/          ✅ (atau npm install di server)
├── public/                ✅ (termasuk folder uploads/)
│   └── uploads/           ✅ (PENTING! untuk logo/favicon)
│       └── settings/      ✅
├── src/                   ✅ (PENTING! untuk server.mjs)
├── db.js                  ✅ (PENTING! untuk server.mjs)
├── astro.config.mjs       ✅
├── package.json           ✅
├── server.mjs             ✅
├── tailwind.config.cjs    ✅
├── tsconfig.json          ✅
└── config.json            ⚠️ (OPSIONAL - fallback jika .env tidak bekerja)
```

**CATATAN PENTING**:

- **TIDAK PERLU upload folder `src/`** jika sudah build di local, karena sudah ter-bundle di `dist/`!
- **Folder `public/uploads/`** WAJIB di-upload dan pastikan permission 755
  ```bash
  chmod 755 -R public/uploads/
  ```
- **File `config.json`** hanya perlu di-upload jika hosting Anda tidak mendukung file `.env` dengan baik
- **Prioritas konfigurasi**: Environment Variables > `.env` > `config.json`

---

## ⚡ Update Aplikasi (Setelah Ada Perubahan)

### Di Local (Windows):

```bash
# Pull code baru atau edit manual
git pull  # jika pakai git

# Build ulang
npm run build
```

### Upload ke Server:

- Upload folder `dist/` yang baru
- Upload file yang berubah (jika ada)

### Di Server:

```bash
# Restart server
pm2 restart maslak-cms
```

---

## 🔧 Alternatif: Zip Upload

Jika file banyak, bisa di-zip dulu:

### Di Local:

```bash
# Setelah build, zip semuanya
# Gunakan 7zip atau WinRAR untuk zip folder project
```

### Di Server:

```bash
cd /home/dikikurn
unzip maslak.zip
cd maslak
npm install --production
pm2 start server.mjs --name "maslak-cms"
```

---

## 📋 Commands Server

```bash
# Lihat status
pm2 status

# Restart
pm2 restart maslak-cms

# Stop
pm2 stop maslak-cms

# Lihat logs
pm2 logs maslak-cms

# Start saat server reboot
pm2 startup
pm2 save
```

---

## � Troubleshooting

### Error: Cannot find module 'db.js'

**Penyebab**: Folder `dist/` tidak ter-upload atau rusak

**Solusi**:

1. Pastikan folder `dist/` sudah di-upload lengkap
2. Atau di server, jalankan: `npm run build` (jika mau build di server)
3. Restart: `pm2 restart maslak-cms`

### Error: Port 3001 sudah dipakai

**Solusi**:

```bash
# Cari process yang pakai port 3001
lsof -i :3001

# Kill process tersebut
kill -9 <PID>

# Atau edit server.mjs untuk ganti port
```

### Halaman /install Tidak Bisa Diakses

**Solusi**:

1. Pastikan server sudah running: `pm2 status`
2. Cek logs: `pm2 logs maslak-cms`
3. Pastikan port 3001 terbuka di firewall
4. Akses dengan IP: `http://192.168.1.100:3001/install`

### ⚠️ Aplikasi Kembali ke /install Setelah Restart

**Penyebab**: File `.env` tidak terbaca oleh hosting setelah restart Node.js

**Solusi Terbaik - Set Environment Variables di cPanel**:

1. Login ke **cPanel** → **Setup Node.js App**
2. Pilih aplikasi Anda
3. Scroll ke **"Environment Variables"**
4. Tambahkan variable berikut:
   ```
   DB_HOST = localhost (atau IP database)
   DB_USER = username_database_anda
   DB_PASSWORD = password_database_anda
   DB_NAME = nama_database_anda
   ```
5. **Save** dan **Restart** aplikasi

**Solusi Alternatif - Menggunakan config.json**:

Jika cPanel tidak mendukung environment variables:

1. Di server, buat file `config.json` di root folder aplikasi dengan isi:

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

2. Pastikan file ini **di-upload** bersama dengan aplikasi

3. Restart aplikasi: `pm2 restart maslak-cms`

**Catatan**: Aplikasi sekarang akan otomatis membaca konfigurasi dengan prioritas:

1. Environment variables (`.env` atau cPanel Environment Variables) ← **Direkomendasikan**
2. File `config.json` ← **Fallback**

### Error: Database Connection Failed Setelah Restart

**Solusi**:

1. **Cek logs** untuk melihat error spesifik:

   ```bash
   pm2 logs maslak-cms --lines 50
   ```

2. **Pastikan file config ada**:

   ```bash
   ls -la /home/dikikurn/maslak/config.json
   cat /home/dikikurn/maslak/.env
   ```

3. **Test koneksi database**:

   ```bash
   mysql -u dikikurn_maslak -p
   ```

4. **Restart dengan environment variables** (jika pakai PM2):
   ```bash
   pm2 delete maslak-cms
   pm2 start server.mjs --name "maslak-cms" --env production \
     --update-env \
     -e /home/dikikurn/maslak/.env
   pm2 save
   ```

### Logo / Favicon Tidak Muncul Setelah Upload

**Penyebab**: Database column `settings.value` tipe `TEXT` (max 64KB), tidak bisa menyimpan base64 image yang besar.

**Solusi Cepat**:

1. **Via Browser** (termudah):

   ```
   Akses: https://your-domain.com/api/fix-settings
   ```

2. **Via phpMyAdmin** di cPanel:

   - Buka **phpMyAdmin** → pilih database
   - Tab **SQL**, jalankan:
     ```sql
     ALTER TABLE settings MODIFY COLUMN value LONGTEXT;
     ```

3. **Re-upload logo** di Admin Panel → Settings

**Lihat panduan lengkap**: `FIX-LOGO-FAVICON.md`

### Video Upload Error: Unknown Column 'video_url'

**Penyebab**: Database dibuat dengan schema lama (`url`, `thumbnail`) sedangkan kode pakai schema baru (`video_url`, `thumbnail_url`).

**Solusi Cepat**:

1. **Via Browser** (termudah):

   ```
   Akses: https://your-domain.com/api/fix-videos
   ```

2. **Via phpMyAdmin**:
   ```sql
   ALTER TABLE videos CHANGE COLUMN url video_url VARCHAR(255) NOT NULL;
   ALTER TABLE videos CHANGE COLUMN thumbnail thumbnail_url VARCHAR(255);
   ALTER TABLE videos MODIFY COLUMN status VARCHAR(20) DEFAULT 'active';
   ```

**Lihat panduan lengkap**: `FIX-VIDEOS-UPLOAD.md`

---

## 💡 Tips

1. **Upload via FTP/SFTP**: Gunakan FileZilla atau WinSCP
2. **Upload via SSH**: Gunakan `scp` atau `rsync`
3. **Jangan upload**: `.env`, `.git/`, `node_modules/` (install di server saja lebih cepat)
4. **Gunakan PM2**: Agar server auto-restart jika crash atau server reboot

---

## 🎯 Ringkasan Singkat

```bash
# DI LOCAL (Windows):
npm run build

# UPLOAD ke server:
# - Semua file termasuk folder dist/

# DI SERVER:
cd /home/dikikurn/maslak
npm install --production
pm2 start server.mjs --name "maslak-cms"
pm2 save

# DI BROWSER:
# Buka: http://your-domain.com/install
# Klik Install
```

**TIDAK PERLU build di server!** Build sekali di local, upload, running! 🚀
