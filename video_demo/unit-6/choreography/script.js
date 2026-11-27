
// WDD 331R - Unit 6
// Animation Choreography and Custom Easing

// DEMO 1: STAGGERED CARDS

const cardGrid = document.getElementById("cardGrid");
const replayButton = document.getElementById("replayButton");
const easingSelect = document.getElementById("easingSelect");
const staggerToggle = document.getElementById("staggerToggle");
const slowToggle = document.getElementById("slowToggle");
const addCardButton = document.getElementById("addCardButton");
const resetCardsButton = document.getElementById("resetCardsButton");

function replayCards() {
  const cards = cardGrid.querySelectorAll(".demo-card");

  cards.forEach((card) => {
    card.style.animation = "none";
  });

  // Force the browser to recognize the reset.
  void cardGrid.offsetWidth;

  cards.forEach((card) => {
    card.style.animation = "";
  });
}

function updateCardSettings() {
  cardGrid.classList.toggle(
    "no-stagger",
    !staggerToggle.checked
  );

  cardGrid.classList.toggle(
    "slow-motion",
    slowToggle.checked
  );

  cardGrid.classList.remove(
    "easing-enter",
    "easing-spring",
    "easing-exit",
    "easing-ease"
  );

  cardGrid.classList.add(`easing-${easingSelect.value}`);

  replayCards();
}

replayButton.addEventListener("click", replayCards);

easingSelect.addEventListener("change", updateCardSettings);
staggerToggle.addEventListener("change", updateCardSettings);
slowToggle.addEventListener("change", updateCardSettings);

// Add a seventh card without writing another CSS rule.
addCardButton.addEventListener("click", () => {
  if (cardGrid.children.length >= 7) {
    return;
  }

  const index = cardGrid.children.length;
  const card = document.createElement("article");

  card.className = "demo-card";
  card.style.setProperty("--index", index);

  card.innerHTML = `
    <span class="card-number">07</span>
    <h3>Celebrate</h3>
    <p>Enjoy what you created!</p>
  `;

  cardGrid.appendChild(card);
  replayCards();
});

resetCardsButton.addEventListener("click", () => {
  const cards = cardGrid.querySelectorAll(".demo-card");

  if (cards.length > 6) {
    cards[cards.length - 1].remove();
  }

  replayCards();
});

// DEMO 2: ANIMATION FILL MODE

const fillSelect = document.getElementById("fillSelect");
const fillReplayButton = document.getElementById("fillReplayButton");
const fillCard = document.getElementById("fillCard");

function replayFillMode() {
  fillCard.style.animationFillMode = fillSelect.value;

  fillCard.style.animation = "none";
  void fillCard.offsetWidth;
  fillCard.style.animation = "";
}

fillSelect.addEventListener("change", replayFillMode);
fillReplayButton.addEventListener("click", replayFillMode);

// DEMO 3: CUSTOM EASING

const compareButton = document.getElementById("compareButton");
const easingComparison = document.getElementById("easingComparison");

function replayComparison() {
  easingComparison.classList.remove("playing");
  void easingComparison.offsetWidth;
  easingComparison.classList.add("playing");
}

compareButton.addEventListener("click", replayComparison);

// DEMO 4: SKELETON CROSSFADE

const skeletonGrid = document.getElementById("skeletonGrid");
const loadButton = document.getElementById("loadButton");
const resetLoadButton = document.getElementById("resetLoadButton");
const loadingStatus = document.getElementById("loadingStatus");

loadButton.addEventListener("click", () => {
  skeletonGrid.classList.add("is-loaded");

  loadingStatus.textContent =
    "Content loaded. The skeletons faded out one by one.";
});

resetLoadButton.addEventListener("click", () => {
  skeletonGrid.classList.remove("is-loaded");
  void skeletonGrid.offsetWidth;

  loadingStatus.textContent =
    "Showing loading placeholders.";
});

// Start the first animation.
updateCardSettings();
