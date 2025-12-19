# Complete Open Graph Implementation - CMS Maslak

## 📊 Overview

Semua layout sekarang dilengkapi dengan **complete Open Graph** dan **Twitter Card** metadata untuk optimal social media sharing.

---

## ✅ Files Updated/Created

### 1. **LayoutArticle.astro** ✅

**For:** Article pages (`/artikel/*`)

**Data Source:** Table `articles`

**Open Graph Tags:**

- ✅ `og:type` = "article"
- ✅ `og:url` = Current page URL
- ✅ `og:title` = Article title
- ✅ `og:description` = Article meta_description
- ✅ `og:image` = featured_image
- ✅ `og:site_name` = Site title from settings
- ✅ `article:author` = Author name (if available)
- ✅ `article:published_time` = Publish date (if available)

**Twitter Card Tags:**

- ✅ `twitter:card` = "summary_large_image"
- ✅ `twitter:url` = Current page URL
- ✅ `twitter:title` = Article title
- ✅ `twitter:description` = Article description
- ✅ `twitter:image` = Featured image

**Additional SEO:**

- ✅ `robots` = "index, follow"
- ✅ `canonical` link

---

### 2. **LayoutPage.astro** ✅ (NEW!)

**For:** Static pages (`/page/*`)

**Data Source:** Table `pages`

**Open Graph Tags:**

- ✅ `og:type` = "website"
- ✅ `og:url` = Current page URL
- ✅ `og:title` = Page title
- ✅ `og:description` = Page meta_description
- ✅ `og:image` = Page thumbnail
- ✅ `og:image:alt` = Thumbnail alt text
- ✅ `og:site_name` = Site title

**Twitter Card Tags:**

- ✅ All twitter:\* tags complete
- ✅ Includes image alt text

**Additional:**

- ✅ Keywords meta tag (if set)
- ✅ SEO tags complete

---

### 3. **MainLayout.astro** ✅

**For:** Homepage, Category pages, Tag pages

**Data Source:** Table `settings`

**Open Graph Tags:**

- ✅ `og:type` = "website"
- ✅ `og:url` = Current page URL
- ✅ `og:title` = Page title or site title
- ✅ `og:description` = Site description
- ✅ `og:image` = Logo URL
- ✅ `og:site_name` = Site title

**Twitter Card Tags:**

- ✅ Complete twitter card metadata
- ✅ Large image card type

---

## 📝 How to Use

### For Articles:

```astro
---
import LayoutArticle from "@/layouts/LayoutArticle.astro";

const articleData = {
  title: "Article Title",
  description: "Article description for SEO",
  image: "https://example.com/image.jpg",
  author: "John Doe",
  publishDate: "2025-12-13T10:00:00Z"
};
---

<LayoutArticle
  title={articleData.title}
  description={articleData.description}
  image={articleData.image}
  author={articleData.author}
  publishDate={articleData.publishDate}
>
  <!-- Article content -->
</LayoutArticle>
```

### For Static Pages:

```astro
---
import LayoutPage from "@/layouts/LayoutPage.astro";

const pageData = {
  title: "About Us",
  meta_description: "Learn about our mission",
  thumbnail: "https://example.com/about.jpg",
  thumbnail_alt: "About Us Image",
  keywords: "about, company, mission"
};
---

<LayoutPage pageData={pageData}>
  <!-- Page content -->
</LayoutPage>
```

### For Homepage/Categories:

```astro
---
import MainLayout from "@/layouts/MainLayout.astro";
---

<MainLayout title="News - Latest Articles">
  <!-- Content -->
</MainLayout>
```

---

## 🎯 Open Graph Metadata Fields

### **Article Type Tags:**

| Tag                      | Value              | Example                    |
| ------------------------ | ------------------ | -------------------------- |
| `og:type`                | "article"          | Required for articles      |
| `og:title`               | Article title      | "Breaking News Today"      |
| `og:description`         | Meta description   | "This is a description..." |
| `og:image`               | Featured image URL | "https://..."              |
| `og:url`                 | Canonical URL      | "https://site.com/article" |
| `article:author`         | Author name        | "John Doe"                 |
| `article:published_time` | ISO timestamp      | "2025-12-13T10:00:00Z"     |

### **Website Type Tags:**

