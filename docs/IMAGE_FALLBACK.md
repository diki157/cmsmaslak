# Image Fallback System

## Overview

Sistem otomatis untuk menangani gambar yang gagal load (404, broken URL, dll) dengan mengganti menggunakan SVG placeholder. Ini mencegah browser melakukan repeated request ke server untuk gambar yang tidak ada, sehingga mengurangi beban server.

## How It Works

### 1. Auto Fallback dengan `data-fallback` Attribute

Semua tag `<img>` yang memiliki attribute `data-fallback` akan otomatis diganti dengan SVG placeholder jika gagal load.

```html
<img
  src="https://example.com/image.jpg"
  alt="Article Image"
  data-fallback="No Image"
  class="w-full h-full object-cover"
/>
```

### 2. SVG Placeholder

Ketika gambar gagal load, akan diganti dengan SVG placeholder yang berisi teks (default: "No Image"):

```svg
<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>
  <rect width='400' height='300' fill='#f3f4f6'/>
  <text x='50%' y='50%' text-anchor='middle' fill='#9ca3af'>No Image</text>
</svg>
```

### 3. Automatic Loading

Script `image-fallback.js` dimuat di `MainLayout.astro` dan akan:

- Mendeteksi semua img dengan attribute `data-fallback`
- Menambahkan event listener `error` sekali saja (prevent duplicate)
- Mengganti src dengan SVG placeholder saat error
- Mendukung Astro view transitions

## Features

✅ **Prevent Repeated Requests** - Gambar error hanya di-request sekali
✅ **SVG Placeholder** - Tampilan visual yang lebih baik daripada broken image
✅ **Dark Mode Support** - Placeholder menyesuaikan tema
✅ **Performance** - Mengurangi beban server dan bandwidth
✅ **Configurable Text** - Custom teks placeholder via `data-fallback`
✅ **View Transitions Ready** - Support Astro page transitions

## Usage Examples

### Basic Usage

```astro
<img
  src={article.featured_image}
  alt={article.title}
  data-fallback="No Image"
/>
```

### Custom Placeholder Text

```astro
<img
  src={video.thumbnail_url}
  alt={video.title}
  data-fallback="No Thumbnail"
/>
```

### Dynamic Content

```javascript
// JavaScript dapat memanggil global function
window.handleImageError(imgElement, "Custom Text");
```

## Files Modified

1. **`/public/js/image-fallback.js`** - Main script
2. **`/src/layouts/MainLayout.astro`** - Script loader + CSS
3. **`/src/pages/index.astro`** - Homepage images
4. **`/src/pages/article/[slug].astro`** - Article images (if updated)
5. **`/src/pages/category/[slug].astro`** - Category images (if updated)

## Browser Support

- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Data URIs for SVG
- ✅ Event listeners with `once` option

## Performance Impact

**Before**:

- Broken image URL requested repeatedly
- Network errors logged
- Poor UX with broken image icon

**After**:

- Single request attempt
- Immediate fallback to SVG
- Clean placeholder appearance
- Reduced server load

## Customization

### Change Placeholder Colors

Edit in `MainLayout.astro`:

```css
.image-placeholder {
  background-color: #f3f4f6; /* Light mode */
}
.dark .image-placeholder {
  background-color: #1f2937; /* Dark mode */
}
```

### Change Placeholder SVG

Edit `createPlaceholderSVG()` function in `image-fallback.js`:

```javascript
const createPlaceholderSVG = (width = 400, height = 300, text = "No Image") => {
  return `data:image/svg+xml,%3Csvg...`;
};
```

## Notes

- Script dijalankan saat `DOMContentLoaded` dan `astro:page-load`
- Error hanya di-handle sekali per image (flag: `data-error-occurred`)
- Srcset dihapus saat error untuk prevent additional requests
- Compatible dengan lazy loading
