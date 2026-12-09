const pictures = [
  ["basket", 896, "Виша в фиолетовой корзине"],
  ["wb-heart", 840, "Виша с сердцем WB"],
  ["comfort", 896, "Пластиковая фигурка Comfort+"],
  ["globe", 704, "Новогодний шар с монетами"],
  ["tree", 896, "Праздничная ёлка"],
  ["gift-box", 896, "Виша в коробке с подарками"],
  ["winter", 896, "Зимняя Виша с гирляндой"],
];
const assetRoot = new URL("../project-mascot/img/strip/", import.meta.url);

class VishaPreviewStrip extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;

    const viewport = document.createElement(this.hasAttribute("href") ? "a" : "div");
    viewport.className = "visha-strip__viewport";
    if (viewport instanceof HTMLAnchorElement) {
      viewport.href = this.getAttribute("href");
      viewport.setAttribute("aria-label", "Открыть проект «Виша»");
    } else {
      viewport.tabIndex = 0;
      viewport.setAttribute("role", "region");
      viewport.setAttribute("aria-label", "Галерея Виши");
    }

    const track = document.createElement("span");
    track.className = "visha-strip__track";
    const group = this.createGroup();
    const duplicate = group.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    track.append(group, duplicate);
    viewport.append(track);

    this.append(viewport);
    this.enableScrolling(viewport, track, group);
  }

  enableScrolling(viewport, track, group) {
    this.events = new AbortController();
    const { signal } = this.events;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 700px)");
    const animation = track.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      { duration: compact.matches ? 36000 : 48000, iterations: Infinity },
    );
    let pointer = null;
    let suppressClick = false;
    let direction = 1;
    let glideFrame = 0;

    const cycle = (time, duration) => ((time % duration) + duration) % duration;
    const setDirection = (next) => {
      if (next === direction) return;
      const { duration } = animation.effect.getTiming();
      const phase = cycle(Number(animation.currentTime ?? 0), duration);
      animation.effect.updateTiming({ direction: next === 1 ? "normal" : "reverse" });
      animation.currentTime = duration - phase;
      direction = next;
    };
    const stopGlide = () => {
      cancelAnimationFrame(glideFrame);
      animation.updatePlaybackRate(1);
    };
    const resume = () => {
      if (reducedMotion.matches || pointer) {
        stopGlide();
        animation.pause();
      } else {
        animation.play();
      }
    };
    const scrollBy = (distance) => {
      const width = group.getBoundingClientRect().width;
      if (!width) return;
      const { duration } = animation.effect.getTiming();
      const time = Number(animation.currentTime ?? 0) + direction * distance / width * duration;
      animation.currentTime = cycle(time, duration);
    };
    const releaseWithMomentum = (velocity) => {
      if (reducedMotion.matches) return;
      const base = group.getBoundingClientRect().width / animation.effect.getTiming().duration;
      const rate = Math.min(8, Math.abs(velocity) / base);
      if (rate <= 1 || !Number.isFinite(rate)) return;

      animation.updatePlaybackRate(rate);
      const started = performance.now();
      const coast = now => {
        const remaining = Math.max(0, 1 - (now - started) / 800);
        animation.updatePlaybackRate(1 + (rate - 1) * remaining ** 3);
        if (remaining > 0) glideFrame = requestAnimationFrame(coast);
      };
      glideFrame = requestAnimationFrame(coast);
    };

    viewport.addEventListener("wheel", event => {
      const mode = event.deltaMode;
      const horizontal = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!horizontal || (!event.shiftKey && Math.abs(horizontal) < Math.abs(event.deltaY))) return;
      if (!event.cancelable || event.ctrlKey) return;
      event.preventDefault();
      const unit = mode === 1 ? 16 : mode === 2 ? viewport.clientWidth : 1;
      if (pointer) return;
      stopGlide();
      const distance = horizontal * unit;
      if (Math.abs(distance) >= 4) setDirection(Math.sign(distance));
      scrollBy(distance);
    }, { passive: false, signal });
    viewport.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      pointer = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        samples: [{ x: event.clientX, time: event.timeStamp }],
      };
      resume();
    }, { signal });
    viewport.addEventListener("pointermove", event => {
      if (event.pointerId !== pointer?.id) return;
      if (!suppressClick) {
        const horizontal = Math.abs(event.clientX - pointer.startX);
        if (horizontal < 6 || horizontal < Math.abs(event.clientY - pointer.startY)) return;
        suppressClick = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add("is-dragging");
      }
      scrollBy(pointer.lastX - event.clientX);
      pointer.lastX = event.clientX;
      pointer.samples.push({ x: event.clientX, time: event.timeStamp });
      pointer.samples = pointer.samples.filter(sample => event.timeStamp - sample.time <= 120);
    }, { signal });
    const finishDrag = event => {
      if (event.pointerId !== pointer?.id) return;
      const { startX, lastX, samples } = pointer;
      const start = samples[0];
      const last = samples.at(-1);
      const velocity = event.type === "pointerup" && event.timeStamp - last.time <= 90
        ? (start.x - last.x) / Math.max(8, event.timeStamp - start.time)
        : 0;
      const displacement = startX - lastX;
      pointer = null;
      viewport.classList.remove("is-dragging");
      if (suppressClick && displacement) setDirection(Math.sign(velocity || displacement));
      resume();
      releaseWithMomentum(velocity);
    };
    for (const type of ["pointerup", "pointercancel"]) {
      viewport.addEventListener(type, finishDrag, { signal });
    }
    viewport.addEventListener("lostpointercapture", event => {
      if (event.target === viewport) finishDrag(event);
    }, { signal });
    viewport.addEventListener("pointerleave", event => {
      if (!viewport.hasPointerCapture(event.pointerId)) finishDrag(event);
    }, { signal });
    viewport.addEventListener("click", event => {
      if (!suppressClick || !event.detail) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, { capture: true, signal });
    viewport.addEventListener("dragstart", event => event.preventDefault(), { signal });
    viewport.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      stopGlide();
      const keyDirection = event.key === "ArrowRight" ? 1 : -1;
      setDirection(keyDirection);
      scrollBy(group.firstElementChild.clientWidth * keyDirection);
    }, { signal });
    reducedMotion.addEventListener("change", resume, { signal });
    compact.addEventListener("change", () => {
      const oldDuration = animation.effect.getTiming().duration;
      const duration = compact.matches ? 36000 : 48000;
      const time = Number(animation.currentTime ?? 0) * (duration / oldDuration);
      animation.effect.updateTiming({ duration });
      animation.currentTime = time;
    }, { signal });
    this.events.signal.addEventListener("abort", () => {
      cancelAnimationFrame(glideFrame);
      animation.cancel();
    }, { once: true });
    resume();
  }

  disconnectedCallback() {
    this.events?.abort();
    this.replaceChildren();
  }

  createGroup() {
    const group = document.createElement("span");
    group.className = "visha-strip__group";
    pictures.forEach(([name, maxWidth, description]) => {
      const image = new Image(840, 840);
      const url = (width) => new URL(`${name}-${width}.webp`, assetRoot).href;
      image.className = "visha-strip__image";
      image.alt = description;
      image.loading = "lazy";
      image.decoding = "async";
      image.sizes = "(max-width: 700px) clamp(160px, 62vw, 300px), clamp(220px, 23.2vw, 446px)";
      image.srcset = [384, 640, maxWidth].map(width => `${url(width)} ${width}w`).join(", ");
      image.src = url(384);
      group.append(image);
    });
    return group;
  }
}

customElements.define("visha-preview-strip", VishaPreviewStrip);
