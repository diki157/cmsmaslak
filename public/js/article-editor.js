// QuillJS Editor Initialization and Handlers
// This file handles all QuillJS editor functionality including:
// - Toolbar configuration
// - Image upload with alt text
// - Image resize
// - AI Suggestions
// - Tags management
// - Form submission

window.initArticleEditor = function (isEdit, article, initialTags = []) {
  // Check if this specific DOM element is already initialized
  const editorElem = document.getElementById("editor");
  if (!editorElem) return;
  if (editorElem.classList.contains("ql-container")) {
    console.log("[Editor] This DOM editor is already initialized, skipping.");
    return;
  }

  console.log("[Editor] Initializing article editor...", {
    isEdit,
    hasArticle: !!article,
  });

  // 1. Elements check
  const elements = {
    hiddenTagsInput: document.getElementById("tags"),
    selectedTagsContainer: document.getElementById("selected-tags"),
    tagSearch: document.getElementById("tag-search"),
    tagsDropdown: document.getElementById("tags-dropdown"),
    contentInput: document.getElementById("content"),
    titleInput: document.getElementById("title"),
    slugInput: document.getElementById("slug"),
    statusToggle: document.getElementById("status-toggle"),
    statusInput: document.getElementById("status"),
    statusLabel: document.getElementById("status-label"),
    scheduleInput: document.getElementById("scheduled_publish"),
    editorForm: document.getElementById("article-form"),
    toggleSidebarBtn: document.getElementById("toggle-sidebar"),
    previewContainer: document.getElementById("preview-container"),
    previewImage: document.getElementById("preview-image"),
    featuredUrlInput: document.getElementById("featured_image_url"),
    featuredInput: document.getElementById("featured_image"),
    dropZone: document.getElementById("featured-image-drop"),
    removeImg: document.getElementById("remove-image"),
  };

  // --- NON-QUILL LOGIC FIRST (To ensure toggle works even if editor fails) ---

  // Sidebar Collapse Logic
  if (elements.toggleSidebarBtn && elements.editorForm) {
    elements.toggleSidebarBtn.addEventListener("click", () => {
      const isCollapsed =
        elements.editorForm.classList.toggle("sidebar-collapsed");
      elements.toggleSidebarBtn.title = isCollapsed
        ? "Show sidebar"
        : "Hide sidebar";
    });
  }

  // Status Toggle Logic
  const updateStatusUI = () => {
    const { statusToggle, statusInput, statusLabel, scheduleInput } = elements;
    if (!statusToggle || !statusInput) return;

    const isPublished = statusInput.value === "published";
    const scheduleValue = scheduleInput ? scheduleInput.value : null;
    const thumb = statusToggle.querySelector("span");

    let isScheduledFuture = false;
    if (scheduleValue) {
      isScheduledFuture = new Date(scheduleValue) > new Date();
    }

    statusToggle.setAttribute("aria-checked", isPublished);
    if (isPublished) {
      statusToggle.classList.add("bg-green-600");
      statusToggle.classList.remove("bg-gray-200");
      if (thumb) {
        thumb.classList.add("translate-x-5");
        thumb.classList.remove("translate-x-0");
      }

      if (statusLabel) {
        statusLabel.classList.remove("text-muted-foreground");
        if (isScheduledFuture) {
          statusLabel.textContent = "Scheduled";
          statusLabel.classList.remove("text-green-600");
          statusLabel.classList.add("text-blue-600");
        } else {
          statusLabel.textContent = "Published";
          statusLabel.classList.remove("text-blue-600");
          statusLabel.classList.add("text-green-600");
        }
      }
    } else {
      statusToggle.classList.add("bg-gray-200");
      statusToggle.classList.remove("bg-green-600");
      if (thumb) {
        thumb.classList.add("translate-x-0");
        thumb.classList.remove("translate-x-5");
      }

      if (statusLabel) {
        statusLabel.textContent = "Draft";
        statusLabel.classList.remove("text-green-600", "text-blue-600");
        statusLabel.classList.add("text-muted-foreground");
      }
    }
  };

  if (elements.statusToggle && elements.statusInput) {
    elements.statusToggle.addEventListener("click", (e) => {
      e.preventDefault();
      elements.statusInput.value =
        elements.statusInput.value === "published" ? "draft" : "published";
      updateStatusUI();
    });
  }

  if (elements.scheduleInput) {
    elements.scheduleInput.addEventListener("change", () => {
      if (
        elements.scheduleInput.value &&
        elements.statusInput.value === "draft"
      ) {
        elements.statusInput.value = "published";
      }
      updateStatusUI();
    });
  }
  updateStatusUI();

  // Auto-slug
  if (elements.titleInput && elements.slugInput) {
    elements.titleInput.addEventListener("input", (e) => {
      elements.slugInput.value = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    });
  }

  // Tags Management
  window.selectedTags = [];
  function updateHiddenInput() {
    if (elements.hiddenTagsInput) {
      elements.hiddenTagsInput.value = window.selectedTags.join(",");
      elements.hiddenTagsInput.dispatchEvent(new Event("change"));
    }
  }

  function renderSelectedTags() {
    if (!elements.selectedTagsContainer || !elements.tagSearch) return;
    elements.selectedTagsContainer
      .querySelectorAll(".tag-badge")
      .forEach((b) => b.remove());
    window.selectedTags.forEach((tag) => {
      const badge = document.createElement("span");
      badge.className =
        "tag-badge inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold transition-all hover:bg-amber-200 shadow-sm";
      badge.innerHTML = `${tag}<button type="button" class="flex items-center justify-center w-3.5 h-3.5 hover:bg-amber-300/50 rounded-full transition-colors" onclick="window.removeTag('${tag}')"><svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>`;
      elements.selectedTagsContainer.insertBefore(badge, elements.tagSearch);
    });
    filterTags(elements.tagSearch.value);
  }

  window.removeTag = function (tag) {
    window.selectedTags = window.selectedTags.filter((t) => t !== tag);
    updateHiddenInput();
    renderSelectedTags();
  };

  function filterTags(query) {
    const options = elements.tagsDropdown
      ? elements.tagsDropdown.querySelectorAll(".tag-option")
      : [];
    const q = query.toLowerCase();
    let hasResults = false;

    options.forEach((opt) => {
      const val = opt.dataset.value;
      const matches = val.toLowerCase().includes(q);
      const isSelected = window.selectedTags.some(
        (t) => t.toLowerCase() === val.toLowerCase(),
      );
      opt.style.display = matches && !isSelected ? "flex" : "none";
      const icon = opt.querySelector(".check-icon");
      if (icon) icon.classList.toggle("opacity-100", isSelected);
      if (matches && !isSelected) hasResults = true;
    });

    const noTags = document.getElementById("no-tags-found");
    if (noTags) noTags.classList.toggle("hidden", hasResults || q === "");
  }

  if (elements.hiddenTagsInput && elements.hiddenTagsInput.value) {
    window.selectedTags = elements.hiddenTagsInput.value
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t);
    renderSelectedTags();
  }

  if (elements.tagSearch) {
    elements.tagSearch.addEventListener("focus", () => {
      if (elements.tagsDropdown)
        elements.tagsDropdown.classList.remove("hidden");
      filterTags(elements.tagSearch.value);
    });
    elements.tagSearch.addEventListener("input", (e) =>
      filterTags(e.target.value),
    );
    elements.tagSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = elements.tagSearch.value.trim();
        if (
          val &&
          !window.selectedTags.some(
            (t) => t.toLowerCase() === val.toLowerCase(),
          )
        ) {
          window.selectedTags.push(val);
          updateHiddenInput();
          renderSelectedTags();
          elements.tagSearch.value = "";
        }
      }
    });
  }

  if (elements.tagsDropdown) {
    elements.tagsDropdown.addEventListener("mousedown", (e) => {
      const opt = e.target.closest(".tag-option");
      if (opt) {
        e.preventDefault();
        const val = opt.dataset.value;
        const idx = window.selectedTags.findIndex(
          (t) => t.toLowerCase() === val.toLowerCase(),
        );
        if (idx === -1) window.selectedTags.push(val);
        else window.selectedTags.splice(idx, 1);
        updateHiddenInput();
        renderSelectedTags();
      }
    });
  }

  document.addEventListener("click", (e) => {
    const tagsContainer = document.getElementById("tags-container");
    if (
      tagsContainer &&
      !tagsContainer.contains(e.target) &&
      elements.tagsDropdown
    ) {
      elements.tagsDropdown.classList.add("hidden");
    }
  });

  // Featured Image
  if (elements.featuredInput && elements.dropZone) {
    elements.dropZone.addEventListener("click", () =>
      elements.featuredInput.click(),
    );
    elements.featuredInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const d = await res.json();
        if (d.url) {
          if (elements.previewImage) elements.previewImage.src = d.url;
          if (elements.featuredUrlInput)
            elements.featuredUrlInput.value = d.url;
          if (elements.previewContainer)
            elements.previewContainer.classList.remove("hidden");
          if (elements.dropZone) elements.dropZone.classList.add("hidden");
        }
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (elements.removeImg) {
    elements.removeImg.addEventListener("click", () => {
      if (elements.featuredUrlInput) elements.featuredUrlInput.value = "";
      if (elements.previewContainer)
        elements.previewContainer.classList.add("hidden");
      if (elements.dropZone) elements.dropZone.classList.remove("hidden");
    });
  }

  // --- QUILL EDITOR LOGIC ---
  try {
    if (!window.Quill) {
      console.warn(
        "[Editor] Quill library not loaded. Editor will not be available.",
      );
      return;
    }

    // Register Modules if available
    if (window.ImageResize) {
      try {
        window.Quill.register(
          "modules/imageResize",
          window.ImageResize.default || window.ImageResize,
        );
      } catch (e) {
        console.warn("[Editor] Failed to register imageResize:", e);
      }
    }

    if (window.ImageDrop) {
      try {
        window.Quill.register("modules/imageDrop", window.ImageDrop);
      } catch (e) {
        console.warn("[Editor] Failed to register imageDrop:", e);
      }
    }

    // Add Gallery Icon to Quill
    const galleryIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;
    const icons = window.Quill.import("ui/icons");
    icons["gallery"] = galleryIcon;

    // Gallery Logic
    const galleryModal = document.getElementById("gallery-modal");
    const galleryItemsContainer = document.getElementById(
      "gallery-items-container",
    );
    const gallerySearch = document.getElementById("gallery-search");
    const insertBtn = document.getElementById("insert-selected-btn");
    const closeBtns = [
      document.getElementById("close-gallery-btn"),
      document.getElementById("close-gallery-bg"),
      document.getElementById("cancel-gallery-btn"),
    ];

    let galleryImages = [];
    let selectedImageUrl = "";
    let selectedImageAlt = "";

    function openGallery() {
      if (galleryModal) galleryModal.classList.remove("hidden");
      fetchGallery();
    }

    function closeGallery() {
      if (galleryModal) galleryModal.classList.add("hidden");
      selectedImageUrl = "";
      selectedImageAlt = "";
      if (insertBtn) insertBtn.disabled = true;
    }

    closeBtns.forEach((btn) => btn?.addEventListener("click", closeGallery));

    async function fetchGallery() {
      if (!galleryItemsContainer) return;
      try {
        const res = await fetch("/api/gallery");
        galleryImages = await res.json();
        renderGallery();
      } catch (err) {
        console.error("Failed to fetch gallery:", err);
      }
    }

    function renderGallery(filter = "") {
      if (!galleryItemsContainer) return;
      const filtered = galleryImages.filter((img) =>
        img.original_name.toLowerCase().includes(filter.toLowerCase()),
      );

      galleryItemsContainer.innerHTML = filtered
        .map(
          (img) => `
        <div class="gallery-item relative aspect-square bg-gray-100 rounded-md overflow-hidden cursor-pointer group" data-url="${img.path}" data-name="${img.original_name}">
          <img src="${img.path}" alt="${img.original_name}" class="w-full h-full object-cover transition-transform group-hover:scale-110" loading="lazy" />
          <div class="gallery-item-overlay absolute inset-0 bg-black/40 opacity-0 flex items-center justify-center transition-opacity">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <div class="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] p-1 truncate">
            ${img.original_name}
          </div>
        </div>
      `,
        )
        .join("");

      if (filtered.length === 0) {
        galleryItemsContainer.innerHTML = `<div class="col-span-full py-20 text-center text-muted-foreground">No images found.</div>`;
      }

      // Add click listeners to items
      galleryItemsContainer.querySelectorAll(".gallery-item").forEach((item) => {
        item.addEventListener("click", () => {
          galleryItemsContainer
            .querySelectorAll(".gallery-item")
            .forEach((i) => i.classList.remove("selected"));
          item.classList.add("selected");
          selectedImageUrl = item.dataset.url;
          selectedImageAlt = item.dataset.name;
          if (insertBtn) insertBtn.disabled = false;
        });
        
        // Double click to insert directly
        item.addEventListener("dblclick", () => {
          selectedImageUrl = item.dataset.url;
          selectedImageAlt = item.dataset.name;
          insertImageFromGallery();
        });
      });
    }

    if (gallerySearch) {
      gallerySearch.addEventListener("input", (e) =>
        renderGallery(e.target.value),
      );
    }

    async function insertImageFromGallery() {
      console.log("[Gallery] Inserting image:", selectedImageUrl);
      if (!selectedImageUrl || !window.quillEditor) {
        console.warn("[Gallery] No image selected or editor not ready");
        return;
      }

      const { value: altText } = await Swal.fire({
        title: "Confirm Alt Text",
        input: "text",
        inputValue: selectedImageAlt,
        inputLabel: "SEO Description",
        showCancelButton: true,
      });

      if (altText === undefined) return; // Cancelled

      // Focus the editor first
      window.quillEditor.focus();
      
      let range = window.quillEditor.getSelection(true);
      if (!range) {
        // If still no range, put it at the end
        range = { index: window.quillEditor.getLength() };
      }

      console.log("[Gallery] Inserting at index:", range.index);
      window.quillEditor.insertEmbed(range.index, "image", selectedImageUrl);
      
      setTimeout(() => {
        // Use a safer way to find the image
        const images = window.quillEditor.root.querySelectorAll('img');
        const img = Array.from(images).find(i => i.src.includes(selectedImageUrl));
        
        if (img) {
          img.alt = altText || selectedImageAlt;
          img.title = altText || selectedImageAlt;
        }
      }, 100);
      
      window.quillEditor.setSelection(range.index + 1);
      closeGallery();
    }

    insertBtn?.addEventListener("click", () => {
      console.log("[Gallery] Insert button clicked");
      insertImageFromGallery();
    });

    // Custom image handler
    async function imageHandler() {
      // Save selection before focus is lost to the file dialog or Swal modal
      let savedRange = null;
      if (window.quillEditor) {
        window.quillEditor.focus();
        savedRange = window.quillEditor.getSelection(true);
      }

      const input = document.createElement("input");
      input.setAttribute("type", "file");
      input.setAttribute("accept", "image/*");
      input.click();

      input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;

        const { value: altText } = await Swal.fire({
          title: "Image Alt Text",
          input: "text",
          inputLabel: "Enter descriptive alt text for SEO and accessibility",
          inputPlaceholder: 'e.g., "Beautiful mosque at sunset"',
          showCancelButton: true,
          inputValidator: (value) => {
            if (!value) return "Alt text is required!";
          },
        });

        if (!altText) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          const data = await response.json();

          if (data.url && window.quillEditor) {
            // Restore focus
            window.quillEditor.focus();
            
            // Try to get current selection, fallback to saved range, fallback to end of document
            let range = window.quillEditor.getSelection(true);
            if (!range) {
               range = savedRange || { index: window.quillEditor.getLength() };
            }
            
            console.log("[Editor] Inserting uploaded image at index:", range.index);
            window.quillEditor.insertEmbed(range.index, "image", data.url);
            
            setTimeout(() => {
              const img = window.quillEditor.root.querySelector(
                `img[src="${data.url}"]`,
              );
              if (img) {
                img.alt = altText;
                img.title = altText;
              }
            }, 100);
            
            window.quillEditor.setSelection(range.index + 1);
          }
        } catch (error) {
          console.error("[Editor] Upload error:", error);
        }
      };
    }

    // Initialize Editor
    if (document.getElementById("editor")) {
      const quillModules = {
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
            ["link", "image", "video", "gallery"],
            ["clean"],
          ],
          handlers: {
            image: imageHandler,
            gallery: openGallery,
          },
        },
        imageDrop: !!window.ImageDrop,
      };

      if (window.ImageResize) {
        quillModules.imageResize = { displaySize: true };
      }

      window.quillEditor = new Quill("#editor", {
        theme: "snow",
        modules: quillModules,
      });

      // --- INTERNAL DRAG & DROP LOGIC ---
      // Allow moving images within the editor by dragging
      window.quillEditor.root.addEventListener("dragstart", (e) => {
        if (e.target.tagName === "IMG") {
          const blot = window.Quill.find(e.target);
          if (blot) {
            const index = window.quillEditor.getIndex(blot);
            e.dataTransfer.setData("text/quill-image-index", index.toString());
            e.dataTransfer.setData("text/quill-image-src", e.target.src);
            e.dataTransfer.setData("text/quill-image-alt", e.target.alt || "");
            e.dataTransfer.setData(
              "text/quill-image-width",
              e.target.getAttribute("width") || "",
            );
            e.dataTransfer.setData(
              "text/quill-image-height",
              e.target.getAttribute("height") || "",
            );
            e.dataTransfer.setData(
              "text/quill-image-style",
              e.target.getAttribute("style") || "",
            );
          }
        }
      });

      window.quillEditor.root.addEventListener("dragover", (e) => {
        e.preventDefault(); // Required to allow drop
      });

      window.quillEditor.root.addEventListener("drop", (e) => {
        console.log("[DragDrop] Drop event detected");
        const oldIndexStr = e.dataTransfer.getData("text/quill-image-index");
        const src = e.dataTransfer.getData("text/quill-image-src");

        if (oldIndexStr !== "" && src) {
          e.preventDefault();
          const oldIndex = parseInt(oldIndexStr);
          const alt = e.dataTransfer.getData("text/quill-image-alt");
          const width = e.dataTransfer.getData("text/quill-image-width");
          const height = e.dataTransfer.getData("text/quill-image-height");
          const style = e.dataTransfer.getData("text/quill-image-style");

          // Prevent default to handle the insertion ourselves
          e.preventDefault();

          // Get the index where the user dropped the image using mouse coordinates
          let newIndex = -1;
          if (document.caretRangeFromPoint) {
            const caret = document.caretRangeFromPoint(e.clientX, e.clientY);
            if (caret) {
              const blot = window.Quill.find(caret.startContainer);
              if (blot) {
                newIndex = window.quillEditor.getIndex(blot) + caret.startOffset;
              }
            }
          } else if (document.caretPositionFromPoint) {
            const caret = document.caretPositionFromPoint(e.clientX, e.clientY);
            if (caret) {
              const blot = window.Quill.find(caret.offsetNode);
              if (blot) {
                newIndex = window.quillEditor.getIndex(blot) + caret.offset;
              }
            }
          }

          // Fallback to current selection if coordinates fail
          if (newIndex === -1) {
            const range = window.quillEditor.getSelection(true);
            newIndex = range ? range.index : window.quillEditor.getLength();
          }

          console.log(
            `[DragDrop] Moving from ${oldIndex} to ${newIndex} (target)`,
          );

          // Move logic: Delete old, Insert new
          setTimeout(() => {
            // Calculate actual index after deletion
            // If newIndex is AFTER oldIndex, we must subtract 1 because the deletion shifts everything
            const actualNewIndex =
              newIndex > oldIndex ? newIndex - 1 : newIndex;

            console.log(`[DragDrop] Final insertion index: ${actualNewIndex}`);

            // Perform Move
            window.quillEditor.deleteText(oldIndex, 1);
            window.quillEditor.insertEmbed(actualNewIndex, "image", src);

            // Re-apply attributes
            setTimeout(() => {
              const images = window.quillEditor.root.querySelectorAll("img");
              const img = Array.from(images).find((i) => i.src.includes(src));

              if (img) {
                img.alt = alt;
                img.title = alt;
                if (width) img.setAttribute("width", width);
                if (height) img.setAttribute("height", height);
                if (style) img.setAttribute("style", style);
                console.log("[DragDrop] Image moved and attributes restored");
              }
            }, 50);
          }, 0);
        }
      });

      if (elements.contentInput && elements.contentInput.value) {
        // Use dangerouslyPasteHTML instead of innerHTML to properly initialize Quill's internal model.
        // This ensures getText() works immediately for the SEO Analyzer.
        window.quillEditor.clipboard.dangerouslyPasteHTML(elements.contentInput.value);
      }

      window.quillEditor.on("text-change", () => {
        if (elements.contentInput)
          elements.contentInput.value = window.quillEditor.root.innerHTML;

        // Ensure new images are draggable
        window.quillEditor.root
          .querySelectorAll("img:not([draggable])")
          .forEach((img) => {
            img.setAttribute("draggable", "true");
          });
      });

      // Initial draggable set
      window.quillEditor.root.querySelectorAll("img").forEach((img) => {
        img.setAttribute("draggable", "true");
      });
    }

    // AI Suggest Logic (depends on Quill)
    document.querySelectorAll(".ai-suggest-btn").forEach((btn) => {
      btn.addEventListener("click", async function () {
        const field = this.dataset.field;
        const currentTitle = elements.titleInput
          ? elements.titleInput.value
          : "";
        const content = window.quillEditor
          ? window.quillEditor.root.innerHTML
          : "";
        const plainText = window.quillEditor
          ? window.quillEditor.getText()
          : "";

        if (!currentTitle && plainText.trim().length < 20) {
          Swal.fire({
            icon: "warning",
            title: "Konten Terlalu Singkat",
            text: "Tulis judul atau konten agar AI bisa menganalisis!",
          });
          return;
        }

        const originalBtnHtml = this.innerHTML;
        this.disabled = true;
        this.innerHTML = `<svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`;

        try {
          const response = await fetch("/api/ai-suggest", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: field,
              content: content,
              title: currentTitle,
              description:
                document.getElementById("meta_description")?.value || "",
              keywords: document.getElementById("keywords")?.value || "",
            }),
          });
          const data = await response.json();

          if (data.suggestion) {
            if (field === "tags") {
              const newTags = data.suggestion
                .split(",")
                .map((t) => t.trim())
                .filter((t) => t.length > 1);
              newTags.forEach((tag) => {
                if (
                  !window.selectedTags.some(
                    (t) => t.toLowerCase() === tag.toLowerCase(),
                  )
                ) {
                  window.selectedTags.push(tag);
                }
              });
              renderSelectedTags();
              updateHiddenInput();
            } else {
              const target = document.getElementById(field);
              if (target) {
                target.value = data.suggestion.replace(
                  /^(keywords|kata kunci)[:\s-]+/i,
                  "",
                );
                target.dispatchEvent(new Event("input", { bubbles: true }));
                if (field === "title" && elements.slugInput) {
                  elements.slugInput.value = target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "");
                }
              }
            }
          }
        } catch (err) {
          console.error("AI Error:", err);
        } finally {
          this.disabled = false;
          this.innerHTML = originalBtnHtml;
        }
      });
    });
  } catch (e) {
    console.error("[Editor] Fatal error during editor initialization:", e);
  }

  // --- FORM SUBMISSION ---
  if (elements.editorForm) {
    elements.editorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (elements.contentInput && window.quillEditor) {
        elements.contentInput.value = window.quillEditor.root.innerHTML;
      }
      const formData = new FormData(elements.editorForm);
      const data = Object.fromEntries(formData);
      if (isEdit && article?.id) data.id = article.id;
      if (data.scheduled_publish)
        data.scheduled_publish =
          data.scheduled_publish.replace("T", " ") + ":00";
      else data.scheduled_publish = null;

      try {
        const res = await fetch("/api/articles", {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        if (result.success) {
          if (window.showToast)
            window.showToast(isEdit ? "Updated!" : "Created!", "success");
          setTimeout(() => (window.location.href = "/admin/articles"), 1000);
        }
      } catch (err) {
        console.error(err);
      }
    });
  }
};
