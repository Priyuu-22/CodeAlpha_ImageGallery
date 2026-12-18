
// ========================================
// VISUAL GALLERY PRO
// CodeAlpha Image Gallery Project
// ========================================

// 1. IMAGE COLLECTION

const defaultImages = [
  {
    id: 1,
    title: "Mountain Escape",
    category: "nature",
    date: 20260101,
    src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000",
    alt: "Beautiful mountain lake surrounded by mountains"
  },
  {
    id: 2,
    title: "Ocean Dreams",
    category: "nature",
    date: 20260102,
    src: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1000",
    alt: "Blue ocean waves"
  },
  {
    id: 3,
    title: "Green Paradise",
    category: "nature",
    date: 20260103,
    src: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000",
    alt: "Beautiful green forest"
  },
  {
    id: 4,
    title: "Beautiful Streets",
    category: "travel",
    date: 20260104,
    src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1000",
    alt: "Beautiful city streets"
  },
  {
    id: 5,
    title: "Desert Adventure",
    category: "travel",
    date: 20260105,
    src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1000",
    alt: "Golden desert landscape"
  },
  {
    id: 6,
    title: "Island Life",
    category: "travel",
    date: 20260106,
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000",
    alt: "Tropical island beach"
  },
  {
    id: 7,
    title: "Modern Design",
    category: "architecture",
    date: 20260107,
    src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1000",
    alt: "Modern architectural building"
  },
  {
    id: 8,
    title: "Urban Geometry",
    category: "architecture",
    date: 20260108,
    src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000",
    alt: "Modern city skyscrapers"
  },
  {
    id: 9,
    title: "Classic Beauty",
    category: "architecture",
    date: 20260109,
    src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1000",
    alt: "Beautiful architectural structure"
  }
];

// 2. APPLICATION STATE

const $ = (id) => document.getElementById(id);

let images = [...defaultImages];
let favorites = [];
let activeFilter = "all";
let searchTerm = "";
let sortMode = "default";
let currentView = "grid";
let visibleImages = [];
let currentIndex = 0;
let zoom = 1;
let slideTimer = null;
let toastTimer = null;

// 3. LOAD SAVED DATA

function loadSavedData() {
  try {
    favorites = JSON.parse(
      localStorage.getItem("visualGalleryFavorites") || "[]"
    );

    const savedUploads = JSON.parse(
      localStorage.getItem("visualGalleryUploads") || "[]"
    );

    if (Array.isArray(savedUploads)) {
      images = [...defaultImages, ...savedUploads];
    }

    if (!Array.isArray(favorites)) {
      favorites = [];
    }
  } catch (error) {
    favorites = [];
    images = [...defaultImages];
  }
}

function saveFavorites() {
  localStorage.setItem(
    "visualGalleryFavorites",
    JSON.stringify(favorites)
  );
}

function saveUploads() {
  try {
    const uploads = images.filter(
      (image) => image.uploaded
    );

    localStorage.setItem(
      "visualGalleryUploads",
      JSON.stringify(uploads)
    );

    return true;
  } catch (error) {
    showToast(
      "Storage limit reached. Some uploaded photos may not be saved."
    );
    return false;
  }
}

// 4. TOAST MESSAGE

function showToast(message) {
  const toast = $("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

// 5. FILTER, SEARCH AND SORT

function getVisibleImages() {
  let result = [...images];

  if (activeFilter === "favorites") {
    result = result.filter(
      (image) => favorites.includes(image.id)
    );
  } else if (activeFilter !== "all") {
    result = result.filter(
      (image) => image.category === activeFilter
    );
  }

  if (searchTerm) {
    result = result.filter((image) => {
      const text = (
        image.title + " " + image.category
      ).toLowerCase();

      return text.includes(searchTerm);
    });
  }

  if (sortMode === "newest") {
    result.sort((a, b) => b.date - a.date);
  }

  if (sortMode === "oldest") {
    result.sort((a, b) => a.date - b.date);
  }

  if (sortMode === "az") {
    result.sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }

  if (sortMode === "za") {
    result.sort((a, b) =>
      b.title.localeCompare(a.title)
    );
  }

  return result;
}

// 6. RENDER GALLERY

function renderGallery() {
  const grid = $("galleryGrid");

  visibleImages = getVisibleImages();

  grid.innerHTML = "";

  grid.classList.toggle(
    "masonry",
    currentView === "masonry"
  );

  $("imageCount").textContent = visibleImages.length;

  $("emptyState").classList.toggle(
    "hidden",
    visibleImages.length !== 0
  );

  visibleImages.forEach((image, index) => {
    const isFavorite = favorites.includes(image.id);

    const card = document.createElement("article");
    card.className = "gallery-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "image-wrap";

    const img = document.createElement("img");
    img.src = image.src;
    img.alt = image.alt || image.title;
    img.loading = "lazy";

    img.addEventListener("error", () => {
      img.alt = "Image could not be loaded";
      card.classList.add("image-error");
    });

    const overlay = document.createElement("div");
    overlay.className = "card-overlay";

    const details = document.createElement("div");

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = image.title;

    const category = document.createElement("span");
    category.className = "card-category";
    category.textContent = image.category;

    details.append(title, category);

    const favoriteBtn = document.createElement("button");
    favoriteBtn.className = "favorite-button";
    favoriteBtn.textContent = isFavorite ? "♥" : "♡";
    favoriteBtn.classList.toggle("active", isFavorite);
    favoriteBtn.setAttribute(
      "aria-label",
      isFavorite ? "Remove favorite" : "Add favorite"
    );

    favoriteBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFavorite(image.id);
    });

    overlay.append(details, favoriteBtn);
    imageWrap.append(img, overlay);

    card.append(imageWrap);

    card.addEventListener("click", () => {
      openLightbox(index);
    });

    grid.append(card);
  });
}

