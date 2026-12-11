
// Theme toggle
const themeButton = document.querySelector(".theme-toggle");
const themeLabel = document.querySelector(".theme-label");
const themeIcon = document.querySelector(".theme-icon");

let savedTheme;
try {
  savedTheme = localStorage.getItem("byui-theme");
} catch {
  // The toggle still works when the browser blocks storage.
}
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const isDark = theme === "dark";
  themeLabel.textContent = isDark ? "Light" : "Dark";
  themeIcon.textContent = isDark ? "☀" : "☾";

  themeButton.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

if (savedTheme !== "light" && savedTheme !== "dark") {
  savedTheme = null;
}

setTheme(savedTheme ?? (systemDark.matches ? "dark" : "light"));

systemDark.addEventListener("change", (event) => {
  if (!savedTheme) {
    setTheme(event.matches ? "dark" : "light");
  }
});

themeButton.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "light" : "dark";

  savedTheme = next;
  setTheme(next);
  try {
    localStorage.setItem("byui-theme", next);
  } catch {
    // Keep the current page's selection even if it cannot be saved.
  }
});

// Mobile menu
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

// Close mobile menu after clicking a link
navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// Search button
const searchButton = document.querySelector(".search-toggle");
const searchForm = document.querySelector("#header-search");

searchButton.addEventListener("click", () => {
  const isOpen = !searchForm.hidden;

  searchForm.hidden = isOpen;
  searchButton.setAttribute("aria-expanded", String(!isOpen));
  searchButton.setAttribute(
    "aria-label",
    isOpen ? "Open search" : "Close search"
  );

  if (!isOpen) {
    searchForm.querySelector("input").focus();
  }
});

// Close other dropdowns when opening one
const dropdowns = document.querySelectorAll(".nav-item");

dropdowns.forEach((dropdown) => {
  dropdown.addEventListener("toggle", () => {
    if (dropdown.open) {
      dropdowns.forEach((other) => {
        if (other !== dropdown) {
          other.open = false;
        }
      });
    }
  });
});

// Close dropdowns with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    dropdowns.forEach((dropdown) => {
      if (dropdown.open) {
        dropdown.open = false;
        dropdown.querySelector("summary").focus();
      }
    });

    if (!searchForm.hidden) {
      searchForm.hidden = true;
      searchButton.setAttribute("aria-expanded", "false");
      searchButton.setAttribute("aria-label", "Open search");
      searchButton.focus();
    }
  }
});

// Open dropdowns on hover
const desktopHover = window.matchMedia(
  "(hover: hover) and (min-width: 1051px)"
);

dropdowns.forEach((dropdown) => {
  dropdown.addEventListener("mouseenter", () => {
    if (desktopHover.matches) {
      dropdown.open = true;
    }
  });

  dropdown.addEventListener("mouseleave", () => {
    if (desktopHover.matches) {
      dropdown.open = false;
    }
  });
});

// Hero slideshow. Decode photos before rotating so missing files are skipped.
async function startHeroSlideshow() {
  const hero = document.querySelector(".home-hero");
  const photos = Array.from(hero.querySelectorAll(".home-hero__slide"));
  const results = await Promise.allSettled(photos.map((photo) => photo.decode()));
  const slides = photos.filter((_, index) => results[index].status === "fulfilled");
  if (photos[0] !== slides[0]) {
    photos[0].classList.remove("is-current");
    slides[0]?.classList.add("is-current");
  }
  if (slides.length < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rotationDelay = 3500;
  let current = 0;
  let previous;
  let timer;

  function showNextPhoto() {
    previous?.classList.remove("is-previous");
    previous = slides[current];
    previous.classList.replace("is-current", "is-previous");
    current = (current + 1) % slides.length;
    slides[current].classList.add("is-current");
  }

  function updateRotation(focused = hero.contains(document.activeElement)) {
    window.clearInterval(timer);

    if (reducedMotion.matches) {
      previous?.classList.remove("is-previous");
      slides[current].classList.remove("is-current");
      current = 0;
      slides[current].classList.add("is-current");
      previous = undefined;
    } else if (!document.hidden && !focused) {
      timer = window.setInterval(showNextPhoto, rotationDelay);
    }
  }

  // Start a fresh interval when the tab is visible and the hero is unfocused.
  document.addEventListener("visibilitychange", () => updateRotation());
  reducedMotion.addEventListener("change", () => updateRotation());
  hero.addEventListener("focusin", () => updateRotation(true));
  hero.addEventListener("focusout", (event) => updateRotation(hero.contains(event.relatedTarget)));
  updateRotation();
}

startHeroSlideshow();

// Develop Discipleship has its own slideshow and never changes the hero timer.
async function startDiscipleshipSection() {
  const section = document.querySelector(".discipleship");
  if (!section) return;

  const layout = section.querySelector(".discipleship__layout");
  const photos = Array.from(section.querySelectorAll(".discipleship__photo"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rotationDelay = 3000;
  let visible = !("IntersectionObserver" in window);
  let revealed = false;
  let slides = [];
  let current = photos[0];
  let previous;
  let timer;

  function setPhoto(photo) {
    if (photo === current) return;
    previous?.classList.remove("is-previous");
    current.classList.replace("is-current", "is-previous");
    current.setAttribute("aria-hidden", "true");
    previous = current;
    current = photo;
    current.classList.add("is-current");
    current.removeAttribute("aria-hidden");
  }

  function syncRotation() {
    window.clearInterval(timer);
    const canRotate = slides.length > 1 && visible && !document.hidden && !reducedMotion.matches;
    section.classList.toggle("is-rotating", canRotate);
    if (!canRotate) return;

    timer = window.setInterval(() => {
      const nextIndex = (slides.indexOf(current) + 1) % slides.length;
      setPhoto(slides[nextIndex]);
    }, rotationDelay);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !revealed) {
        revealed = true;
        if (!reducedMotion.matches) layout.classList.add("is-revealed");
      }
      syncRotation();
    });
    observer.observe(layout);
  }

  document.addEventListener("visibilitychange", syncRotation);
  reducedMotion.addEventListener("change", syncRotation);

  // Keep the first image visible during decoding and skip any failed files.
  const results = await Promise.allSettled(photos.map((photo) => photo.decode()));
  slides = photos.filter((_, index) => results[index].status === "fulfilled");
  if (slides.length) setPhoto(slides[0]);
  syncRotation();
}

startDiscipleshipSection();

// Reveal each Find Your Fun card once as it comes into view.
function revealFindFunCards() {
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const cards = document.querySelectorAll(".find-fun__card");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("is-awaiting-reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const card of cards) {
    card.classList.add("is-awaiting-reveal");
    observer.observe(card);
  }
}

revealFindFunCards();

// Reveal the news cards once. Their content is visible by default.
function revealHomeNewsCards() {
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("is-awaiting-reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const card of document.querySelectorAll(".home-news__card")) {
    card.classList.add("is-awaiting-reveal");
    observer.observe(card);
  }
}

revealHomeNewsCards();

// Reset only after the section fully leaves the viewport so it can replay.
function revealHomeNext() {
  const section = document.querySelector(".home-next");
  if (!section || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (!entry.isIntersecting) {
      section.classList.remove("is-entering");
    } else if (entry.intersectionRatio >= 0.15) {
      section.classList.add("is-entering");
    }
  }, { threshold: [0, 0.15] });

  observer.observe(section);
}

revealHomeNext();
