// QuillJS Editor Initialization and Handlers
// This file handles all QuillJS editor functionality including:
// - Toolbar configuration
// - Image upload with alt text
// - Image resize
// - AI Suggestions
// - Tags management
// - Form submission

window.initArticleEditor = function (isEdit, article) {
  document.addEventListener("DOMContentLoaded", () => {
    // Register ImageResize module
    if (window.Quill && window.ImageResize) {
      window.Quill.register("modules/imageResize", window.ImageResize.default);
    }

    // Custom image handler
    function imageHandler() {
      const input = document.createElement("input");
      input.setAttribute("type", "file");
      input.setAttribute("accept", "image/*");
      input.click();

      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;

        // Ask for alt text first
        const { value: altText } = await Swal.fire({
          title: "Image Alt Text",
          input: "text",
          inputLabel: "Enter descriptive alt text for SEO and accessibility",
          inputPlaceholder: 'e.g., "Beautiful mosque at sunset"',
          showCancelButton: true,
          inputValidator: (value) => {
            if (!value) {
              return "Alt text is required for SEO and accessibility!";
            }
          },
        });

        if (!altText) return;

        // Upload image
        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = await response.json();

          if (data.url) {
            const range = window.quillEditor.getSelection(true);
            window.quillEditor.insertEmbed(range.index, "image", data.url);

            // Set alt text
            setTimeout(() => {
              const img = window.quillEditor.root.querySelector(
                `img[src="${data.url}"]`
              );
              if (img) {
                img.alt = altText;
                img.title = altText;
              }
            }, 100);

            window.quillEditor.setSelection(range.index + 1);

            if (window.showToast) {
              window.showToast("Image uploaded with alt text!", "success");
            }
          }
        } catch (error) {
          console.error("Upload error:", error);
          if (window.showToast) {
            window.showToast("Failed to upload image", "error");
          }
        }
      };
    }

    // Initialize Quill Editor with full toolbar
    const quillEditor = new Quill("#editor", {
      theme: "snow",
      modules: {
        toolbar: {
          container: [
            [{ header: [1, 2, 3, 4, 5, 6, false] }],
            [{ font: ["inter", "amiri", "scheherazade"] }],
            [{ size: ["small", false, "large", "huge"] }],
            ["bold", "italic", "underline", "strike"],
            [{ color: [] }, { background: [] }],
            [{ script: "sub" }, { script: "super" }],
            [{ list: "ordered" }, { list: "bullet" }],
            [{ indent: "-1" }, { indent: "+1" }],
            [{ direction: "rtl" }],
            [{ align: [] }],
            ["blockquote", "code-block"],
            ["link", "image", "video"],
            ["clean"],
          ],
          handlers: {
            image: imageHandler,
          },
        },
        imageResize: {
          displaySize: true,
        },
      },
    });

    // Load existing content
    const contentInput = document.getElementById("content");
    if (contentInput && contentInput.value) {
      quillEditor.root.innerHTML = contentInput.value;
    }

    // Update hidden input on change
    quillEditor.on("text-change", () => {
      if (contentInput) {
        contentInput.value = quillEditor.root.innerHTML;
      }
    });

    // Store globally
    window.quillEditor = quillEditor;

    // Double-click to edit alt text
    quillEditor.root.addEventListener("dblclick", async (e) => {
      if (e.target.tagName === "IMG") {
        const currentAlt = e.target.alt || "";

        const { value: altText } = await Swal.fire({
          title: "Edit Image Alt Text",
          input: "text",
          inputValue: currentAlt,
          inputLabel: "Update alt text for SEO and accessibility",
          showCancelButton: true,
          inputValidator: (value) => {
            if (!value) {
              return "Alt text is required!";
            }
          },
        });

        if (altText) {
          e.target.alt = altText;
          e.target.title = altText;
          if (contentInput) {
            contentInput.value = quillEditor.root.innerHTML;
          }
        }
      }
    });

    // AI Suggest buttons
    document.querySelectorAll(".ai-suggest-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const field = this.dataset.field;
        const titleInput = document.getElementById("title");

        if (!titleInput) return;

        const title = titleInput.value || "";
        const content = window.quillEditor
          ? window.quillEditor.root.innerHTML
          : "";
        const currentValue = document.getElementById(field)?.value || "";

        try {
          const response = await fetch("/api/ai-suggest", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: field,
              content: content,
              title: title,
              currentValue: currentValue,
            }),
          });

          const data = await response.json();

          if (data.suggestion) {
            const targetInput = document.getElementById(field);
            if (targetInput) {
              targetInput.value = data.suggestion;

              // Trigger input event for auto-slug generation if title
              if (field === "title") {
                targetInput.dispatchEvent(new Event("input"));
              }
            }

            if (window.showToast) {
              window.showToast("success", `AI generated ${field}!`);
            } else {
              Swal.fire({
                icon: "success",
                title: "Success!",
                text: `AI generated ${field}!`,
                timer: 2000,
                showConfirmButton: false,
              });
            }
          } else if (data.error) {
            if (window.showToast) {
              window.showToast("error", data.error);
            } else {
              Swal.fire({
                icon: "error",
                title: "Error",
                text: data.error,
              });
            }
          }
        } catch (error) {
          console.error("AI suggest error:", error);
          if (window.showToast) {
            window.showToast(
              "error",
              "Failed to get AI suggestion. Please try again."
            );
          } else {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Failed to get AI suggestion. Please try again.",
            });
          }
        }
      });
    });

    // Auto-generate slug
    const titleInput = document.getElementById("title");
    const slugInput = document.getElementById("slug");

    if (titleInput && slugInput) {
      titleInput.addEventListener("input", (e) => {
        const title = e.target.value;
        const slug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        if (slugInput) {
          slugInput.value = slug;
        }
      });
    }

    // Tags functionality
    const tagsContainer = document.getElementById("tags-container");
    const tagSearch = document.getElementById("tag-search");
    const tagsDropdown = document.getElementById("tags-dropdown");
    const selectedTagsContainer = document.getElementById("selected-tags");
    const hiddenTagsInput = document.getElementById("tags");
    const noTagsFound = document.getElementById("no-tags-found");

    let selectedTags = [];

    if (hiddenTagsInput && hiddenTagsInput.value) {
      selectedTags = hiddenTagsInput.value.split(",").filter((t) => t.trim());
      renderSelectedTags();
    }

    function updateHiddenInput() {
      if (hiddenTagsInput) {
        hiddenTagsInput.value = selectedTags.join(",");
      }
      hiddenTagsInput.dispatchEvent(new Event("change"));
    }

    function renderSelectedTags() {
      if (!selectedTagsContainer) return;

      selectedTagsContainer
        .querySelectorAll(".tag-badge")
        .forEach((badge) => badge.remove());

      selectedTags.forEach((tag) => {
        const badge = document.createElement("span");
        badge.className =
          "tag-badge inline-flex items-center gap-1 px-2 py-1 bg-primary text-primary-foreground rounded-md text-xs";
        badge.innerHTML = `
          ${tag}
          <button type="button" class="hover:bg-primary/80 rounded-full" onclick="window.removeTag('${tag}')">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        `;
        selectedTagsContainer.insertBefore(badge, tagSearch);
      });
    }

    window.removeTag = function (tag) {
      selectedTags = selectedTags.filter((t) => t !== tag);
      updateHiddenInput();
      renderSelectedTags();
    };

    function filterTags(query) {
      const options = tagsDropdown.querySelectorAll(".tag-option");
      let hasResults = false;

      options.forEach((option) => {
        const value = option.dataset.value.toLowerCase();
        const matches = value.includes(query.toLowerCase());
        option.style.display = matches ? "block" : "none";

        if (matches && !selectedTags.includes(option.dataset.value)) {
          hasResults = true;
        }
      });

      if (noTagsFound) {
        if (hasResults || query === "") {
          noTagsFound.classList.add("hidden");
        } else {
          noTagsFound.classList.remove("hidden");
        }
      }
    }

    if (tagSearch) {
      tagSearch.addEventListener("focus", () => {
        if (tagsDropdown) {
          tagsDropdown.classList.remove("hidden");
          filterTags(tagSearch.value);
        }
      });

      tagSearch.addEventListener("input", (e) => {
        filterTags(e.target.value);
      });

      tagSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const value = tagSearch.value.trim();
          if (value && !selectedTags.includes(value)) {
            selectedTags.push(value);
            updateHiddenInput();
            renderSelectedTags();
            tagSearch.value = "";
            filterTags("");
          }
        }
      });
    }

    if (tagsDropdown) {
      tagsDropdown.addEventListener("click", (e) => {
        const option = e.target.closest(".tag-option");
        if (option) {
          const value = option.dataset.value;
          if (!selectedTags.includes(value)) {
            selectedTags.push(value);
            updateHiddenInput();
            renderSelectedTags();
            if (tagSearch) {
              tagSearch.value = "";
              filterTags("");
            }
          }
          if (tagsDropdown) {
            tagsDropdown.classList.add("hidden");
          }
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (tagsContainer && !tagsContainer.contains(e.target)) {
        if (tagsDropdown) {
          tagsDropdown.classList.add("hidden");
        }
      }
    });

    // Featured image upload
    const fileInput = document.getElementById("featured_image");
    const dropZone = document.getElementById("featured-image-drop");
    const previewImage = document.getElementById("preview-image");
    const previewContainer = document.getElementById("preview-container");
    const featuredImageUrl = document.getElementById("featured_image_url");

    if (fileInput && dropZone) {
      dropZone.addEventListener("click", () => fileInput.click());

      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = await response.json();

          if (data.url) {
            if (previewImage) previewImage.src = data.url;
            if (featuredImageUrl) featuredImageUrl.value = data.url;
            if (previewContainer) previewContainer.classList.remove("hidden");
            if (dropZone) dropZone.classList.add("hidden");

            if (window.showToast) {
              window.showToast("Featured image uploaded!", "success");
            }
          }
        } catch (error) {
          console.error("Upload error:", error);
          if (window.showToast) {
            window.showToast("Failed to upload image", "error");
          }
        }
      });
    }

    const removeImageBtn = document.getElementById("remove-image");
    if (removeImageBtn) {
      removeImageBtn.addEventListener("click", () => {
        if (featuredImageUrl) featuredImageUrl.value = "";
        if (fileInput) fileInput.value = "";
        if (previewContainer) previewContainer.classList.add("hidden");
        if (dropZone) dropZone.classList.remove("hidden");
      });
    }

    // Form submission
    const form = document.getElementById("article-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (contentInput && window.quillEditor) {
          contentInput.value = window.quillEditor.root.innerHTML;
        }

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        if (isEdit && article && article.id) {
          data.id = article.id;
        }

        try {
          const url = "/api/articles";
          const method = isEdit ? "PUT" : "POST";

          const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });

          const result = await response.json();

          if (result.success) {
            if (window.showToast) {
              window.showToast(
                isEdit ? "Article updated!" : "Article created!",
                "success"
              );
            }
            setTimeout(() => {
              window.location.href = "/admin/articles";
            }, 1000);
          } else {
            if (window.showToast) {
              window.showToast(result.error || "Failed to save", "error");
            }
          }
        } catch (error) {
          console.error("Form error:", error);
          if (window.showToast) {
            window.showToast("Failed to save article", "error");
          }
        }
      });
    }

    // Sidebar toggle
    const toggleBtn = document.getElementById("toggle-sidebar");
    const sidebar = document.getElementById("sidebar");
    const toggleIcon = document.getElementById("toggle-icon");

    if (toggleBtn && sidebar && toggleIcon) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("hidden");
        if (sidebar.classList.contains("hidden")) {
          toggleIcon.style.transform = "rotate(180deg)";
        } else {
          toggleIcon.style.transform = "rotate(0deg)";
        }
      });
    }
  });
};
