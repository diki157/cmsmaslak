# 🤖 Automated QA Testing - Quick Guide

## 🚀 Quick Start

### Menjalankan Automated QA Tests

```bash
# Pastikan server sudah running di terminal pertama
npm run server

# Di terminal kedua, jalankan QA tests
npm run qa
```

## 📊 Output yang Diharapkan

```
============================================================
AUTOMATED QA TEST - CMS ISLAMI
============================================================

[TEST 1] GET /api/articles
✓ PASS - Found 10 articles

[TEST 2] GET /api/categories
✓ PASS - Found 5 categories

[TEST 3] GET /api/tags
✓ PASS - Found 8 tags

[TEST 4] POST /api/articles (Create)
✓ PASS - Created article ID: 123

[TEST 5] PUT /api/articles (Update)
✓ PASS - Updated article ID: 123

[TEST 6] DELETE /api/articles (Delete)
✓ PASS - Deleted article ID: 123

[TEST 7] POST /api/ai-suggest (Title)
✓ PASS - Suggestion: Test Article About Programming...

[TEST 8] POST /api/ai-suggest (Keywords)
✓ PASS - Keywords: programming, development, software

[TEST 9] GET /api/settings
✓ PASS - Settings retrieved

============================================================
TEST SUMMARY
============================================================
Total Tests: 9
Passed: 9
Failed: 0
Pass Rate: 100.00%
============================================================

Status: SUCCESS - All tests passed!
```

## ✅ Apa yang Ditest?

### API Endpoints

1. **GET /api/articles** - List semua artikel
2. **GET /api/categories** - List semua kategori
3. **GET /api/tags** - List semua tags
4. **POST /api/articles** - Create artikel baru
5. **PUT /api/articles** - Update artikel
6. **DELETE /api/articles/:id** - Delete artikel
7. **POST /api/ai-suggest** (Title) - AI suggest judul
8. **POST /api/ai-suggest** (Keywords) - AI suggest keywords
9. **GET /api/settings** - Get settings

### Database Operations

- ✅ CREATE (Insert ke database)
- ✅ READ (Query dari database)
- ✅ UPDATE (Modify data existing)
- ✅ DELETE (Hapus data)

### AI Features

- ✅ Title generation
- ✅ Keyword extraction

## 🔍 Interpretasi Hasil

### ✓ PASS (Success)

```
[TEST 1] GET /api/articles
✓ PASS - Found 10 articles
```

- Endpoint berfungsi dengan baik
- Response sesuai expected
- Data valid

### ✗ FAIL (Failed)

```
[TEST 4] POST /api/articles (Create)
✗ FAIL - Error: Data too long for column 'content'
```

- Ada masalah dengan endpoint
- Response tidak sesuai
- Perlu investigasi lebih lanjut

## 🐛 Troubleshooting

### Error: fetch failed / ECONNREFUSED

**Masalah:** Server tidak running
**Solusi:**

```bash
# Start server di terminal pertama
npm run server

# Tunggu sampai muncul "Server is running on http://localhost:3000"
# Baru jalankan test di terminal kedua
npm run qa
```

### Error: connect ECONNREFUSED 127.0.0.1:3306

**Masalah:** MySQL tidak running
**Solusi:**

```bash
# Windows: Start MySQL service
net start MySQL80

# Atau via Services app
```

### Error: Data too long for column 'content'

**Masalah:** Database schema belum diupdate
**Solusi:**

```bash
# Akses: http://localhost:3000/admin/update-content-column
# Click "Update Schema"
```

### Pass Rate < 100%

**Masalah:** Ada test yang fail
**Action:**

1. Lihat test mana yang fail
2. Check error message
3. Investigasi endpoint/database
4. Fix bug
5. Re-run test

## 📝 Menambah Test Baru

Edit file `run-qa-tests.js`:

```javascript
// Test 10: YOUR NEW TEST
console.log("[TEST 10] YOUR TEST NAME");
const test10 = await testAPI("GET", "/api/your-endpoint");
if (test10.ok && test10.data) {
  console.log("✓ PASS - Your success message");
  passed++;
} else {
  console.log("✗ FAIL -", test10.error);
  failed++;
}
console.log("");
```

## 🔄 CI/CD Integration (Future)

### GitHub Actions Example

```yaml
name: QA Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: "18"
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Start server
        run: npm run server &
      - name: Wait for server
        run: sleep 10
      - name: Run QA tests
        run: npm run qa
```

## 📊 Best Practices

### Before Running Tests

1. ✅ Pastikan server running
2. ✅ Database accessible
3. ✅ Test data ada (minimal 1 category)
4. ✅ Clear previous test artifacts

### After Running Tests

1. ✅ Review hasil summary
2. ✅ Investigate failures
3. ✅ Clean up test data (optional)
4. ✅ Update test coverage

### Regular Schedule

- **Daily:** Run sebelum commit
- **Weekly:** Full regression
- **Before Release:** Complete test suite

## 🎯 Coverage

### Current Coverage

- Articles CRUD: ✅ 100%
- Categories: ✅ 66% (read only)
- Tags: ✅ 66% (read only)
- AI Suggest: ✅ 50% (2/4 types)
- Settings: ✅ 50% (read only)

### Planned Additions

- [ ] Category CRUD complete
- [ ] Tag CRUD complete
- [ ] All AI suggestion types
- [ ] File upload testing
- [ ] Auth endpoint testing
- [ ] Search functionality

## 📞 Support

**Issues with tests?**

1. Check server logs
2. Verify database state
3. Review error messages
4. Contact dev team

## 🔗 Related Docs

- [QA Testing Guide](./QA_TESTING_GUIDE.md)
- [Daily Checklist](./DAILY_QA_CHECKLIST.md)
- [QA README](./QA_README.md)

---

**Last Updated:** 2025-11-26  
**Script:** run-qa-tests.js  
**Command:** `npm run qa`
