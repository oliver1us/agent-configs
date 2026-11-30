/* Masks affect actual DOM content; canvas squares are only the moving fragments. */
(() => {
  "use strict";
  const clamp = value => Math.max(0, Math.min(1, value));
  const noise = seed => {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const palettes = {
    type: ["#292b25", "#b73823", "#b73823"],
    art: ["#d96531", "#c14823", "#b8bf9b", "#e0c780"],
    noma: ["#b08a59", "#7c552f", "#cbbda5"],
    offgrid: ["#203caf", "#d7e892", "#6480db"],
    contact: ["#b73823", "#d87754", "#e4cfae"],
  };

  window.PixelField = class PixelField {
    constructor(canvas) {
      this.canvas = canvas;
      this.context = canvas.getContext("2d");
      if (!this.context) throw new Error("Pixel canvas unavailable");
      this.particles = [];
      this.steps = 28;
    }

    resize(width, height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (this.width === width && this.height === height && this.ratio === ratio) return;
      this.width = width;
      this.height = height;
      this.ratio = ratio;
      this.canvas.width = Math.round(width * ratio);
      this.canvas.height = Math.round(height * ratio);
      this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.context.imageSmoothingEnabled = false;
      this.clear();
    }

    configure(item, direction) {
      const pad = 32;
      const width = Math.round(item.rect.width) + pad * 2;
      const height = Math.round(item.rect.height) + pad * 2;
      const size = Math.ceil(Math.max(this.width <= 600 ? 14 : 20, Math.sqrt(width * height / 360)) / 2) * 2;
      const key = `${width}:${height}:${size}:${direction}`;
      if (item.pixelGrid?.key === key) return;
      const cells = [];
      for (let y = 0; y < height; y += size) {
        for (let x = 0; x < width; x += size) {
          const seed = item.index * 991 + x * .37 + y * .71;
          const sweep = direction > 0 ? y / height : 1 - y / height;
          cells.push({ x, y, seed, rank: noise(seed) * .76 + sweep * .24 });
        }
      }
      item.pixelGrid = { key, cells, width, height, size, pad, cache: new Map() };
      item.maskStep = -1;
      item.element.dataset.pixelCells = String(cells.length);
      this.mask(item, item.progress, item.progress, false);
    }

    mask(item, progress, previous, emit) {
      const step = Math.round(progress * this.steps);
      if (item.maskStep === step && progress < .999) return;
      item.maskStep = step;
      item.element.dataset.pixelStep = String(step);
      const grid = item.pixelGrid;
      if (progress >= .999) {
        item.element.style.setProperty("--assembly-mask", "none");
      } else if (!grid || step === 0) {
        item.element.style.setProperty("--assembly-mask", "linear-gradient(transparent, transparent)");
      } else {
        let mask = grid.cache.get(step);
        if (!mask) {
          const p = step / this.steps;
          const tiles = grid.cells.map(cell => {
            const alpha = clamp((p - cell.rank * .92) / .08);
            return alpha ? `<rect x="${cell.x}" y="${cell.y}" width="${grid.size}" height="${grid.size}" fill-opacity="${alpha.toFixed(2)}"/>` : "";
          }).join("");
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid.width} ${grid.height}" fill="white" shape-rendering="crispEdges">${tiles}</svg>`;
          mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
          // Bound the cache rather than retaining every large SVG for every group.
          if (grid.cache.size >= 8) grid.cache.delete(grid.cache.keys().next().value);
          grid.cache.set(step, mask);
        }
        item.element.style.setProperty("--assembly-mask", mask);
      }
      if (emit && grid) this.emit(item, previous, progress);
    }

    emit(item, previous, progress) {
      const grid = item.pixelGrid;
      const assembling = progress > previous;
      const palette = palettes[item.element.dataset.build] || ["#b73823", "#66714a", "#b9ac8a", "#292b25"];
      const limit = this.width <= 600 ? 100 : 180;
      let emitted = 0;
      const now = performance.now();
      for (const cell of grid.cells) {
        const threshold = cell.rank * .92 + .04;
        const crossed = assembling ? previous < threshold && progress >= threshold : previous > threshold && progress <= threshold;
        if (!crossed || this.particles.length >= limit) continue;
        const x = item.rect.left + cell.x - grid.pad + grid.size / 2;
        const y = item.rect.top + cell.y - grid.pad + grid.size / 2;
        if (x < 0 || x > this.width || y < 0 || y > this.height) continue;
        this.particles.push({
          x, y: y + window.scrollY,
          dx: (noise(cell.seed + 1) - .5) * 110,
          dy: (noise(cell.seed + 2) - .5) * 80 - item.direction * 25,
          size: 3 + Math.floor(noise(cell.seed + 3) * (this.width <= 600 ? 5 : 8)),
          color: palette[Math.floor(noise(cell.seed + 4) * palette.length)],
          life: 460 + noise(cell.seed + 5) * 280,
          start: now, assembling,
        });
        if (++emitted >= 7) break;
      }
    }

    draw(now, floor) {
      const ctx = this.context;
      ctx.clearRect(0, 0, this.width, this.height);
      this.particles = this.particles.filter(pixel => now - pixel.start < pixel.life);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.width, floor);
      ctx.clip();
      for (const pixel of this.particles) {
        const t = clamp((now - pixel.start) / pixel.life);
        const ease = 1 - (1 - t) ** 3;
        const offset = pixel.assembling ? 1 - ease : ease;
        const x = Math.round(pixel.x + pixel.dx * offset);
        const y = Math.round(pixel.y - window.scrollY + pixel.dy * offset);
        const size = Math.max(1, Math.round(pixel.size * (pixel.assembling ? .5 + t * .5 : 1 - t * .7)));
        ctx.globalAlpha = Math.sin(Math.PI * t) * .85;
        ctx.fillStyle = pixel.color;
        ctx.fillRect(x, y, size, size);
      }
      ctx.restore();
      this.canvas.dataset.particles = String(this.particles.length);
      return this.particles.length > 0;
    }

    resume(held) {
      for (const pixel of this.particles) pixel.start += held;
    }

    clear() {
      this.particles = [];
      this.context.clearRect(0, 0, this.width || 0, this.height || 0);
      this.canvas.dataset.particles = "0";
    }
  };
})();
