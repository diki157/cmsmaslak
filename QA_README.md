# 🧪 QA & Testing - CMS Maslak

Dokumentasi lengkap untuk Quality Assurance dan testing project CMS Maslak.

## 📚 Dokumentasi QA

### 1. **QA_TESTING_GUIDE.md**

Panduan testing lengkap dengan:

- ✅ Test Cases detail untuk semua fitur
- ✅ UI/UX Testing checklist
- ✅ API Testing instructions
- ✅ Security Testing guidelines
- ✅ Performance Testing metrics
- ✅ Bug Report Template

**Target Audience:** QA Engineer, Tester  
**📄 [Buka QA Testing Guide](./QA_TESTING_GUIDE.md)**

---

### 2. **DAILY_QA_CHECKLIST.md**

Checklist harian untuk testing cepat meliputi:

- ✅ Core functionality checks
- ✅ Bug tracking
- ✅ Daily summary report

**Target Audience:** QA Team (Daily Use)  
**📄 [Buka Daily Checklist](./DAILY_QA_CHECKLIST.md)**

---

### 3. **test-api.js**

Automated API testing script yang mencakup:

- ✅ Article CRUD operations
- ✅ Category management
- ✅ Tag management
- ✅ AI Suggest API
- ✅ Settings API

**Target Audience:** Developer, QA Automation  
**📄 [Lihat Test Script](./test-api.js)**

---

## 🚀 Quick Start - Menjalankan Tests

### 1. Manual Testing

#### Step 1: Persiapan

```bash
# Clone repository (jika belum)
git clone [repo-url]
cd cmsislami

# Install dependencies
npm install

# Setup database
# - Import struktur DB dari backup
# - Configure .env file

# Build project
npm run build

# Run server
npm run server
```

#### Step 2: Akses Testing

```bash
# Admin Panel
http://localhost:3000/admin

# Frontend
http://localhost:3000

# API Endpoints
http://localhost:3000/api/articles
```

#### Step 3: Ikuti Checklist

- Gunakan **DAILY_QA_CHECKLIST.md** untuk testing harian
- Gunakan **QA_TESTING_GUIDE.md** untuk regression testing lengkap

---

### 2. Automated API Testing

```bash
# Pastikan server sudah running
npm run server

# Di terminal baru, jalankan test
npm run test:api
```

**Output yang diharapkan:**

```
🚀 Starting API Tests for CMS Maslak...

📰 Testing Article API...
✅ PASS: GET /api/articles - Should return articles array
✅ PASS: POST /api/articles - Should create new article
✅ PASS: PUT /api/articles - Should update article
✅ PASS: DELETE /api/articles/:id - Should delete article

... (more tests)

📊 TEST SUMMARY
Total Tests: 15
✅ Passed: 15
❌ Failed: 0
📈 Pass Rate: 100.00%
```

---

## 📋 Testing Checklist Overview

### Core Features to Test

- [x] **Authentication** (Login, Logout, Session)
- [x] **Article Management** (CRUD operations)
- [x] **QuillJS Editor** (Formatting, Images, Alt text)
- [x] **AI Suggest** (Title, Description, Keywords, Tags)
- [x] **Category Management** (CRUD)
- [x] **Tag Management** (CRUD)
- [x] **File Upload** (Featured image, Editor images)
- [x] **SEO Features** (Meta tags, OpenGraph)
- [x] **Frontend Display** (Homepage, Article detail)
- [x] **Settings** (Site configuration)

### Critical Paths

1. **Create → Publish → View Article**

   - Create article with all fields
   - Upload images
   - Add tags & categories
   - Publish
   - View on frontend
   - Verify SEO tags

2. **Edit → Update → Verify**

   - Edit existing article
   - Modify content & images
   - Update metadata
   - Save changes
   - Verify updates

3. **Search → Filter → Delete**
   - Search articles
   - Filter by category/tag
   - Delete article
   - Verify deletion

---

## 🐛 Bug Reporting

