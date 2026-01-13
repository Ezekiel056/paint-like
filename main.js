import { CanvasManager } from "./canevas.js";

const canvas = document.getElementById("canvas");
const pencilBtn = document.getElementById("pencil-toolbar-btn");
const eraserBtn = document.getElementById("eraser-toolbar-btn");
const eyedropBtn = document.getElementById("eyedrop-toolbar-btn");
const canvasContainer = document.getElementById("canvas-container");
const inputBrushSize = document.getElementById("input-brush-size");
const colorPicker = document.getElementById("color-picker");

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
  for (const el of elements) {
    el.classList.remove("active");
  }

  // Effectue l'action nécéssaire en fonction de l'outil choisi
  switch (tool) {
    case canvasManager.tools.PENCIL:
      pencilBtn.classList.toggle("active");
      break;
    case canvasManager.tools.ERASER:
      eraserBtn.classList.toggle("active");
      break;
    case canvasManager.tools.EYEDROP:
      eyedropBtn.classList.toggle("active");
      colorPicker.classList.remove("hidden");
      break;
  }

  canvasManager.setTool(tool);
}


/*
  Liste des events ---
*/

canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mousedown", draw);
canvas.addEventListener("mouseup", StopDraw);
canvas.addEventListener("mouseleave", StopDraw);

pencilBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.PENCIL);
});

eraserBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.ERASER);
});

eyedropBtn.addEventListener("click", () => {
  setTool(canvasManager.tools.EYEDROP);
});

colorPicker.querySelector("#colorPicker").addEventListener("input", (e) => {
  canvasManager.setBurshColor(e.target.value);
});

inputBrushSize.addEventListener("input", (event) => {
  canvasManager.setBrushSize(event.target.value);
});

for (const button of colorPresetButtons) {
  button.addEventListener("click", () => {
    resetColorSelection();
    let color = getComputedStyle(button).backgroundColor;
    button.classList.toggle("active");
    canvasManager.setBurshColor(color);
  });
}

window.addEventListener("resize", () => {
  setCanvaSize();
});
