// Image Fallback Handler - Prevents repeated requests for missing images
// This script should be loaded globally to handle image errors

document.addEventListener("DOMContentLoaded", function () {
  // Create SVG placeholder for failed images
  const createPlaceholderSVG = (
    width = 400,
    height = 300,
    text = "No Image"
  ) => {
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'%3E%3Crect width='${width}' height='${height}' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui, -apple-system, sans-serif' font-size='18' fill='%239ca3af'%3E${text}%3C/text%3E%3C/svg%3E`;
  };

  // Handle all images with data-fallback attribute
  const images = document.querySelectorAll("img[data-fallback]");

  images.forEach((img) => {
    // Only add error handler if not already added (avoid duplicates)
    if (!img.hasAttribute("data-error-handled")) {
      img.setAttribute("data-error-handled", "true");

      img.addEventListener(
        "error",
        function (e) {
          // Prevent infinite loop
          if (this.hasAttribute("data-error-occurred")) return;

          this.setAttribute("data-error-occurred", "true");

          // Get custom placeholder or use default
          const fallbackText = this.getAttribute("data-fallback") || "No Image";
          const width = this.naturalWidth || 400;
          const height = this.naturalHeight || 300;

          // Replace with SVG placeholder
          this.src = createPlaceholderSVG(width, height, fallbackText);

          // Add a class for styling
          this.classList.add("image-placeholder");

          // Remove srcset to prevent additional requests
          this.removeAttribute("srcset");

          console.log(`Image failed to load: ${this.alt || "Unknown"}`);
        },
        { once: true }
      ); // Use once to ensure handler only fires once
    }
  });
});

// For dynamic content loaded after page load (e.g., via AJAX or view transitions)
if (typeof window !== "undefined") {
  window.handleImageError = function (img, fallbackText = "No Image") {
    if (img.hasAttribute("data-error-occurred")) return;

    img.setAttribute("data-error-occurred", "true");

    const createPlaceholderSVG = (
      width = 400,
      height = 300,
      text = "No Image"
    ) => {
      return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'%3E%3Crect width='${width}' height='${height}' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui, -apple-system, sans-serif' font-size='18' fill='%239ca3af'%3E${text}%3C/text%3E%3C/svg%3E`;
    };

    const width = img.naturalWidth || 400;
    const height = img.naturalHeight || 300;

    img.src = createPlaceholderSVG(width, height, fallbackText);
    img.classList.add("image-placeholder");
    img.removeAttribute("srcset");
  };
}

// Support for Astro view transitions
document.addEventListener("astro:page-load", function () {
  const images = document.querySelectorAll(
    "img[data-fallback]:not([data-error-handled])"
  );

  images.forEach((img) => {
    img.setAttribute("data-error-handled", "true");

    img.addEventListener(
      "error",
      function (e) {
        if (this.hasAttribute("data-error-occurred")) return;

        const fallbackText = this.getAttribute("data-fallback") || "No Image";
        window.handleImageError(this, fallbackText);
      },
      { once: true }
    );
  });
});
