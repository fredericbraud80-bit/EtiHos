const workArea = document.querySelector("#work-area");
const page = document.querySelector(".page");
const heroCopy = document.querySelector(".hero-copy");
const titleWord = document.querySelector(".title-word");
const brand = document.querySelector(".brand");
const legalDialog = document.querySelector("#legal-dialog");
const paintingLightbox = document.querySelector("#painting-lightbox");
const paintingLightboxImage = paintingLightbox.querySelector(".painting-lightbox-image");
const artworks = [
  { number: "01", title: "Peinture 01", type: "Peinture", dimensions: "121 × 121 cm", year: "2004", file: "01 121x121 2004.jpg", orbColor: 0xb9a878 },
  { number: "02", title: "Peinture 02", type: "Peinture", dimensions: "160 × 80 cm", year: "2009", file: "02    160x80    2009.jpg", orbColor: 0x969b81 },
  { number: "03", title: "Peinture 03", type: "Peinture", dimensions: "82 × 42 cm", year: "2009", file: "03 82x42 2009.jpg", orbColor: 0xe5bd22 },
  { number: "04", title: "Peinture 04", type: "Peinture", dimensions: "71 × 71 cm", year: "2023", file: "04    71x71    2023.jpg", orbColor: 0x3479db },
  { number: "05", title: "Peinture 05", type: "Peinture", dimensions: "63 × 126 cm", year: "2023", file: "05    63x126    2023.jpg", orbColor: 0x245fc6 },
  { number: "06", title: "Peinture 06", type: "Peinture", dimensions: "160 × 80 cm", year: "2023", file: "06    160x80    2023.jpg", orbColor: 0xe23836 },
  { number: "07", title: "Peinture 07", type: "Peinture", dimensions: "103 × 103 cm", year: "2024", file: "07    103x103    2024.jpg", orbColor: 0x5ca36d },
  { number: "08", title: "Peinture 08", type: "Peinture", dimensions: "108 × 54 cm", year: "2024", file: "08    108x54    2024.jpg", orbColor: 0xcc3f83 },
  { number: "09", title: "Peinture 09", type: "Peinture", dimensions: "104 × 104 cm", year: "2024", file: "09    104x104    2024.jpg", orbColor: 0xd94a3f },
  { number: "10", title: "Peinture 10", type: "Peinture", dimensions: "100 × 50 cm", year: "2024", file: "10 100x50 2024.jpg", orbColor: 0xc0c1c3 },
  { number: "11", title: "Peinture 11", type: "Peinture", dimensions: "126 × 63 cm", year: "2024", file: "11    126x63    2024.jpg", orbColor: 0x2363e7 }
];
const collections = {
  cubes: { label: "Cubes", artworks },
  cranes: {
    label: "Crânes",
    artworks: [
      { number: "01", title: "Crâne 01", type: "Crâne", dimensions: "162 × 100 cm", year: "2024", file: "crane 01 162x100 2024.jpg", orbColor: 0xd8d8d8 }
    ]
  },
  plus: {
    label: "Plus",
    artworks: [
      { number: "01", title: "Sous le mercure, la forêt 01", type: "Peinture", dimensions: "77 × 127 cm", year: "2004", file: "Sous le mercure la foret 01 77x127 2004.jpg", orbColor: 0x79a853 },
      { number: "02", title: "Sans titre", type: "Peinture", dimensions: "120 × 120 cm", year: "2009", file: "Sans titre    120x120    2009.jpg", orbColor: 0xcbd1b8 },
      { number: "03", title: "Alebrije d'inspiration mexicaine", type: "Sculpture", dimensions: "65 × 45 cm", year: "2018", file: "Alebrije (d'inspiration mexicaine)  papier-mâché acrylique    65x45    2018.jpg", orbColor: 0xdcae32 },
      { number: "04", title: "Sous le mercure, la forêt 02", type: "Peinture", dimensions: "95 × 149 cm", year: "2024", file: "Sous le mercure la forêt    02    95x149    2024.jpg", orbColor: 0xdda545 },
      { number: "05", title: "Marionnette de mante religieuse", type: "Sculpture", dimensions: "", year: "", file: "Marionette  de Mante religieuse..jpg", orbColor: 0x27a9d8 }
    ]
  }
};
const artworkCategory = (collection, artwork) => `painting-${collection}-${artwork.number}`;
let activeCollection = "cubes";
let categoryOrder = ["", ...artworks.map((artwork) => artworkCategory("cubes", artwork))];
const categoryDirections = { "collection-empty": "bottom" };
let artworkIndex = 0;
Object.entries(collections).forEach(([collectionKey, collection]) => {
  collection.artworks.forEach((artwork) => {
    categoryDirections[artworkCategory(collectionKey, artwork)] = ["left", "bottom", "right"][artworkIndex % 3];
    artworkIndex += 1;
  });
});
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const transitionDuration = prefersReducedMotion ? 0 : 850;
let activeCategory = "";
let isAnimating = false;

