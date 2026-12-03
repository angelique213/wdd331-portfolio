
const editor = document.querySelector("#svg-editor");
const preview = document.querySelector("#svg-preview");
const stepTitle = document.querySelector("#step-title");
const stepDescription = document.querySelector("#step-description");
const stepButtons = document.querySelectorAll("[data-step]");
const resetButton = document.querySelector("#reset-demo");

// Original hand-coded house shapes
const shapes = [
  '<rect x="25" y="45" width="50" height="40" rx="2" />',
  '<path d="M 20 45 L 50 15 L 80 45 Z" />',
  '<rect x="43" y="62" width="14" height="23" />',
  '<circle cx="54" cy="75" r="1.5" fill="currentColor" stroke="none" />'
];

const explanations = [
  {
    title: "Empty SVG",
    description:
      "Start with an empty SVG using viewBox 0 0 100 100."
  },
  {
    title: "Step 1: Walls",
    description:
      "The rect element creates the walls of the house."
  },
  {
    title: "Step 2: Roof",
    description:
      "The path uses M to move, L to draw lines, and Z to close the roof."
  },
  {
    title: "Step 3: Door",
    description:
      "Another rect element creates the door."
  },
  {
    title: "Step 4: Doorknob",
    description:
      "The circle element creates the doorknob."
  },
  {
    title: "All Layers",
    description:
      "All four shapes are now inside the same SVG group."
  }
];

// Create SVG code for each step
function createSVG(step) {
  const count = step === 5 ? 4 : step;
  const selectedShapes = shapes
    .slice(0, count)
    .map((shape) => `    ${shape}`)
    .join("\n");

  return `<svg
  viewBox="0 0 100 100"
  width="200"
  height="200"
  xmlns="http://www.w3.org/2000/svg"
>
  <g
    fill="none"
    stroke="currentColor"
    stroke-width="3"
    stroke-linejoin="round"
  >
${selectedShapes}
  </g>
</svg>`;
}

// Update the preview whenever the code changes
function updatePreview() {
  const svgCode = editor.value;

  // A sandboxed iframe prevents the edited SVG from
  // running scripts in the parent page.
  preview.srcdoc = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #eaf5fb;
            color: #006eb6;
          }

          svg {
            max-width: 100%;
          }
        </style>
      </head>
      <body>
        ${svgCode}
      </body>
    </html>
  `;
}

// Show the selected step
function showStep(step) {
  editor.value = createSVG(step);

  stepTitle.textContent = explanations[step].title;
  stepDescription.textContent = explanations[step].description;

  stepButtons.forEach((button) => {
    const isActive = Number(button.dataset.step) === step;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  updatePreview();
}

// Handle step buttons
stepButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showStep(Number(button.dataset.step));
  });
});

// Handle live editing
editor.addEventListener("input", () => {
  stepTitle.textContent = "Custom SVG Code";
  stepDescription.textContent =
    "You are editing the SVG yourself. The preview updates as you type.";

  stepButtons.forEach((button) => {
    button.classList.remove("active");
    button.setAttribute("aria-pressed", "false");
  });

  updatePreview();
});

// Reset to empty SVG
resetButton.addEventListener("click", () => {
  showStep(0);
});

// Start with a blank SVG
showStep(0);
