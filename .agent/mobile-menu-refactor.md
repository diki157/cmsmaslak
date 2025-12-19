# Mobile Menu Refactoring

## Objective

Membuat menu mobile yang konsisten antara `MainLayout.astro` dan `LayoutArticle.astro` dengan menggunakan komponen yang dapat digunakan kembali (reusable component).

## Changes Made

### 1. Created Reusable MobileMenu Component

**File:** `src/components/USER/MobileMenu.astro`

Komponen baru ini mencakup:

- Mobile menu overlay/backdrop dengan efek blur
- Navigation drawer yang slide dari kiri
- Support untuk menu dengan submenu (children)
- Animasi collapse/expand untuk submenu
- Event handlers untuk membuka/menutup menu
- Auto-close saat layar di-resize ke desktop
- TypeScript interface untuk props

### 2. Updated MainLayout.astro

**File:** `src/layouts/MainLayout.astro`

Changes:

- ✅ Import `MobileMenu` component
- ✅ Replace inline mobile menu markup dengan `<MobileMenu />` component
- ✅ Remove duplicate mobile menu JavaScript handlers
- ✅ Simplified codebase dengan mengurangi ~100 baris kode

### 3. Updated LayoutArticle.astro

**File:** `src/layouts/LayoutArticle.astro`

Changes:

- ✅ Import `MobileMenu` component
- ✅ Add `<MobileMenu />` component ke body
- ✅ Add image fallback styling (untuk konsistensi dengan MainLayout)
- ✅ Add image fallback script reference

### 4. Updated ArticleNavbar.astro

**File:** `src/components/USER/ArticleNavbar.astro`

Changes:

- ✅ Changed mobile menu button ID dari `mobile-menu-btn` ke `hamburger-menu` (untuk compatibility dengan MobileMenu component)
- ✅ Removed old mobile menu drawer markup (~70 baris kode)
- ✅ Removed duplicate mobile menu toggle JavaScript handlers (~40 baris kode)

## Benefits

1. **Code Reusability**: Menu mobile sekarang menggunakan satu component yang sama di semua layout
2. **Consistency**: User experience yang konsisten across different pages
3. **Maintainability**: Perubahan pada mobile menu hanya perlu dilakukan di satu tempat
4. **Reduced Code**: Total pengurangan ~200+ baris kode duplikat
5. **Better Organization**: Separation of concerns - layout vs component logic

## Features of MobileMenu Component

- ✨ Slide-in animation dari kiri
- ✨ Dark overlay backdrop dengan blur effect
- ✨ Support untuk nested menus (children)
- ✨ Smooth expand/collapse untuk submenus
- ✨ Auto-close saat resize ke desktop (>= 1024px)
- ✨ Body scroll lock saat menu terbuka
- ✨ Click outside to close
- ✨ Keyboard accessible dengan aria-labels
- ✨ Support untuk Astro page transitions

## Testing Checklist

- [ ] Test mobile menu di MainLayout pages
- [ ] Test mobile menu di LayoutArticle pages
- [ ] Test submenu expand/collapse functionality
- [ ] Test menu close pada backdrop click
- [ ] Test menu close pada link click
- [ ] Test auto-close pada window resize
- [ ] Test dark mode compatibility
- [ ] Test Astro page transitions compatibility

## Usage

```astro
<MobileMenu
  siteTitle={siteTitle}
  logoUrl={logoUrl}
  menuItems={menuItems}
/>
```

**Props:**

- `siteTitle` (string): Nama website untuk ditampilkan di header mobile menu
- `logoUrl` (string, optional): URL logo untuk ditampilkan di header mobile menu
- `menuItems` (MenuItem[]): Array menu items dengan structure:
  ```typescript
  interface MenuItem {
    label: string;
    url: string;
    children?: MenuItem[];
  }
  ```

## Notes

- Hamburger button harus memiliki ID `hamburger-menu` untuk trigger open menu
- Component ini kompatibel dengan Astro's View Transitions
- Menggunakan Tailwind CSS classes untuk styling
- Z-index: backdrop (60), drawer (70) untuk proper layering
