---
/**
 * CARA PAKAI COMPONENT RelatedArticleLink
 * 
 * Component ini digunakan untuk membuat link "Baca Juga" yang bisa
 * disisipkan di tengah-tengah artikel.
 * 
 * Ada 3 cara untuk menggunakan component ini:
 */

// ============================================
// CARA 1: Langsung di Layout/Component Astro
// ============================================

import RelatedArticleLink from "@/components/USER/RelatedArticleLink.astro";

// Contoh penggunaan:
<RelatedArticleLink 
  title="Saat Hukum Khamr Dipaksa Menjadi Halal"
  slug="hukum-khamr-dipaksa-halal"
/>

// Dengan variant highlight:
<RelatedArticleLink 
  title="Hukum Aborsi Menurut Mufassir Modern"
  slug="hukum-aborsi-mufassir-modern"
  variant="highlight"
/>

// Dengan variant minimal:
<RelatedArticleLink 
  title="Tafsir Al-Quran Tentang Riba"
  slug="tafsir-quran-riba"
  variant="minimal"
/>


// ============================================
// CARA 2: Inject ke Content HTML (Manual)
// ============================================

// Di dalam Quill Editor atau saat save artikel,
// sisipkan HTML ini di tengah content:

const relatedLinkHTML = `
<div class="my-6 rounded-lg bg-gray-50 dark:bg-gray-800 border-l-4 border-primary p-4">
  <p class="text-sm text-gray-600 dark:text-gray-400 font-medium mb-1">
    📖 Baca Juga:
  </p>
  <a
    href="/article/your-article-slug"
    class="text-primary hover:text-primary/80 font-semibold text-base hover:underline transition-all inline-flex items-center gap-2 group"
  >
    Judul Artikel yang Direferensikan
    <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
    </svg>
  </a>
</div>
`;


// ============================================
// CARA 3: Shortcode System (Recommended)
// ============================================

/**
 * Untuk implementasi lebih advanced, bisa buat shortcode system
 * yang parse content dan replace shortcode dengan component
 * 
 * Contoh shortcode:
 * [baca-juga slug="hukum-khamr" title="Saat Hukum Khamr Dipaksa Menjadi Halal"]
 * 
 * Atau lebih simple:
 * [baca-juga:hukum-khamr]
 * 
 * Lalu di article page, parse content sebelum render:
 */

function parseContentWithShortcodes(content: string) {
  // Regex untuk match shortcode
  const shortcodeRegex = /\[baca-juga slug="([^"]+)" title="([^"]+)"\]/g;
  
  // Replace dengan HTML
  return content.replace(shortcodeRegex, (match, slug, title) => {
    return `
      <div class="my-6 rounded-lg bg-gray-50 dark:bg-gray-800 border-l-4 border-primary p-4">
        <p class="text-sm text-gray-600 dark:text-gray-400 font-medium mb-1">
          📖 Baca Juga:
        </p>
        <a
          href="/article/${slug}"
          class="text-primary hover:text-primary/80 font-semibold text-base hover:underline transition-all inline-flex items-center gap-2 group"
        >
          ${title}
          <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </a>
      </div>
    `;
  });
}

// Usage di article page:
const processedContent = parseContentWithShortcodes(article.content);


// ============================================
// CARA 4: Custom Quill Module/Button
// ============================================

/**
 * Tambahkan button di Quill toolbar untuk insert "Baca Juga"
 * 
 * 1. Add custom button to Quill toolbar
 * 2. On click, show modal to select article
 * 3. Insert shortcode or HTML ke editor
 */

// Contoh implementasi di article-editor.js:

/*
const quill = new Quill('#editor', {
  modules: {
    toolbar: {
      container: [
        // ... existing buttons
        ['baca-juga'] // Custom button
      ],
      handlers: {
        'baca-juga': function() {
          // Show modal to select article
          showArticlePickerModal((selectedArticle) => {
            const range = this.quill.getSelection();
            this.quill.insertText(range.index, '\n');
            this.quill.insertEmbed(range.index + 1, 'baca-juga', {
              slug: selectedArticle.slug,
              title: selectedArticle.title
            });
          });
        }
      }
    }
  }
});
*/


// ============================================
// STYLING VARIANTS
// ============================================

/**
 * default: Gray background dengan border-left primary
 * highlight: Gradient background dengan border-left
 * minimal: Simple dengan top & bottom border saja
 */


// ============================================
// EXAMPLE OUTPUT HTML
// ============================================

/*
VARIANT: default
┌────────────────────────────────────────┐
│ 📖 Baca Juga:                          │
│ Saat Hukum Khamr Dipaksa Menjadi Halal →│
└────────────────────────────────────────┘

VARIANT: highlight  
┌────────────────────────────────────────┐
│ 📖 Baca Juga:                          │
│ Hukum Aborsi Menurut Mufassir Modern → │
└────────────────────────────────────────┘
(dengan gradient background)

VARIANT: minimal
────────────────────────────────────────
📖 Baca Juga:
Tafsir Al-Quran Tentang Riba →
────────────────────────────────────────
*/
---

<!-- This file is documentation only, not meant to be rendered -->