// 7. CATEGORY FILTERS

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn === button);
    });

    renderGallery();
  });
});

// 8. SEARCH

$("searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();

  $("clearSearch").style.visibility =
    searchTerm ? "visible" : "hidden";

  renderGallery();
});

$("clearSearch").addEventListener("click", () => {
  $("searchInput").value = "";
  searchTerm = "";

  $("clearSearch").style.visibility = "hidden";

  renderGallery();
});

// 9. SORT

$("sortSelect").addEventListener("change", (event) => {
  sortMode = event.target.value;
  renderGallery();
});

// 10. GRID AND MASONRY VIEW

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn === button);
    });

    renderGallery();
  });
});

// 11. FAVORITES

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter((item) => item !== id);
    showToast("Removed from favorites");
  } else {
    favorites.push(id);
    showToast("Added to favorites ♥");
  }

  saveFavorites();
  renderGallery();

  if (
    $("lightbox").classList.contains("hidden") === false
  ) {
    updateLightboxFavorite();
  }
}

function updateLightboxFavorite() {
  const image = visibleImages[currentIndex];

  if (!image) return;

  const button = $("lightboxFavorite");
  const active = favorites.includes(image.id);

  button.textContent = active ? "♥" : "♡";
  button.style.color = active ? "#ff7e9c" : "white";
}

$("lightboxFavorite").addEventListener("click", () => {
  const image = visibleImages[currentIndex];

  if (image) {
    toggleFavorite(image.id);
  }
});

// 12. LIGHTBOX OPEN

function openLightbox(index) {
  if (!visibleImages.length) return;

  currentIndex = index;
  zoom = 1;

  $("lightbox").classList.remove("hidden");
  document.body.style.overflow = "hidden";

  updateLightbox();
}

// 13. LIGHTBOX DISPLAY

function updateLightbox() {
  const image = visibleImages[currentIndex];

  if (!image) return;

  $("lightboxImage").src = image.src;
  $("lightboxImage").alt = image.alt || image.title;

  $("lightboxTitle").textContent = image.title;

  $("lightboxCategory").textContent =
    image.category.toUpperCase();

  $("imagePosition").textContent =
    `${currentIndex + 1} / ${visibleImages.length}`;

  $("lightboxImage").style.transform =
    `scale(${zoom})`;

  $("zoomLevel").textContent =
    Math.round(zoom * 100) + "%";

  $("slideProgress").style.width =
    `${((currentIndex + 1) / visibleImages.length) * 100}%`;

  updateLightboxFavorite();
}

// 14. NEXT AND PREVIOUS

function nextImage() {
  if (!visibleImages.length) return;

  currentIndex =
    (currentIndex + 1) % visibleImages.length;

  zoom = 1;
  updateLightbox();
}

function previousImage() {
  if (!visibleImages.length) return;

  currentIndex =
    (currentIndex - 1 + visibleImages.length) %
    visibleImages.length;

  zoom = 1;
  updateLightbox();
}

$("nextImage").addEventListener("click", nextImage);
$("previousImage").addEventListener("click", previousImage);

// 15. CLOSE LIGHTBOX

function closeLightbox() {
  stopSlideshow();

  $("lightbox").classList.add("hidden");
  $("lightboxImage").src = "";

  document.body.style.overflow = "";
}

$("closeLightbox").addEventListener(
  "click",
  closeLightbox
);

$("lightbox").addEventListener("click", (event) => {
  if (event.target === $("lightbox")) {
    closeLightbox();
  }
});

// 16. ZOOM IN AND OUT

