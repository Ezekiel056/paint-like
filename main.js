import { CanvasManager } from "./canevas.js";

const canvas = document.getElementById("canvas");
const pencilBtn = document.getElementById("pencil-toolbar-btn");
const bucketBtn = document.getElementById("bucket-toolbar-btn");
const eraserBtn = document.getElementById("eraser-toolbar-btn");
const eyedropBtn = document.getElementById("eyedrop-toolbar-btn");
const canvasContainer = document.getElementById("canvas-container");
const inputBrushSize = document.getElementById("input-brush-size");
const inputEraserSize = document.getElementById("input-eraser-size");
const colorPicker = document.getElementById("color-picker");
const colorPickerInput = colorPicker.querySelector("#colorPicker");
const brushOptions = document.getElementById("brush-options");
const eraserOptions = document.getElementById("eraser-options");
let pickerUsed = false;
let currentTool = null;

function toHexColor(color) {
  if (!color) return "#000000";
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    return trimmed;
  }
  const rgbMatch = trimmed.match(
    /^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/
  );
  if (!rgbMatch) {
    return "#000000";
  }
  const toHex = (value) =>
    Math.max(0, Math.min(255, Number.parseInt(value, 10)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
}

const colorPresetButtons = document.getElementsByClassName(
  "color-preset-selector"
);

const canvasManager = new CanvasManager(canvas);

// INIT DU SCRIPT
setCanvaSize();

// FONCTIONS & METHODES
function setCanvaSize() {
  canvasManager.setCanvaSize(
    canvasContainer.clientWidth - 40,
    canvasContainer.clientHeight - 40
  );
}

function resetColorSelection() {
  for (const button of colorPresetButtons) {
    button.classList.remove("active");
  }
}

function draw(event) {
  if (currentTool === canvasManager.tools.FILL) {
    if (event.type === "mousedown" || event.type === "click") {
      canvasManager.addPoint(event.clientX, event.clientY);
    }
    return;
  }

  if (event.buttons & 1 || event.type === "click") {
    canvasManager.addPoint(event.clientX, event.clientY);
  }
}

function StopDraw() {
  canvasManager.stopDraw();
}

function setTool(tool) {
  // desactive la selection de tous les bouton cache le color picker
  const elements = document.getElementsByClassName("toolbar-btn");
  colorPicker.classList.add("hidden");
  brushOptions.classList.add("hidden");
  eraserOptions.classList.add("hidden");
  for (const el of elements) {
    el.classList.remove("active");
  }

  // Effectue l'action nécéssaire en fonction de l'outil choisi
  switch (tool) {
    case canvasManager.tools.PENCIL:
      pencilBtn.classList.toggle("active");
      brushOptions.classList.remove("hidden");
      break;
    case canvasManager.tools.FILL:
      bucketBtn.classList.toggle("active");
      brushOptions.classList.remove("hidden");
      break;
    case canvasManager.tools.ERASER:
      eraserBtn.classList.toggle("active");
      eraserOptions.classList.remove("hidden");
      break;
    case canvasManager.tools.EYEDROP:
      eyedropBtn.classList.toggle("active");
      colorPicker.classList.remove("hidden");
      colorPickerInput.value = toHexColor(canvasManager.getBrushColor());
      pickerUsed = false;
      break;
  }

  currentTool = tool;
  canvasManager.setTool(tool);
  canvas.classList.toggle(
    "cursor-eraser",
    tool === canvasManager.tools.ERASER
  );
}


/*
  Liste des events ---
*/

canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mousedown", draw);
canvas.addEventListener("mouseup", StopDraw);
canvas.addEventListener("mouseleave", StopDraw);
canvas.addEventListener("mousedown", (event) => {
  if (event.button !== 0) {
    return;
  }
  if (
    currentTool === canvasManager.tools.PENCIL ||
    currentTool === canvasManager.tools.ERASER ||
    currentTool === canvasManager.tools.FILL
  ) {
    canvasManager.saveState();
  }
});

pencilBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.PENCIL);
});

bucketBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.FILL);
});

eraserBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.ERASER);
});

eyedropBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.EYEDROP);
});

colorPickerInput.addEventListener("input", (e) => {
  pickerUsed = true;
  resetColorSelection();
  canvasManager.setBurshColor(e.target.value);
});

inputBrushSize.addEventListener("input", (event) => {
  canvasManager.setBrushSize(event.target.value);
});

inputEraserSize.addEventListener("input", (event) => {
  canvasManager.setEraserSize(event.target.value);
});

for (const button of colorPresetButtons) {
  button.addEventListener("click", () => {
    resetColorSelection();
    let color = getComputedStyle(button).backgroundColor;
    button.classList.toggle("active");
    canvasManager.setBurshColor(color);
  });
}

document.addEventListener("click", (event) => {
  if (colorPicker.classList.contains("hidden")) {
    return;
  }

  if (eyedropBtn.contains(event.target)) {
    return;
  }

  if (pickerUsed) {
    canvasManager.setBurshColor(colorPickerInput.value);
    resetColorSelection();
  }
  setTool(canvasManager.tools.PENCIL);
});

window.addEventListener("resize", () => {
  setCanvaSize();
});

document.addEventListener("keydown", (event) => {
  const target = event.target;
  if (target && target.closest("input, textarea")) {
    return;
  }
  const isModifier = event.ctrlKey || event.metaKey;
  if (!isModifier) {
    return;
  }
  if (event.key.toLowerCase() === "z") {
    event.preventDefault();
    if (event.shiftKey) {
      canvasManager.redo();
    } else {
      canvasManager.undo();
    }
  } else if (event.key.toLowerCase() === "y") {
    event.preventDefault();
    canvasManager.redo();
  }
});

setTool(canvasManager.tools.PENCIL);
