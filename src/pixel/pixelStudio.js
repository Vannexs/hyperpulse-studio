// RETRO PIXEL ART STUDIO MODULE

export class PixelStudio {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    this.gridSize = 16; // 16x16 or 32x32
    this.pixelSize = this.canvas.width / this.gridSize;
    this.currentColor = '#00f3ff';
    this.currentTool = 'pencil';
    this.isDrawing = false;

    // Grid data store
    this.gridData = this.createGrid();

    // Default swatches
    this.swatches = ['#00f3ff', '#ff007f', '#9d4edd', '#ffe600', '#00ff66', '#ffffff', '#000000', '#222244'];

    this.initUI();
    this.bindEvents();
    this.render();
  }

  createGrid() {
    return Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill('#000000'));
  }

  initUI() {
    const swatchesWrap = document.getElementById('paletteSwatches');
    if (!swatchesWrap) return;
    swatchesWrap.innerHTML = '';
    this.swatches.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'swatch';
      swatch.style.backgroundColor = color;
      swatch.addEventListener('click', () => {
        this.currentColor = color;
        const colorPicker = document.getElementById('pixelColor');
        if (colorPicker) colorPicker.value = color;
      });
      swatchesWrap.appendChild(swatch);
    });
  }

  bindEvents() {
    const colorPicker = document.getElementById('pixelColor');
    if (colorPicker) {
      colorPicker.addEventListener('change', (e) => {
        this.currentColor = e.target.value;
      });
    }

    const toolBtns = document.querySelectorAll('.tool-btn');
    toolBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toolBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentTool = btn.dataset.tool;
      });
    });

    const getGridCoords = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / (rect.width / this.gridSize));
      const y = Math.floor((e.clientY - rect.top) / (rect.height / this.gridSize));
      return { x: Math.max(0, Math.min(this.gridSize - 1, x)), y: Math.max(0, Math.min(this.gridSize - 1, y)) };
    };

    const applyTool = (x, y) => {
      if (this.currentTool === 'pencil') {
        this.gridData[y][x] = this.currentColor;
      } else if (this.currentTool === 'eraser') {
        this.gridData[y][x] = '#000000';
      } else if (this.currentTool === 'eyedropper') {
        this.currentColor = this.gridData[y][x];
        if (colorPicker) colorPicker.value = this.currentColor;
      } else if (this.currentTool === 'fill') {
        this.floodFill(x, y, this.gridData[y][x], this.currentColor);
      }
      this.render();
    };

    this.canvas.addEventListener('mousedown', (e) => {
      this.isDrawing = true;
      const { x, y } = getGridCoords(e);
      applyTool(x, y);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (this.isDrawing) {
        const { x, y } = getGridCoords(e);
        applyTool(x, y);
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDrawing = false;
    });

    document.getElementById('clearPixelBtn')?.addEventListener('click', () => {
      this.gridData = this.createGrid();
      this.render();
    });

    document.getElementById('exportPixelBtn')?.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `pixel_art_${Date.now()}.png`;
      link.href = this.canvas.toDataURL();
      link.click();
    });

    // Preset cards
    document.querySelectorAll('.preset-card').forEach(card => {
      card.addEventListener('click', () => {
        this.loadPreset(card.dataset.preset);
      });
    });
  }

  floodFill(startX, startY, targetColor, replacementColor) {
    if (targetColor === replacementColor) return;
    const queue = [{ x: startX, y: startY }];

    while (queue.length > 0) {
      const { x, y } = queue.pop();
      if (x < 0 || x >= this.gridSize || y < 0 || y >= this.gridSize) continue;
      if (this.gridData[y][x] === targetColor) {
        this.gridData[y][x] = replacementColor;
        queue.push({ x: x + 1, y });
        queue.push({ x: x - 1, y });
        queue.push({ x, y: y + 1 });
        queue.push({ x, y: y - 1 });
      }
    }
  }

  loadPreset(presetName) {
    this.gridData = this.createGrid();

    if (presetName === 'spacecraft') {
      const c1 = '#00f3ff';
      const c2 = '#ff007f';
      for (let y = 3; y <= 12; y++) {
        for (let x = 6; x <= 9; x++) this.gridData[y][x] = c1;
      }
      this.gridData[2][7] = c2; this.gridData[2][8] = c2;
      this.gridData[13][5] = c2; this.gridData[13][10] = c2;
    } else if (presetName === 'alien') {
      const g = '#00ff66';
      const p = '#9d4edd';
      for (let x = 4; x <= 11; x++) { this.gridData[5][x] = g; this.gridData[6][x] = g; }
      this.gridData[7][5] = p; this.gridData[7][10] = p; // eyes
      this.gridData[9][6] = g; this.gridData[9][9] = g;
    } else if (presetName === 'heart') {
      const h = '#ff007f';
      const points = [[4,6],[4,7],[4,9],[4,10],[5,5],[5,8],[5,11],[6,5],[6,11],[7,6],[7,10],[8,7],[8,9],[9,8]];
      points.forEach(([y, x]) => this.gridData[y][x] = h);
    }
    this.render();
  }

  render() {
    this.pixelSize = this.canvas.width / this.gridSize;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let y = 0; y < this.gridSize; y++) {
      for (let x = 0; x < this.gridSize; x++) {
        this.ctx.fillStyle = this.gridData[y][x];
        this.ctx.fillRect(x * this.pixelSize, y * this.pixelSize, this.pixelSize, this.pixelSize);

        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.strokeRect(x * this.pixelSize, y * this.pixelSize, this.pixelSize, this.pixelSize);
      }
    }
  }
}
