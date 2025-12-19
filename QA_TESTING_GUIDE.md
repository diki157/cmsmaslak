# QA Testing Guide - CMS Maslak

## 📋 Table of Contents

1. [Test Environment Setup](#test-environment-setup)
2. [Functional Testing](#functional-testing)
3. [UI/UX Testing](#uiux-testing)
4. [API Testing](#api-testing)
5. [Security Testing](#security-testing)
6. [Performance Testing](#performance-testing)
7. [Bug Report Template](#bug-report-template)

---

## 🔧 Test Environment Setup

### Prerequisites

- Node.js v18+ installed
- MySQL 8.0+ running
- Browser: Chrome/Firefox latest version

### Setup Steps

```bash
1. Clone repository
2. npm install
3. Copy .env.example to .env
4. Configure database credentials
5. npm run build
6. npm run server
7. Access: http://localhost:3000
```

### Test Accounts

```
Admin:
- Email: admin@example.com
- Password: [Create via registration]

Test User:
- Email: testuser@example.com
- Password: [Create via registration]
```

---

## ✅ Functional Testing

### 1. Authentication & Authorization

#### Test Case: User Registration

| Step | Action                       | Expected Result            | Status |
| ---- | ---------------------------- | -------------------------- | ------ |
| 1    | Navigate to `/auth/register` | Registration form displays | ⬜     |
| 2    | Enter valid email & password | No validation errors       | ⬜     |
| 3    | Click "Register" button      | User created successfully  | ⬜     |
| 4    | Check redirect               | Redirects to login page    | ⬜     |

#### Test Case: User Login

| Step | Action                    | Expected Result                 | Status |
| ---- | ------------------------- | ------------------------------- | ------ |
| 1    | Navigate to `/auth/login` | Login form displays             | ⬜     |
| 2    | Enter valid credentials   | No validation errors            | ⬜     |
| 3    | Click "Login" button      | Login successful                | ⬜     |
| 4    | Check redirect            | Redirects to `/admin` dashboard | ⬜     |
| 5    | Verify session            | Session cookie created          | ⬜     |

#### Test Case: Invalid Login

| Step | Action                   | Expected Result        | Status |
| ---- | ------------------------ | ---------------------- | ------ |
| 1    | Enter wrong password     | Error message displays | ⬜     |
| 2    | Enter non-existent email | Error message displays | ⬜     |
| 3    | Submit empty form        | Validation errors show | ⬜     |

#### Test Case: Logout

| Step | Action              | Expected Result         | Status |
| ---- | ------------------- | ----------------------- | ------ |
| 1    | Click logout button | Session destroyed       | ⬜     |
| 2    | Check redirect      | Redirects to login page | ⬜     |
| 3    | Try accessing admin | Redirects to login      | ⬜     |

---

### 2. Article Management

#### Test Case: Create Article

| Step | Action                                | Expected Result            | Status |
| ---- | ------------------------------------- | -------------------------- | ------ |
| 1    | Navigate to `/admin/articles/create`  | Create form displays       | ⬜     |
| 2    | Fill title (60 chars)                 | No errors                  | ⬜     |
| 3    | Auto-generate slug                    | Slug auto-filled correctly | ⬜     |
| 4    | Add content in editor                 | QuillJS editor works       | ⬜     |
| 5    | Upload image via editor               | Image uploads successfully | ⬜     |
| 6    | Add alt text to image                 | Alt text saved             | ⬜     |
| 7    | Resize image                          | Image resizes properly     | ⬜     |
| 8    | Select/create tags                    | Tags added correctly       | ⬜     |
| 9    | Fill meta description (120-160 chars) | No errors                  | ⬜     |
| 10   | Add keywords                          | Keywords saved             | ⬜     |
| 11   | Upload featured image                 | Image uploads & previews   | ⬜     |
| 12   | Select category                       | Category selected          | ⬜     |
| 13   | Choose status (draft/published)       | Status set correctly       | ⬜     |
| 14   | Click "Publish Article"               | Article created in DB      | ⬜     |
| 15   | Check redirect                        | Redirects to articles list | ⬜     |

#### Test Case: AI Suggest Feature

| Step | Action                             | Expected Result              | Status |
| ---- | ---------------------------------- | ---------------------------- | ------ |
| 1    | Write article content              | Content in editor            | ⬜     |
| 2    | Click "AI Suggest" for Title       | Title generated from content | ⬜     |
| 3    | Click "AI Suggest" for Description | Description generated        | ⬜     |
| 4    | Click "AI Suggest" for Keywords    | Keywords extracted           | ⬜     |
| 5    | Click "AI Suggest" for Tags        | Tags suggested               | ⬜     |

#### Test Case: Edit Article

| Step | Action                        | Expected Result              | Status |
| ---- | ----------------------------- | ---------------------------- | ------ |
| 1    | Navigate to `/admin/articles` | Articles list displays       | ⬜     |
| 2    | Click "Edit" on an article    | Edit form loads with data    | ⬜     |
| 3    | Modify title                  | Changes reflected            | ⬜     |
| 4    | Edit content                  | Editor shows updated content | ⬜     |
| 5    | Change featured image         | New image uploads            | ⬜     |
| 6    | Update tags                   | Tags updated                 | ⬜     |
| 7    | Click "Update Article"        | Article updated in DB        | ⬜     |
| 8    | Verify article ID preserved   | Same article ID              | ⬜     |

#### Test Case: Delete Article

| Step | Action              | Expected Result             | Status |
| ---- | ------------------- | --------------------------- | ------ |
| 1    | Click delete button | Confirmation dialog appears | ⬜     |
| 2    | Confirm deletion    | Article deleted from DB     | ⬜     |
| 3    | Check articles list | Article removed from list   | ⬜     |

#### Test Case: List Articles

| Step | Action                        | Expected Result                    | Status |
| ---- | ----------------------------- | ---------------------------------- | ------ |
| 1    | Navigate to `/admin/articles` | Articles list displays             | ⬜     |
| 2    | Check pagination              | Pagination works (if >10 articles) | ⬜     |
| 3    | Verify data display           | Title, category, status show       | ⬜     |
| 4    | Check action buttons          | Edit/Delete buttons present        | ⬜     |

---

### 3. Category Management

#### Test Case: Create Category

| Step | Action                          | Expected Result          | Status |
| ---- | ------------------------------- | ------------------------ | ------ |
| 1    | Navigate to `/admin/categories` | Category page displays   | ⬜     |
| 2    | Click "Add Category"            | Modal/form opens         | ⬜     |
| 3    | Enter category name             | No errors                | ⬜     |
| 4    | Enter slug                      | Auto-generated correctly | ⬜     |
| 5    | Enter description               | Saved correctly          | ⬜     |
| 6    | Click "Save"                    | Category created         | ⬜     |

#### Test Case: Edit Category

| Step | Action                   | Expected Result   | Status |
| ---- | ------------------------ | ----------------- | ------ |
| 1    | Click "Edit" on category | Edit form loads   | ⬜     |
| 2    | Modify name              | Changes saved     | ⬜     |
| 3    | Update description       | Changes reflected | ⬜     |

#### Test Case: Delete Category

| Step | Action         | Expected Result               | Status |
| ---- | -------------- | ----------------------------- | ------ |
| 1    | Click delete   | Confirmation appears          | ⬜     |
| 2    | Confirm        | Category deleted              | ⬜     |
| 3    | Check articles | Articles in category unlinked | ⬜     |

---

### 4. Tag Management

#### Test Case: Create Tag

| Step | Action                    | Expected Result    | Status |
| ---- | ------------------------- | ------------------ | ------ |
| 1    | Navigate to `/admin/tags` | Tags page displays | ⬜     |
| 2    | Click "Add Tag"           | Modal opens        | ⬜     |
| 3    | Enter tag name            | Saved correctly    | ⬜     |
| 4    | Enter slug                | Auto-generated     | ⬜     |

#### Test Case: Edit Tag

| Step | Action       | Expected Result | Status |
| ---- | ------------ | --------------- | ------ |
| 1    | Click "Edit" | Edit form loads | ⬜     |
| 2    | Modify name  | Changes saved   | ⬜     |

#### Test Case: Delete Tag

| Step | Action         | Expected Result            | Status |
| ---- | -------------- | -------------------------- | ------ |
| 1    | Click delete   | Tag deleted                | ⬜     |
| 2    | Check articles | Tags removed from articles | ⬜     |

---

### 5. Frontend Article Display

#### Test Case: Article List Page

| Step | Action                 | Expected Result             | Status |
| ---- | ---------------------- | --------------------------- | ------ |
| 1    | Navigate to `/`        | Homepage displays           | ⬜     |
| 2    | Check article cards    | All published articles show | ⬜     |
| 3    | Verify featured images | Images display correctly    | ⬜     |
| 4    | Check metadata         | Date, category, author show | ⬜     |
| 5    | Test pagination        | Pagination works            | ⬜     |

#### Test Case: Article Detail Page

| Step | Action                  | Expected Result                | Status |
| ---- | ----------------------- | ------------------------------ | ------ |
| 1    | Click on article        | Navigates to `/article/[slug]` | ⬜     |
| 2    | Check title display     | Title renders correctly        | ⬜     |
| 3    | Verify featured image   | Image displays properly        | ⬜     |
| 4    | Check content rendering | HTML content renders           | ⬜     |
| 5    | Verify typography       | Prose styling applied          | ⬜     |
| 6    | Check images in content | Images display & resize        | ⬜     |
| 7    | Test image alt text     | Alt text present               | ⬜     |
| 8    | Verify metadata         | Category, date, author show    | ⬜     |
| 9    | Check tags              | Tags display correctly         | ⬜     |

---

### 6. SEO & Meta Tags

#### Test Case: SEO Analyzer

| Step | Action                     | Expected Result       | Status |
| ---- | -------------------------- | --------------------- | ------ |
| 1    | Create/edit article        | SEO Analyzer visible  | ⬜     |
| 2    | Fill title (50-60 chars)   | Green indicator shows | ⬜     |
| 3    | Fill description (120-160) | Green indicator shows | ⬜     |
| 4    | Add 3-10 keywords          | Score calculated      | ⬜     |
| 5    | Check overall score        | Score updates live    | ⬜     |

#### Test Case: Meta Tags on Frontend

| Step | Action                 | Expected Result           | Status |
| ---- | ---------------------- | ------------------------- | ------ |
| 1    | View page source       | `<title>` tag present     | ⬜     |
| 2    | Check meta description | Meta tag with description | ⬜     |
| 3    | Verify keywords        | Keywords meta tag present | ⬜     |
| 4    | Check OG tags          | Open Graph tags present   | ⬜     |
| 5    | Test Twitter cards     | Twitter meta tags present | ⬜     |

---

### 7. File Upload

#### Test Case: Featured Image Upload

| Step | Action                       | Expected Result          | Status |
| ---- | ---------------------------- | ------------------------ | ------ |
| 1    | Click upload area            | File dialog opens        | ⬜     |
| 2    | Select valid image (jpg/png) | Upload successful        | ⬜     |
| 3    | Check preview                | Image previews correctly | ⬜     |
| 4    | Check file path              | Saved in `/uploads/`     | ⬜     |
| 5    | Test remove image            | Image removed            | ⬜     |

#### Test Case: Editor Image Upload

| Step | Action                 | Expected Result            | Status |
| ---- | ---------------------- | -------------------------- | ------ |
| 1    | Click image in QuillJS | Upload dialog appears      | ⬜     |
| 2    | Choose image           | Alt text prompt appears    | ⬜     |
| 3    | Enter alt text         | Image uploaded with alt    | ⬜     |
| 4    | Check image in content | Image displays in editor   | ⬜     |
| 5    | Test resize            | Resize handles work        | ⬜     |
| 6    | Double-click image     | Edit alt text dialog opens | ⬜     |

---

### 8. Settings Management

#### Test Case: Site Settings

| Step | Action                        | Expected Result        | Status |
| ---- | ----------------------------- | ---------------------- | ------ |
| 1    | Navigate to `/admin/settings` | Settings page displays | ⬜     |
| 2    | Update site title             | Changes saved          | ⬜     |
| 3    | Update site description       | Changes saved          | ⬜     |
| 4    | Upload site logo              | Logo uploaded          | ⬜     |
| 5    | Save settings                 | Settings updated in DB | ⬜     |

---

## 🎨 UI/UX Testing

### Responsive Design

| Device  | Viewport  | Test            | Status |
| ------- | --------- | --------------- | ------ |
| Desktop | 1920x1080 | Layout proper   | ⬜     |
| Laptop  | 1366x768  | Layout proper   | ⬜     |
| Tablet  | 768x1024  | Layout adapts   | ⬜     |
| Mobile  | 375x667   | Mobile-friendly | ⬜     |

### Browser Compatibility

| Browser | Version | Test Result       | Status |
| ------- | ------- | ----------------- | ------ |
| Chrome  | Latest  | All features work | ⬜     |
| Firefox | Latest  | All features work | ⬜     |
| Safari  | Latest  | All features work | ⬜     |
| Edge    | Latest  | All features work | ⬜     |

### Accessibility

| Test                | Description                         | Status |
| ------------------- | ----------------------------------- | ------ |
| Keyboard Navigation | All interactive elements accessible | ⬜     |
| Alt Text            | All images have alt text            | ⬜     |
| Contrast Ratio      | Text readable (WCAG AA)             | ⬜     |
| Screen Reader       | Content readable by screen reader   | ⬜     |

---

## 🔌 API Testing

### Article API

#### GET /api/articles

```bash
# Test: Get all articles
curl http://localhost:3000/api/articles

Expected: 200 OK, JSON array of articles
```

#### POST /api/articles

```bash
# Test: Create article
curl -X POST http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Article",
    "slug": "test-article",
    "content": "<p>Test content</p>",
    "description": "Test description",
    "status": "draft"
  }'

Expected: 201 Created, Article ID returned
```

#### PUT /api/articles

```bash
# Test: Update article
curl -X PUT http://localhost:3000/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "title": "Updated Title",
    "slug": "updated-slug"
  }'

Expected: 200 OK, Success message
```

#### DELETE /api/articles/:id

```bash
# Test: Delete article
curl -X DELETE http://localhost:3000/api/articles/1

Expected: 200 OK, Success message
```

### Upload API

#### POST /api/upload

```bash
# Test: File upload
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/path/to/image.jpg"

Expected: 200 OK, File URL returned
```

### AI Suggest API

#### POST /api/ai-suggest

```bash
# Test: AI suggestions
curl -X POST http://localhost:3000/api/ai-suggest \
  -H "Content-Type: application/json" \
  -d '{
    "type": "title",
    "content": "Sample article content about programming",
    "title": "",
    "currentValue": ""
  }'

Expected: 200 OK, Suggestion returned
```

---

## 🔒 Security Testing

### Authentication Security

| Test             | Description                | Status |
| ---------------- | -------------------------- | ------ |
| Password Hashing | Passwords bcrypt hashed    | ⬜     |
| Session Security | HttpOnly cookies used      | ⬜     |
| CSRF Protection  | CSRF tokens implemented    | ⬜     |
| SQL Injection    | Parameterized queries used | ⬜     |
| XSS Protection   | Content sanitized          | ⬜     |

### Authorization

| Test                   | Description                 | Status |
| ---------------------- | --------------------------- | ------ |
| Unauthenticated Access | Admin routes protected      | ⬜     |
| Direct URL Access      | Protected pages redirect    | ⬜     |
| API Endpoints          | Auth required for mutations | ⬜     |

### File Upload Security

| Test                 | Description            | Status |
| -------------------- | ---------------------- | ------ |
| File Type Validation | Only images allowed    | ⬜     |
| File Size Limit      | Max size enforced      | ⬜     |
| File Path Security   | No directory traversal | ⬜     |

---

## ⚡ Performance Testing

### Page Load Time

| Page            | Target | Actual | Status |
| --------------- | ------ | ------ | ------ |
| Homepage        | < 2s   |        | ⬜     |
| Article Detail  | < 2s   |        | ⬜     |
| Admin Dashboard | < 3s   |        | ⬜     |
| Create Article  | < 3s   |        | ⬜     |

### Database Performance

| Query           | Records | Time    | Status |
| --------------- | ------- | ------- | ------ |
| List Articles   | 100     | < 100ms | ⬜     |
| Search Articles | 100     | < 200ms | ⬜     |
| Create Article  | 1       | < 50ms  | ⬜     |

### Image Optimization

| Test              | Description                 | Status |
| ----------------- | --------------------------- | ------ |
| Image Compression | Images compressed on upload | ⬜     |
| Lazy Loading      | Images lazy loaded          | ⬜     |
| Responsive Images | Srcset used                 | ⬜     |

---

## 🐛 Bug Report Template

### Bug Report

```markdown
**Bug ID:** BUG-001
**Date:** YYYY-MM-DD
**Reporter:** [Name]
**Status:** Open/In Progress/Closed

**Title:** [Brief description]

**Environment:**

- OS: Windows/Mac/Linux
- Browser: Chrome 120
- Node: v18.17.0

**Steps to Reproduce:**

1. Navigate to...
2. Click on...
3. Enter...

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happened]

**Screenshots:**
[If applicable]

**Console Errors:**
```

[Error messages]

```

**Database State:**
[Relevant DB records]

**Severity:**
- [ ] Critical (System crash/data loss)
- [ ] High (Feature broken)
- [ ] Medium (Feature partially works)
- [ ] Low (Minor issue)

**Priority:**
- [ ] Urgent (Fix immediately)
- [ ] High (Fix in next release)
- [ ] Medium (Fix when possible)
- [ ] Low (Nice to have)
```

---

## 📊 Test Summary Report

### Test Execution Summary

```
Total Test Cases: ___
Passed: ___
Failed: ___
Blocked: ___
Not Executed: ___

Pass Rate: ___%
```

### Critical Bugs Found

```
1. [BUG-001] Description
2. [BUG-002] Description
```

### Recommendations

```
1.
2.
3.
```

---

## 🚀 Test Automation (Future)

### Suggested Tools

- **Unit Testing:** Vitest
- **Integration Testing:** Playwright
- **E2E Testing:** Cypress
- **API Testing:** Postman/Newman
- **Performance:** Lighthouse CI

---

## 📝 Notes for Testers

### Before Testing

1. Clear browser cache
2. Use incognito/private mode
3. Check database state
4. Verify .env configuration

### During Testing

1. Document all steps
2. Take screenshots of bugs
3. Save console logs
4. Note database queries

### After Testing

1. Reset test data
2. Clear uploaded files
3. Update test status
4. Report bugs immediately

---

**Last Updated:** 2025-11-26
**Version:** 1.0.0
**Project:** CMS Maslak