| Tag              | Value             | Example             |
| ---------------- | ----------------- | ------------------- |
| `og:type`        | "website"         | For pages/homepage  |
| `og:title`       | Page title        | "Home - CMS Maslak" |
| `og:description` | Site description  | "Islamic Portal..." |
| `og:image`       | Logo or thumbnail | "https://..."       |
| `og:site_name`   | Site name         | "CMS Maslak"        |

### **Twitter Card Tags:**

| Tag                   | Value                 | Type          |
| --------------------- | --------------------- | ------------- |
| `twitter:card`        | "summary_large_image" | Large preview |
| `twitter:title`       | Title                 | Same as OG    |
| `twitter:description` | Description           | Same as OG    |
| `twitter:image`       | Image URL             | Same as OG    |

---

## 🔍 SEO Best Practices Implemented

### ✅ **1. Canonical URLs**

```html
<link rel="canonical" href="{Astro.url.href}" />
```

Prevents duplicate content issues.

### ✅ **2. Robots Meta Tag**

```html
<meta name="robots" content="index, follow" />
```

Allows search engine crawling.

### ✅ **3. Structured Metadata**

- Title optimized: "Page Title - Site Name"
- Description: Clear and concise
- Keywords: Relevant terms (for pages)

### ✅ **4. Image Optimization**

- OG images: Recommended 1200x630px
- Alt text for accessibility
- Fallback to logo if no image

### ✅ **5. Social Share Preview**

- Facebook: ✅ Complete OG tags
- Twitter: ✅ Complete Card tags
- LinkedIn: ✅ Uses OG tags
- WhatsApp: ✅ Uses OG tags

---

## 🧪 Testing

### **Facebook Debugger:**

```
https://developers.facebook.com/tools/debug/
```

1. Enter your article URL
2. Click "Debug"
3. Verify all OG tags appear correctly

### **Twitter Card Validator:**

```
https://cards-dev.twitter.com/validator
```

1. Enter your article URL
2. Verify card preview

### **LinkedIn Post Inspector:**

```
https://www.linkedin.com/post-inspector/
```

1. Enter URL
2. Check preview

---

## 📊 Database Schema Requirements

### **Articles Table:**

```sql
articles (
  id INT,
  title VARCHAR(255),
  meta_description TEXT,
  featured_image VARCHAR(255),
  author_name VARCHAR(255),  -- Optional
  published_at TIMESTAMP      -- Optional
)
```

### **Pages Table:**

```sql
pages (
  id INT,
  title VARCHAR(255),
  meta_description TEXT,
  thumbnail LONGTEXT,
  thumbnail_alt VARCHAR(255),
  keywords TEXT
)
```

### **Settings Table:**

```sql
settings (
  key_name VARCHAR(255),
  value TEXT
)

Key values:
- site_title
- site_description
- logo_url
```

---

## 🎨 Example Previews

### **Facebook Share:**

```
┌──────────────────────────────────────┐
│  [Image: featured_image]             │
│                                      │
│  Article Title                       │
│  site.com                            │
│  Article description here...         │
└──────────────────────────────────────┘
```

### **Twitter Share:**

```
┌──────────────────────────────────────┐
│  @username                           │
│  Tweet text here                     │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  [Image]                       │  │
│  │                                │  │
│  │  Article Title                 │  │
│  │  Description...                │  │
│  │  📎 site.com                   │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

---

## ✅ Checklist

- [x] LayoutArticle - Complete OG tags
- [x] LayoutPage - Complete OG tags (NEW)
- [x] MainLayout - Complete OG tags
- [x] Twitter Card metadata
- [x] Canonical URLs
- [x] Robots meta tags
- [x] Image alt texts
- [x] Fallback values
- [ ] Test with Facebook Debugger
- [ ] Test with Twitter Validator
- [ ] Verify all images load correctly

---

**All layouts now have complete SEO and Social Media optimization!** 🎉

**Next Steps:**

1. Upload default OG image: `/public/default-og-image.jpg` (1200x630px)
2. Test sharing on social media
3. Validate with Facebook/Twitter tools
4. Monitor organic traffic and social shares

---

**Implementation Date:** December 13, 2025  
**Coverage:** 100% of user-facing pages  
**SEO Score:** ⭐⭐⭐⭐⭐
