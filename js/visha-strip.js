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
    }

    const track = document.createElement("span");
    track.className = "visha-strip__track";
    const group = this.createGroup();
    const duplicate = group.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    track.append(group, duplicate);
    viewport.append(track);

    const motionControl = document.createElement("button");
    motionControl.type = "button";
    motionControl.className = "visha-strip__control";
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const setPaused = (paused) => {
      this.toggleAttribute("data-paused", paused);
      motionControl.textContent = paused ? "▶" : "Ⅱ";
      motionControl.setAttribute("aria-label", paused ? "Запустить ряд" : "Приостановить ряд");
    };
    this.toggleAttribute("data-manual", reducedMotion.matches);
    setPaused(reducedMotion.matches);
    motionControl.addEventListener("click", () => {
      if (this.hasAttribute("data-manual")) {
        this.removeAttribute("data-manual");
        viewport.scrollLeft = 0;
      }
      setPaused(!this.hasAttribute("data-paused"));
    });
    this.append(viewport, motionControl);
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