const switcher = document.querySelector(".category-switcher");
const collectionSwitcher = document.querySelector(".collection-switcher");

function setBrandExpanded(expanded) {
  brand.setAttribute("aria-expanded", String(expanded));
  brand.setAttribute("aria-label", `Fabien Colonges, ${expanded ? "masquer" : "afficher"} sa photo`);
}

brand.addEventListener("click", (event) => {
  event.preventDefault();
  setBrandExpanded(brand.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("pointerdown", (event) => {
  if (!brand.contains(event.target)) setBrandExpanded(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setBrandExpanded(false);
});

Object.entries(collections).forEach(([collectionKey, collection]) => {
  collection.artworks.forEach((artwork) => {
    const category = artworkCategory(collectionKey, artwork);
    const template = document.createElement("template");
    template.id = `${category}-template`;
    template.innerHTML = `
      <div class="slide-content">
        <header class="slide-heading">
          <h2>${artwork.number} - ${artwork.dimensions ? artwork.dimensions.replace(/\s*×\s*/g, "x") : artwork.title}</h2>
        </header>
        <div class="cards painting-cards">
          <article class="project-card painting-card">
            <div class="preview painting-preview">
              <button class="painting-zoom" type="button" aria-label="Agrandir ${artwork.title}">
                <img class="painting-image" src="assets/${encodeURIComponent(artwork.file)}" alt="${artwork.title}, ${artwork.type.toLowerCase()} de Fabien Colonges" loading="eager">
              </button>
            </div>
          </article>
        </div>
      </div>`;
    document.body.append(template);
  });
});
const artworkByCategory = new Map();
Object.entries(collections).forEach(([collectionKey, collection]) => {
  collection.artworks.forEach((artwork) => {
    artworkByCategory.set(artworkCategory(collectionKey, artwork), artwork);
  });
});

const emptyCollectionTemplate = document.createElement("template");
emptyCollectionTemplate.id = "collection-empty-template";
emptyCollectionTemplate.innerHTML = `
  <div class="slide-content">
    <header class="slide-heading">
      <p class="eyebrow">Collection</p>
      <h2 id="empty-collection-title"></h2>
      <p>Les œuvres de cette collection seront bientôt disponibles.</p>
    </header>
  </div>`;
document.body.append(emptyCollectionTemplate);

function renderCollectionNavigation() {
  switcher.replaceChildren();
  const collectionArtworks = collections[activeCollection].artworks;
  categoryOrder = collectionArtworks.length
    ? ["", ...collectionArtworks.map((artwork) => artworkCategory(activeCollection, artwork))]
    : ["", "collection-empty"];

  collectionArtworks.forEach((artwork) => {
    const button = document.createElement("button");
    button.className = "category-button";
    button.type = "button";
    button.dataset.category = artworkCategory(activeCollection, artwork);
    button.setAttribute("aria-label", `${artwork.title}, ${artwork.year || "année non renseignée"}${artwork.dimensions ? `, ${artwork.dimensions}` : ""}`);
    button.setAttribute("aria-pressed", "false");
    button.textContent = artwork.year || "—";
    switcher.append(button);
  });
  switcher.scrollLeft = 0;
}

renderCollectionNavigation();
collectionSwitcher.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || isAnimating) return;
  const button = event.target.closest(".collection-button");
  if (!button || button.dataset.collection === activeCollection) return;

  activeCollection = button.dataset.collection;
  collectionSwitcher.querySelectorAll(".collection-button").forEach((collectionButton) => {
    collectionButton.setAttribute("aria-pressed", String(collectionButton === button));
  });
  renderCollectionNavigation();
  const nextCategory = collections[activeCollection].artworks.length ? "" : "collection-empty";
  if (nextCategory === activeCategory && nextCategory === "collection-empty") {
    workArea.querySelector("#empty-collection-title").textContent = collections[activeCollection].label;
    return;
  }
  setCategory(nextCategory);
});

document.querySelector(".legal-trigger").addEventListener("click", () => legalDialog.showModal());
document.querySelectorAll(".legal-close, .legal-close-button").forEach((button) => {
  button.addEventListener("click", () => legalDialog.close());
});
legalDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") legalDialog.close();
});
legalDialog.addEventListener("click", (event) => {
  const bounds = legalDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    legalDialog.close();
  }
});

paintingLightbox.querySelector(".painting-lightbox-close").addEventListener("click", () => paintingLightbox.close());
paintingLightbox.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    paintingLightbox.close();
  }
});
paintingLightbox.addEventListener("click", (event) => {
  const bounds = paintingLightbox.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    paintingLightbox.close();
  }
});
workArea.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const trigger = event.target.closest(".painting-zoom");
  if (!trigger) return;
  const image = trigger.querySelector(".painting-image");
  paintingLightboxImage.src = image.currentSrc || image.src;
  paintingLightboxImage.alt = image.alt;
  paintingLightbox.showModal();
});

