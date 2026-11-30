/* Bidirectional pixel assembly/dissolution, not a loader or an AI execution log. */
(() => {
  "use strict";

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  class ScrollConstruction {
    constructor() {
      this.dock = document.querySelector(".construction-dock");
      this.toggle = document.querySelector("#construction-toggle");
      this.status = document.querySelector("#build-status");
      this.overlay = document.querySelector(".construction-overlay");
      this.pixels = new window.PixelField(this.overlay.querySelector(".pixel-field"));
      this.scan = this.overlay.querySelector(".assembly-scan");
      const fleet = this.overlay.querySelector(".builder-fleet");
      const template = document.querySelector("#builder-template");
      for (let i = 0; i < 3; i++) fleet.append(template.content.cloneNode(true));
      this.bots = [...fleet.children];
      this.items = [...document.querySelectorAll("[data-build]")].map((element, index) => ({
        element, index, progress: 1, shift: 0, active: false, built: true,
        duration: 1750 + (index % 3) * 160, visits: 0,
      }));
      this.motion = matchMedia("(prefers-reduced-motion: reduce)");
      this.suspensions = new Set();
      this.enabled = false;
      this.frame = 0;
      this.lastScroll = window.scrollY;
      this.direction = 1;
      this.tick = this.tick.bind(this);
      this.dock.hidden = false;
      document.body.classList.add("has-construction");

      this.toggle.addEventListener("click", () => this.enabled ? this.finish() : this.enable());
      this.motion.addEventListener("change", () => {
        if (this.motion.matches) this.finish();
        else this.toggle.textContent = "Activar efecto ↗";
      });
      window.addEventListener("scroll", () => {
        const y = window.scrollY;
        if (Math.abs(y - this.lastScroll) > 1) this.direction = y > this.lastScroll ? 1 : -1;
        this.lastScroll = y;
        this.invalidate();
      }, { passive: true });
      window.addEventListener("resize", () => this.invalidate(), { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.suspend("hidden");
        else this.resume("hidden");
      });
      // Focus and direct interaction reveal their real content immediately.
      for (const event of ["focusin", "pointerdown"]) {
        document.addEventListener(event, e => {
          const target = e.target instanceof Element ? e.target.closest("[data-build]") : null;
          if (target) this.reveal(target);
        });
      }
      if ("ResizeObserver" in window) {
        this.observer = new ResizeObserver(() => this.invalidate());
        this.observer.observe(document.querySelector("main"));
        this.observer.observe(this.dock);
      }
      if (document.fonts) document.fonts.ready.then(() => this.invalidate());
      this.enable();
    }

    setState(state) {
      if (document.body.dataset.buildState !== state) document.body.dataset.buildState = state;
    }

    paint(item, progress, emit = true) {
      const previous = item.progress;
      item.progress = progress;
      item.shift = (1 - progress) * 8 * (item.direction || 1);
      item.element.style.setProperty("--assembly-opacity", (.12 + Math.sqrt(progress) * .88).toFixed(3));
      item.element.style.setProperty("--assembly-blur", `${(3 * (1 - progress) ** 2).toFixed(2)}px`);
      item.element.style.setProperty("--assembly-lift", `${item.shift.toFixed(2)}px`);
      this.pixels.mask(item, progress, previous, emit && this.enabled && item.visible);
    }

    reset(item) {
      item.active = false;
      item.built = false;
      item.mode = null;
      item.pixelDirection = null;
      item.rawProgress = 0;
      item.element.dataset.assembly = "waiting";
      item.element.classList.remove("is-assembling");
      this.paint(item, 0, false);
    }

    reveal(element) {
      const item = this.items.find(entry => entry.element === element);
      if (!item) return;
      item.active = false;
      item.built = true;
      item.mode = null;
      item.element.dataset.assembly = "built";
      item.element.classList.remove("is-assembling");
      this.paint(item, 1, false);
      this.invalidate();
    }

    beginBuild(item, now, delay = 0) {
      item.active = true;
      item.built = false;
      item.mode = "in";
      item.direction = this.direction;
      item.fromProgress = item.progress;
      item.buildDuration = Math.max(550, item.duration * (1 - item.progress));
      item.rawProgress = 0;
      item.started = now + delay;
      item.startScroll = window.scrollY;
      item.visits++;
      item.element.dataset.assembly = "building";
      item.element.dataset.assemblyCount = String(item.visits);
      item.element.classList.add("is-assembling");
    }

    enable() {
      if (this.motion.matches) {
        this.finish();
        return;
      }
      this.enabled = true;
      this.suspensions.clear();
      this.lastScroll = window.scrollY;
      for (const item of this.items) this.reset(item);
      document.body.classList.add("scroll-build");
      this.toggle.textContent = "Ver sin efecto ↗";
      this.status.textContent = "Aparece y se dispersa en píxeles · Demo visual";
      this.setState("building");
      if (document.hidden) this.suspend("hidden");
      else this.invalidate();
    }

    finish(message) {
      this.enabled = false;
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.suspensions.clear();
      document.body.classList.remove("scroll-build");
      for (const item of this.items) {
        item.active = false;
        item.built = true;
        item.mode = null;
        item.element.classList.remove("is-assembling");
        item.element.dataset.assembly = "built";
        this.paint(item, 1, false);
      }
      this.pixels.clear();
      this.hideBuilders();
      this.setState("complete");
      this.toggle.textContent = this.motion.matches ? "Sin movimiento" : "Activar efecto ↗";
      this.status.textContent = message || (this.motion.matches ? "Movimiento reducido · Vista sin animaciones" : "Todo el sitio, sin animaciones");
    }

    suspend(reason) {
      if (!this.enabled || this.suspensions.has(reason)) return;
      if (!this.suspensions.size) this.heldAt = performance.now();
      this.suspensions.add(reason);
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.hideBuilders();
      this.setState("suspended");
    }

    resume(reason) {
      if (!this.suspensions.delete(reason) || this.suspensions.size || !this.enabled) return;
      const held = performance.now() - this.heldAt;
      for (const item of this.items) {
        if (item.active) {
          if (Number.isFinite(item.started)) item.started += held;
          if (item.lastUpdate) item.lastUpdate += held;
        }
      }
      this.pixels.resume(held);
      this.setState(this.activityState());
      this.invalidate();
    }

    activityState() {
      const active = this.items.filter(item => item.active);
      const building = active.some(item => item.mode === "in") || this.pixels.particles.some(pixel => pixel.assembling);
      return building ? "building" : active.length || this.pixels.particles.length ? "dissolving" : "ready";
    }

    invalidate() {
      if (!this.enabled || this.suspensions.size) return;
      this.needsMeasure = true;
      this.requestFrame();
    }

    requestFrame() {
      if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    }

    measure(now) {
      this.width = document.documentElement.clientWidth;
      this.height = window.innerHeight;
      this.floor = Math.min(this.height - 16, this.dock.getBoundingClientRect().top - 10);
      this.pixels.resize(this.width, this.height);
      // Batch geometry reads before writes. Subtract our own visual translation.
      for (const item of this.items) {
        const rect = item.element.getBoundingClientRect();
        item.rect = { left: rect.left, top: rect.top - item.shift, bottom: rect.bottom - item.shift, width: rect.width, height: rect.height };
      }
      let order = 0;
      for (const item of this.items) {
        const r = item.rect;
        item.pixelDirection ??= this.direction;
        this.pixels.configure(item, item.pixelDirection);
        item.visible = r.bottom > 24 && r.top < this.floor;
        if (item.element.contains(document.activeElement)) {
          item.active = false;
          item.built = true;
          item.mode = null;
          item.element.dataset.assembly = "built";
          item.element.classList.remove("is-assembling");
          this.paint(item, 1, false);
          continue;
        }
        // An explicit exit band dissolves components while still onscreen.
        // Reversing the scroll rematerializes the same tiles from their current state.
        if (r.bottom < -72 || r.top > this.height + 72) {
          if (item.progress > 0 || item.active || item.mode !== null) this.reset(item);
          continue;
        }
        const band = Math.min(this.height * .36, r.height * .8);
        const outgoing = this.direction > 0 ? r.top < -1 : r.bottom > this.floor + 1;
        const presence = outgoing ? clamp((this.direction > 0 ? r.bottom : this.floor - r.top) / Math.max(1, band)) : 1;
        if (presence < .999 && (item.progress > 0 || item.mode === "out")) {
          if (item.mode !== "out" || !item.active) item.lastUpdate = now;
          item.mode = "out";
          item.direction = this.direction;
          item.built = false;
          item.targetProgress = presence;
          item.active = Math.abs(item.progress - presence) > .004;
          item.element.dataset.assembly = item.active ? "dissolving" : "fragmented";
          item.element.classList.toggle("is-assembling", item.active);
        } else if (presence >= .999 && item.visible && !item.built && (item.mode === "out" || !item.active)) {
          this.beginBuild(item, now, Math.min(order++, 4) * 70);
        }
      }
      document.body.dataset.buildDirection = this.direction > 0 ? "down" : "up";
      this.needsMeasure = false;
    }

    hideBuilders(preservePixels = false) {
      this.overlay.hidden = !preservePixels;
      for (const bot of this.bots) bot.classList.remove("visible", "working");
      this.scan.style.opacity = "0";
    }

    renderBuilders(active, now) {
      const visible = active.filter(item => item.visible && (item.mode === "out" || now >= item.started - 90))
        .sort((a, b) => b.rect.width * b.rect.height - a.rect.width * a.rect.height);
      if (!visible.length) {
        this.hideBuilders(this.pixels.particles.length > 0);
        return;
      }
      this.overlay.hidden = false;
      const primary = visible[0];
      const r = primary.rect;
      this.scan.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
      this.scan.style.width = `${r.width}px`;
      this.scan.style.height = `${r.height}px`;
      this.scan.style.opacity = String(.35 * (1 - primary.progress));
      this.scan.style.setProperty("--scan-y", `${(primary.direction > 0 ? primary.progress : 1 - primary.progress) * 100}%`);
      const size = this.width <= 600 ? 68 : 84;
      this.bots.forEach((bot, index) => {
        if (index === 2 && this.width <= 600) {
          bot.classList.remove("visible", "working");
          return;
        }
        const item = visible[index % visible.length];
        const rect = item.rect;
        const lane = [.22, .69, .46][index];
        const sweep = item.direction > 0 ? item.progress : 1 - item.progress;
        const x = clamp(rect.left + rect.width * lane + Math.sin(item.progress * Math.PI * 2 + index) * 22 - size / 2, 8, this.width - size - 8);
        const y = clamp(rect.top + rect.height * (.14 + sweep * .7) - size * .5 + Math.sin(now / 180 + index) * 3, 8, Math.max(8, this.floor - size));
        bot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        bot.style.opacity = clamp((1 - item.progress) * 8).toFixed(3);
        bot.classList.add("visible", "working");
      });
    }

    tick(now) {
      this.frame = 0;
      if (!this.enabled || this.suspensions.size) return;
      try {
        if (this.needsMeasure) this.measure(now);
        for (const item of this.items) {
          if (!item.active) continue;
          if (item.mode === "out") {
            const dt = clamp(now - item.lastUpdate, 1, 64);
            item.lastUpdate = now;
            const p = item.progress + (item.targetProgress - item.progress) * (1 - Math.exp(-dt / 100));
            if (Math.abs(p - item.targetProgress) < .004) {
              this.paint(item, item.targetProgress);
              item.active = false;
              item.element.dataset.assembly = "fragmented";
              item.element.classList.remove("is-assembling");
            } else this.paint(item, p);
            continue;
          }
          // In the reading area, stopping always completes the entry animation.
          const travel = Math.min(1, Math.abs(window.scrollY - item.startScroll) / Math.max(260, item.rect.height * .8));
          const t = Math.max(item.rawProgress, clamp((now - item.started) / item.buildDuration + travel * .24));
          item.rawProgress = t;
          this.paint(item, item.fromProgress + (1 - item.fromProgress) * t * t * (3 - 2 * t));
          if (t >= 1) {
            item.active = false;
            item.built = true;
            item.element.dataset.assembly = "built";
            item.element.classList.remove("is-assembling");
          }
        }
        const active = this.items.filter(item => item.active);
        const hasPixels = this.pixels.draw(now, this.floor);
        this.renderBuilders(active, now);
        this.setState(this.activityState());
        if (active.length || hasPixels) this.requestFrame();
      } catch (error) {
        this.finish("Vista completa · Efecto no disponible");
        console.error("Scroll construction stopped safely:", error);
      }
    }
  }

  let construction;
  try {
    construction = new ScrollConstruction();
  } catch (error) {
    document.body.classList.remove("scroll-build", "has-construction");
    document.body.dataset.buildState = "complete";
    document.querySelector(".construction-overlay").hidden = true;
    document.querySelector(".construction-dock").hidden = true;
    console.error("Scroll construction unavailable:", error);
  }

  const projects = {
    noma: {
      title: "Casa Noma",
      kicker: "CONCEPTO 01 / RITUALES COTIDIANOS",
      description: "Cuidado cotidiano, sin prisa. Una identidad cálida con tipografía editorial, tonos minerales y una dirección de arte centrada en los pequeños rituales. El packaging y la composición digital comparten una idea: convertir lo habitual en algo especial.",
      tags: ["Identidad visual", "Packaging conceptual", "Dirección de arte"],
    },
    offgrid: {
      title: "OFFGRID",
      kicker: "CONCEPTO 02 / SAL DE LO DE SIEMPRE",
      description: "Una invitación a salir de la rutina. Contraste eléctrico, tipografía directa y un sistema gráfico que convierte las ganas de explorar en una experiencia digital. Una marca imaginaria de aventuras para personas que prefieren descubrir su propio camino.",
      tags: ["Estrategia de marca", "Diseño web", "Sistema gráfico"],
    },
  };
  const dialog = document.querySelector("#project-dialog");
  if (typeof dialog.showModal === "function") {
    document.body.classList.add("dialogs-enhanced");
    let opener;
    document.querySelectorAll("[data-case]").forEach(link => {
      link.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const project = projects[link.dataset.case];
        if (!project) return;
        event.preventDefault();
        opener = link;
        if (construction) construction.suspend("dialog");
        document.querySelector("#dialog-title").textContent = project.title;
        document.querySelector("#dialog-kicker").textContent = project.kicker;
        document.querySelector("#dialog-description").textContent = project.description;
        document.querySelector("#dialog-tags").replaceChildren(...project.tags.map(text => {
          const tag = document.createElement("span");
          tag.textContent = text;
          return tag;
        }));
        dialog.showModal();
      });
    });
    dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      if (construction) construction.resume("dialog");
    });
  }
})();
