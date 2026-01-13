export class CanvasManager {
  tools = {
    PENCIL: 1,
    EYEDROP: 2,
    ERASER: 3,
  };

  #currentTool = 0;

  #canvas = {
    dimensions: {
      width: 0,
      height: 0,
    },
  };

  #brush = {
    brushColor: "black",
    brushSize: 2,
  };

  #lastPosition = null;

  constructor(canvas) {
    this.#canvas.canvas = canvas;
    this.#canvas.ctx = canvas.getContext("2d");
    this.setCanvaSize(0, 0);
  }

  setCanvaSize(x, y) {
    this.#canvas.dimensions.width = x;
    this.#canvas.dimensions.height = y;
    this.#canvas.canvas.setAttribute("width", `${x}px`);
    this.#canvas.canvas.setAttribute("height", `${y}px`);
  }

  setTool(tool) {
    this.#currentTool = tool;
  }

  setBrushSize(value) {
    this.#brush.brushSize = value;
  }

  addPoint(x, y) {
    const rect = this.#canvas.canvas.getBoundingClientRect();
    switch (this.#currentTool) {
      case this.tools.PENCIL:
        if (this.#lastPosition == null) {
          this.#lastPosition = {
            x: x - rect.x,
            y: y - rect.y,
          };
        } else {
          this.#draw(x - rect.x, y - rect.y);
          this.#lastPosition.x = x - rect.x;
          this.#lastPosition.y = y - rect.y;
        }
        break;
      case this.tools.ERASER:
        this.eraseCanvas();
        break;
    }
  }

  setBurshColor(color) {
    this.#brush.brushColor = color;
    console.log(this.#brush.brushColor);
  }

  
  eraseCanvas() {
    this.#canvas.ctx.clearRect(
      0,
      0,
      this.#canvas.canvas.width,
      this.#canvas.canvas.height
    );
  }

  stopDraw() {
    this.#lastPosition = null;
  }

  #draw(x, y) {
    const ctx = this.#canvas.ctx;
    ctx.strokeStyle = this.#brush.brushColor;
    ctx.lineWidth = this.#brush.brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(this.#lastPosition.x, this.#lastPosition.y);
    ctx.lineTo(x, y);

    ctx.stroke();
  }
}
