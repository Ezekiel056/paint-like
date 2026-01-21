export class CanvasManager {
  tools = {
    PENCIL: 1,
    EYEDROP: 2,
    ERASER: 3,
    FILL: 4,
  };

  #currentTool = 0;

  #canvas = {
    dimensions: {
      width: 0,
      height: 0,
    },
  };

  #history = [];
  #redo = [];
  #maxHistory = 30;

  #brush = {
    brushColor: "black",
    brushSize: 2,
  };

  #eraser = {
    size: 12,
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
    this.#history = [];
    this.#redo = [];
  }

  setTool(tool) {
    this.#currentTool = tool;
  }

  setBrushSize(value) {
    this.#brush.brushSize = value;
  }

  setEraserSize(value) {
    this.#eraser.size = value;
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
        if (this.#lastPosition == null) {
          this.#lastPosition = {
            x: x - rect.x,
            y: y - rect.y,
          };
        } else {
          this.#erase(x - rect.x, y - rect.y);
          this.#lastPosition.x = x - rect.x;
          this.#lastPosition.y = y - rect.y;
        }
        break;
      case this.tools.FILL:
        this.#fill(x - rect.x, y - rect.y);
        break;
    }
  }

  setBurshColor(color) {
    this.#brush.brushColor = color;
    console.log(this.#brush.brushColor);
  }

  getBrushColor() {
    return this.#brush.brushColor;
  }

  saveState() {
    const width = this.#canvas.canvas.width;
    const height = this.#canvas.canvas.height;
    if (width === 0 || height === 0) {
      return;
    }
    const snapshot = this.#canvas.ctx.getImageData(0, 0, width, height);
    this.#history.push(snapshot);
    if (this.#history.length > this.#maxHistory) {
      this.#history.shift();
    }
    this.#redo = [];
  }

  undo() {
    if (this.#history.length === 0) {
      return;
    }
    const width = this.#canvas.canvas.width;
    const height = this.#canvas.canvas.height;
    const current = this.#canvas.ctx.getImageData(0, 0, width, height);
    const previous = this.#history.pop();
    this.#redo.push(current);
    this.#canvas.ctx.putImageData(previous, 0, 0);
  }

  redo() {
    if (this.#redo.length === 0) {
      return;
    }
    const width = this.#canvas.canvas.width;
    const height = this.#canvas.canvas.height;
    const current = this.#canvas.ctx.getImageData(0, 0, width, height);
    const next = this.#redo.pop();
    this.#history.push(current);
    if (this.#history.length > this.#maxHistory) {
      this.#history.shift();
    }
    this.#canvas.ctx.putImageData(next, 0, 0);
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

  #erase(x, y) {
    const ctx = this.#canvas.ctx;
    const previousComposite = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = this.#eraser.size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(this.#lastPosition.x, this.#lastPosition.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalCompositeOperation = previousComposite;
  }

  #fill(x, y) {
    const ctx = this.#canvas.ctx;
    const width = this.#canvas.canvas.width;
    const height = this.#canvas.canvas.height;
    const startX = Math.floor(x);
    const startY = Math.floor(y);

    if (
      Number.isNaN(startX) ||
      Number.isNaN(startY) ||
      startX < 0 ||
      startY < 0 ||
      startX >= width ||
      startY >= height
    ) {
      return;
    }

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const startIndex = (startY * width + startX) * 4;
    const target = [
      data[startIndex],
      data[startIndex + 1],
      data[startIndex + 2],
      data[startIndex + 3],
    ];
    const fillColor = this.#parseColor(this.#brush.brushColor);

    if (this.#colorsMatch(target, fillColor)) {
      return;
    }

    const stack = [[startX, startY]];
    while (stack.length > 0) {
      const [cx, cy] = stack.pop();
      if (cx < 0 || cy < 0 || cx >= width || cy >= height) {
        continue;
      }
      const index = (cy * width + cx) * 4;
      if (
        data[index] === target[0] &&
        data[index + 1] === target[1] &&
        data[index + 2] === target[2] &&
        data[index + 3] === target[3]
      ) {
        data[index] = fillColor[0];
        data[index + 1] = fillColor[1];
        data[index + 2] = fillColor[2];
        data[index + 3] = fillColor[3];
        stack.push([cx + 1, cy]);
        stack.push([cx - 1, cy]);
        stack.push([cx, cy + 1]);
        stack.push([cx, cy - 1]);
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  #parseColor(color) {
    if (!color) {
      return [0, 0, 0, 255];
    }
    const trimmed = color.trim();
    if (trimmed.startsWith("#")) {
      const hex = trimmed.slice(1);
      if (hex.length === 3) {
        const r = Number.parseInt(hex[0] + hex[0], 16);
        const g = Number.parseInt(hex[1] + hex[1], 16);
        const b = Number.parseInt(hex[2] + hex[2], 16);
        return [r, g, b, 255];
      }
      if (hex.length === 6) {
        const r = Number.parseInt(hex.slice(0, 2), 16);
        const g = Number.parseInt(hex.slice(2, 4), 16);
        const b = Number.parseInt(hex.slice(4, 6), 16);
        return [r, g, b, 255];
      }
    }
    const rgbMatch = trimmed.match(
      /^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/
    );
    if (rgbMatch) {
      return [
        Number.parseInt(rgbMatch[1], 10),
        Number.parseInt(rgbMatch[2], 10),
        Number.parseInt(rgbMatch[3], 10),
        255,
      ];
    }
    return [0, 0, 0, 255];
  }

  #colorsMatch(a, b) {
    return (
      a[0] === b[0] &&
      a[1] === b[1] &&
      a[2] === b[2] &&
      a[3] === b[3]
    );
  }
}
