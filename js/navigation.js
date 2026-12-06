const buttons = document.querySelectorAll(".category-button");
const workArea = document.querySelector("#work-area");
const page = document.querySelector(".page");
const heroCopy = document.querySelector(".hero-copy");
const titleWord = document.querySelector(".title-word");
const legalDialog = document.querySelector("#legal-dialog");
const categoryOrder = ["", "sites", "apps", "contact"];
const categoryDirections = {
  sites: "left",
  apps: "bottom",
  contact: "right"
};
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const transitionDuration = prefersReducedMotion ? 0 : 850;
let activeCategory = "";
let isAnimating = false;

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

if (!prefersReducedMotion) {
  const words = ["image.", "rythme.", "idées."];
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
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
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
    workArea.append(slide);
    workArea.classList.add("is-open");
    slide.getBoundingClientRect();
    slide.classList.add("active");
  }

  activeCategory = category;
  page.classList.toggle("has-active-slide", Boolean(category));
  heroCopy.setAttribute("aria-hidden", String(Boolean(category)));
  window.dispatchEvent(new CustomEvent("portfolio:sectionchange", {
    detail: { category }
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

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;
    setCategory(category === activeCategory ? "" : category);
  });
});

window.addEventListener("wheel", (event) => {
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
  if (Math.abs(difference) < 50) return;
  event.preventDefault();
  navigateByStep(difference > 0 ? 1 : -1);
}, { passive: false });