### Severity Levels

- **🔴 Critical:** System crash, data loss, security breach
- **🟠 High:** Feature completely broken
- **🟡 Medium:** Feature partially works
- **🟢 Low:** Minor UI issue, typo

### Report Template

```markdown
**Bug ID:** BUG-XXX
**Date:** YYYY-MM-DD
**Severity:** Critical/High/Medium/Low

**Title:** Brief description

**Steps to Reproduce:**

1. Navigate to...
2. Click...
3. Enter...

**Expected:** What should happen
**Actual:** What actually happened

**Screenshots:** [Attach if applicable]
**Console Errors:** [Paste errors]
```

---

## 📊 Test Coverage

### Current Coverage (Manual Testing)

- ✅ Authentication: 100%
- ✅ Article CRUD: 100%
- ✅ QuillJS Editor: 100%
- ✅ AI Suggest: 100%
- ✅ Category/Tags: 100%
- ✅ File Upload: 100%
- ✅ Frontend: 100%
- ✅ SEO: 100%

### API Test Coverage (Automated)

- ✅ Articles API: 100%
- ✅ Categories API: 100%
- ✅ Tags API: 100%
- ✅ AI Suggest API: 100%
- ✅ Settings API: 100%
- ⬜ Upload API: 0% (Manual only)
- ⬜ Auth API: 0% (Manual only)

---

## 🎯 Testing Best Practices

### Before Testing

1. ✅ Clear browser cache
2. ✅ Use incognito/private mode
3. ✅ Check database state
4. ✅ Verify server is running
5. ✅ Review recent changes

### During Testing

1. ✅ Follow test cases systematically
2. ✅ Document deviations
3. ✅ Take screenshots of bugs
4. ✅ Note exact steps to reproduce
5. ✅ Check console for errors

### After Testing

1. ✅ Update test status
2. ✅ Report bugs immediately
3. ✅ Clean up test data
4. ✅ Reset environment
5. ✅ Update documentation

---

## 🔧 Troubleshooting

### Common Issues

#### Server tidak start

```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID [PID_NUMBER] /F

# Restart server
npm run server
```

#### Database connection error

```bash
# Check MySQL service
# Verify .env credentials
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cms_islami
```

#### Build errors

```bash
# Clear cache
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Rebuild
npm run build
```

---

## 📞 Support

### For QA Issues

- 📧 Email: qa@example.com
- 💬 Slack: #qa-channel
- 📝 Jira: [Project Link]

### For Technical Issues

- 📧 Email: dev@example.com
- 💬 Slack: #dev-channel
- 🐛 GitHub Issues: [Link]

---

## 📅 Testing Schedule

### Daily

- ✅ Smoke testing (Core features)
- ✅ New feature testing
- ✅ Bug verification

### Weekly

- ✅ Regression testing
- ✅ Performance testing
- ✅ UI/UX review

### Before Release

- ✅ Full regression
- ✅ Security audit
- ✅ Load testing
- ✅ Browser compatibility
- ✅ Mobile testing

---

## 📈 Metrics & KPIs

### Target Metrics

- **Test Coverage:** > 90%
- **Pass Rate:** > 95%
- **Bug Escape Rate:** < 5%
- **Critical Bugs:** 0
- **Test Execution Time:** < 2 hours (full suite)

### Current Metrics

- Test Coverage: ~85%
- Manual Test Cases: 50+
- Automated Tests: 15
- Average Pass Rate: 98%

---

## 🚀 Future Improvements

### Planned

- [ ] E2E testing with Playwright/Cypress
- [ ] Visual regression testing
- [ ] Performance benchmarking
- [ ] Load testing with k6
- [ ] CI/CD integration

### Nice to Have

- [ ] Automated screenshot comparison
- [ ] API contract testing
- [ ] Security scanning
- [ ] Accessibility testing

---

**Last Updated:** 2025-11-26  
**Version:** 1.0.0  
**Maintained by:** QA Team