$("zoomIn").addEventListener("click", () => {
  zoom = Math.min(zoom + .2, 3);
  updateLightbox();
});

$("zoomOut").addEventListener("click", () => {
  zoom = Math.max(zoom - .2, .5);
  updateLightbox();
});

// 17. SLIDESHOW

function startSlideshow() {
  if (visibleImages.length < 2) {
    showToast("Add more photos to start a slideshow.");
    return;
  }

  stopSlideshow();

  $("slideButton").textContent = "Ⅱ";

  slideTimer = setInterval(() => {
    nextImage();
  }, 3000);

  showToast("Slideshow started");
}

function stopSlideshow() {
  if (slideTimer) {
    clearInterval(slideTimer);
    slideTimer = null;
  }

  $("slideButton").textContent = "▶";
}

$("slideButton").addEventListener("click", () => {
  if (slideTimer) {
    stopSlideshow();
    showToast("Slideshow paused");
  } else {
    startSlideshow();
  }
});

// 18. DOWNLOAD IMAGE

$("downloadButton").addEventListener("click", async () => {
  const image = visibleImages[currentIndex];

  if (!image) return;

  try {
    const response = await fetch(image.src);

    if (!response.ok) {
      throw Error("Download failed");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download =
      image.title.replace(/[^a-z0-9]/gi, "_") + ".jpg";

    document.body.append(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("Download started");

  } catch {
    showToast(
      "Download unavailable for this image. Try opening the image in a new tab."
    );
  }
});

// 19. UPLOAD YOUR OWN PHOTOS

function openFilePicker() {
  $("fileInput").click();
}

$("uploadButton").addEventListener(
  "click",
  openFilePicker
);

$("tipUploadButton").addEventListener(
  "click",
  openFilePicker
);

$("fileInput").addEventListener("change", (event) => {
  const files = Array.from(event.target.files || []);

  const imageFiles = files.filter(
    (file) => file.type.startsWith("image/")
  );

  if (!imageFiles.length) {
    showToast("Please choose image files.");
    return;
  }

  let completed = 0;

  imageFiles.forEach((file) => {
    const reader = new FileReader();

    reader.onload = () => {
      const newImage = {
        id: Date.now() + Math.random(),
        title: file.name.replace(/\.[^/.]+$/, ""),
        category: "personal",
        date: Date.now(),
        src: reader.result,
        alt: file.name,
        uploaded: true
      };

      images.push(newImage);
      completed++;

      if (completed === imageFiles.length) {
        saveUploads();

        activeFilter = "all";

        document.querySelectorAll("[data-filter]").forEach((btn) => {
          btn.classList.toggle(
            "active",
            btn.dataset.filter === "all"
          );
        });

        renderGallery();

        showToast(
          `${completed} photo(s) added successfully`
        );
      }
    };

    reader.onerror = () => {
      showToast("Could not read " + file.name);
    };

    reader.readAsDataURL(file);
  });

  // Allow selecting the same file again later.
  event.target.value = "";
});

// 20. EMPTY STATE RESET

$("resetFilters").addEventListener("click", () => {
  activeFilter = "all";
  searchTerm = "";
  sortMode = "default";

  $("searchInput").value = "";
  $("sortSelect").value = "default";
  $("clearSearch").style.visibility = "hidden";

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle(
      "active",
      btn.dataset.filter === "all"
    );
  });

  renderGallery();
});

// 21. DARK AND LIGHT THEME

function applyTheme(theme) {
  document.body.classList.toggle(
    "dark",
    theme === "dark"
  );

  $("themeToggle").textContent =
    theme === "dark" ? "☀" : "☾";

  localStorage.setItem("visualGalleryTheme", theme);
}

function loadTheme() {
  const savedTheme =
    localStorage.getItem("visualGalleryTheme") || "light";

  applyTheme(savedTheme);
}

$("themeToggle").addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark");

  applyTheme(isDark ? "light" : "dark");
});

// 22. KEYBOARD CONTROLS

document.addEventListener("keydown", (event) => {
  const lightboxOpen =
    !$("lightbox").classList.contains("hidden");

  if (!lightboxOpen) return;

  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowRight") {
    nextImage();
  }

  if (event.key === "ArrowLeft") {
    previousImage();
  }

  if (event.key === "+") {
    zoom = Math.min(zoom + .2, 3);
    updateLightbox();
  }

  if (event.key === "-") {
    zoom = Math.max(zoom - .2, .5);
    updateLightbox();
  }

  if (event.key === " ") {
    event.preventDefault();

    if (slideTimer) {
      stopSlideshow();
    } else {
      startSlideshow();
    }
  }
});

// 23. START APPLICATION

loadSavedData();
loadTheme();
renderGallery();
