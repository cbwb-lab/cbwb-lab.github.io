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
    let resumeTimer = 0;

    const resume = () => {
      if (!reducedMotion.matches && !pointer && !resumeTimer && !viewport.matches(":focus-visible")) {
        animation.play();
      } else {
        animation.pause();
      }
    };
    const resumeAfterInteraction = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        resumeTimer = 0;
        resume();
      }, 1200);
    };
    const scrollBy = (distance) => {
      const width = group.getBoundingClientRect().width;
      if (!width) return;
      animation.pause();
      const { duration } = animation.effect.getTiming();
      const time = Number(animation.currentTime ?? 0) + (distance / width) * duration;
      animation.currentTime = ((time % duration) + duration) % duration;
      resumeAfterInteraction();
    };

    viewport.addEventListener("wheel", event => {
      const mode = event.deltaMode;
      const horizontal = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!horizontal || (!event.shiftKey && Math.abs(horizontal) < Math.abs(event.deltaY))) return;
      if (!event.cancelable || event.ctrlKey) return;
      event.preventDefault();
      const unit = mode === 1 ? 16 : mode === 2 ? viewport.clientWidth : 1;
      scrollBy(horizontal * unit);
    }, { passive: false, signal });
    viewport.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      pointer = { id: event.pointerId, startX: event.clientX, startY: event.clientY, lastX: event.clientX };
      animation.pause();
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
    }, { signal });
    const finishDrag = event => {
      if (event.pointerId !== pointer?.id) return;
      pointer = null;
      viewport.classList.remove("is-dragging");
      resumeAfterInteraction();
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
      scrollBy(group.firstElementChild.clientWidth * (event.key === "ArrowRight" ? 1 : -1));
    }, { signal });
    viewport.addEventListener("focus", resume, { signal });
    viewport.addEventListener("blur", resume, { signal });
    reducedMotion.addEventListener("change", resume, { signal });
    compact.addEventListener("change", () => {
      const oldDuration = animation.effect.getTiming().duration;
      const duration = compact.matches ? 36000 : 48000;
      const time = Number(animation.currentTime ?? 0) * (duration / oldDuration);
      animation.effect.updateTiming({ duration });
      animation.currentTime = time;
    }, { signal });
    this.events.signal.addEventListener("abort", () => {
      clearTimeout(resumeTimer);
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