if (!prefersReducedMotion) {
  const words = ["Cubes", "Crânes", "Géométrie", "Sculptures"];
  let wordIndex = 0;

  window.setInterval(() => {
    titleWord.classList.add("is-changing");
    window.setTimeout(() => {
      wordIndex = (wordIndex + 1) % words.length;
      titleWord.textContent = words[wordIndex];
      titleWord.classList.remove("is-changing");
    }, 220);
  }, 2800);
}

if (window.matchMedia("(pointer: fine)").matches) {
  workArea.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const cards = workArea.querySelector(".category-slide.active .cards");
    if (!cards) return;

    const bounds = workArea.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    const y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    cards.style.setProperty("--tilt-x", `${x * 2.8}deg`);
    cards.style.setProperty("--tilt-y", `${y * -2}deg`);
  });

  workArea.addEventListener("pointerleave", () => {
    const cards = workArea.querySelector(".category-slide.active .cards");
    if (!cards) return;
    cards.style.setProperty("--tilt-x", "0deg");
    cards.style.setProperty("--tilt-y", "0deg");
  });
}

function updatePressedButtons() {
  document.querySelectorAll(".category-button").forEach((button) => {
    const isActive = button.dataset.category === activeCategory;
    button.setAttribute("aria-pressed", String(isActive));
    if (isActive) {
      const switcher = button.closest(".category-switcher");
      const left = button.offsetLeft - switcher.offsetWidth / 2 + button.offsetWidth / 2;
      switcher.scrollTo({
        left,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    }
  });
}

function setCategory(category) {
  if (isAnimating || category === activeCategory) return;

  const currentSlide = workArea.querySelector(".category-slide.active");
  if (currentSlide && !category) {
    currentSlide.classList.add(`exit-${categoryDirections[activeCategory]}`);
    page.classList.add("is-returning-home");
  }
  currentSlide?.classList.remove("active");

  if (category) {
    const template = document.querySelector(`#${category}-template`);
    const slide = document.createElement("div");
    slide.classList.add("category-slide", `from-${categoryDirections[category]}`);
    slide.append(template.content.cloneNode(true));
    if (category === "collection-empty") {
      slide.querySelector("#empty-collection-title").textContent = collections[activeCollection].label;
    }
    workArea.append(slide);
    workArea.classList.add("is-open");
    slide.getBoundingClientRect();
    slide.classList.add("active");
  }

  activeCategory = category;
  page.classList.toggle("has-active-slide", Boolean(category));
  heroCopy.setAttribute("aria-hidden", String(Boolean(category)));
  const activeArtwork = artworkByCategory.get(category);
  window.dispatchEvent(new CustomEvent("portfolio:sectionchange", {
    detail: { category, orbColor: activeArtwork?.orbColor }
  }));
  updatePressedButtons();
  isAnimating = true;

  const finishTransition = () => {
    currentSlide?.remove();
    if (!activeCategory) workArea.classList.remove("is-open");
    page.classList.remove("is-returning-home");
    isAnimating = false;
  };

  if (transitionDuration === 0) {
    page.dataset.section = category || "hero";
    finishTransition();
  } else {
    window.setTimeout(() => {
      page.dataset.section = category || "hero";
    }, transitionDuration / 2);
    window.setTimeout(finishTransition, transitionDuration);
  }
}

function navigateByStep(step) {
  const currentIndex = categoryOrder.indexOf(activeCategory);
  const nextIndex = (currentIndex + step + categoryOrder.length) % categoryOrder.length;
  setCategory(categoryOrder[nextIndex]);
}

switcher.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest(".category-button");
  if (!button) return;
  setCategory(button.dataset.category === activeCategory ? "" : button.dataset.category);
});

window.addEventListener("wheel", (event) => {
  if (event.target instanceof Element && event.target.closest(".category-switcher")) {
    event.preventDefault();
    switcher.scrollLeft += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    return;
  }
  if (Math.abs(event.deltaY) < 30 || isAnimating) return;
  event.preventDefault();
  navigateByStep(event.deltaY > 0 ? 1 : -1);
}, { passive: false });

let touchStartY = 0;
window.addEventListener("touchstart", (event) => {
  touchStartY = event.touches[0].clientY;
}, { passive: true });

window.addEventListener("touchend", (event) => {
  if (window.orbTouchGesture) {
    window.orbTouchGesture = false;
    touchStartY = 0;
    return;
  }
  if (isAnimating) return;
  const difference = touchStartY - event.changedTouches[0].clientY;
  if (difference < -50 && window.scrollY <= 0 && touchStartY <= 100) {
    touchStartY = 0;
    return;
  }
  if (Math.abs(difference) < 50) return;
  event.preventDefault();
  navigateByStep(difference > 0 ? 1 : -1);
}, { passive: false });
