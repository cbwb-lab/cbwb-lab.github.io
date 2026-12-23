(function () {
  const { brand, audience, aboutTaxonomy, team, homeProjects, projects } =
    window.CBWB;

  const BASE = (() => {
    if (typeof window.__CBWB_BASE__ === "string") return window.__CBWB_BASE__;
    const parts = location.pathname.split("/").filter(Boolean);
    const routes = new Set([
      "about",
      "project-mascot",
      "project-facade",
      "project-grafica",
      "project-guide",
      "project-merch",
      "project-smart-pvz",
    ]);
    if (!parts.length) return "";
    if (routes.has(parts[parts.length - 1])) {
      return parts.length > 1 ? "/" + parts.slice(0, -1).join("/") : "";
    }
    return "/" + parts.join("/");
  })();

  const vishaStripScript = new URL("visha-strip.js?v=3", document.currentScript.src);
  const standaloneRoutes = new Set(["/project-mascot", "/project-facade", "/project-grafica", "/project-merch", "/project-smart-pvz"]);
  const asset = (path) => `${BASE}/${path}`.replace(/\/{2,}/g, "/").replace(":/", "://");
  const img = (hash) => asset(`img/projects/${hash}.png`);
  const href = (path) => {
    if (path === "/") return BASE ? BASE + "/" : "./";
    return `${BASE}${path}/`.replace(/\/{2,}/g, "/");
  };

  function normalizePath(pathname) {
    let p = pathname;
    if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || "/";
    p = p.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (!p.startsWith("/")) p = "/" + p;
    if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
    return p || "/";
  }

  function nav(active) {
    return `
      <nav class="nav" aria-label="Главная навигация">
        <div class="nav__left">
          <a class="nav__logo" href="${href("/")}" aria-label="cbwb — на главную">
            <img src="${asset("img/brand/logo-nav.svg")}" alt="cbwb" width="70" height="16" />
          </a>
        </div>
        <div class="nav__right">
          <a class="nav__link${active === "work" ? " is-active" : ""}" href="${href("/")}">Работы</a>
          <a class="nav__link${active === "about" ? " is-active" : ""}" href="${href("/about")}">О нас</a>
        </div>
      </nav>`;
  }

  function brandHeader() {
    return `
      <header class="brand">
        <img class="brand__wordmark" src="${asset("img/brand/logo-wordmark.svg")}" alt="КБВБ" width="611" height="151" />
        <img class="brand__mark" src="${asset("img/brand/logo-mark.svg")}" alt="" width="88" height="88" />
      </header>`;
  }

  function heroTriad() {
    return `
      <section class="hero-triad" aria-label="Миссия">
        <div class="hero-triad__lines">
          ${brand.hero.map((line) => `<span>${line}</span>`).join("")}
        </div>
      </section>`;
  }

  function audienceBlock() {
    return `
      <section class="audience" aria-label="Аудитория">
        <h2 class="audience__label">Аудитория</h2>
        <div class="audience__stats">
          ${audience
            .map(
              (s, i) => `
            <div>
              <p class="audience__stat-value">${s.value}</p>
              <p class="audience__stat-label">${s.label}</p>
              ${i < audience.length - 1 ? '<hr class="rule audience__rule" />' : ""}
            </div>`
            )
            .join("")}
        </div>
      </section>`;
  }

  function footer() {
    return `
      <footer class="footer">
        <div class="footer__tagline-wrap">
          <hr class="rule" />
          <p class="footer__tagline">${brand.tagline}</p>
          <hr class="rule" />
        </div>
        <div class="footer__bottom">
          <img class="footer__mark" src="${asset("img/brand/logo-mark.svg")}" alt="" width="54" height="54" />
          <div>
            <p class="footer__address-label">${brand.addressLabel}</p>
            <p class="footer__address">${brand.address}</p>
          </div>
          <div class="footer__watermark" aria-hidden="true">
            <img src="${asset("img/brand/logo-wordmark.svg")}" alt="" />
            <img src="${asset("img/brand/logo-wordmark.svg")}" alt="" />
          </div>
        </div>
      </footer>`;
  }

  function renderHome() {
    const cards = homeProjects
      .map((p) => {
        if (p.loopPreview) {
          return `
            <div class="project-block project-block--visha">
              <visha-preview-strip href="${href(p.path)}"></visha-preview-strip>
              <a class="project-block__meta" href="${href(p.path)}">
                <p class="project-block__title">${p.title}</p>
                <p class="project-block__subtitle">${p.subtitle}</p>
              </a>
            </div>`;
        }
        const images = p.thumbs.map(img);
        return `
      <a class="project-block" href="${href(p.path)}">
        <div class="project-block__carousel">
          ${images
            .map((src) => `<img src="${src}" alt="" loading="lazy" />`)
            .join("")}
        </div>
        <div class="project-block__meta">
          <p class="project-block__title">${p.title}</p>
          ${p.subtitle ? `<p class="project-block__subtitle">${p.subtitle}</p>` : ""}
        </div>
      </a>`;
      })
      .join("");

    return `
      <div class="site">
        ${nav("work")}
        ${brandHeader()}
        ${heroTriad()}
        <section class="section-pad" id="projects" aria-label="Проекты">
          <h2 class="projects-heading">Проекты</h2>
          ${cards}
        </section>
        <hr class="rule section-pad" style="margin:0 var(--pad) 0; width:auto" />
        ${audienceBlock()}
        ${footer()}
      </div>`;
  }

  function teamIcon(kind) {
    if (kind === "tools") {
      return `<div class="team__role-icon team__role-icon--tools">
        <img src="${asset("img/team/tools-base.png")}" alt="" />
        <img src="${asset("img/team/tools-top.png")}" alt="" />
      </div>`;
    }
    const map = { eye: "eye.png", triangle: "triangle.png", flower: "flower.png" };
    return `<div class="team__role-icon"><img src="${asset("img/team/" + map[kind])}" alt="" /></div>`;
  }

  function renderAbout() {
    const lists = aboutTaxonomy
      .map(
        (g) => `
      <div class="about-projects__list">
        <strong>${g.title}</strong>
        ${g.items.map((i) => `<span>${i}</span>`).join("")}
      </div>`
      )
      .join("");

    const roles = team
      .map(
        (r) => `
      <div>
        ${teamIcon(r.icon)}
        ${r.lines.map((l) => `<p class="team__role-text">${l}</p>`).join("")}
      </div>`
      )
      .join("");

    return `
      <div class="site">
        ${nav("about")}
        ${brandHeader()}
        ${heroTriad()}
        <section class="about-projects">
          <hr class="rule" />
          <div class="about-projects__grid">
            <h2 class="about-projects__title">Проекты</h2>
            <div class="about-projects__lists">${lists}</div>
          </div>
        </section>
        ${audienceBlock()}
        <section class="team" aria-label="Команда">
          <hr class="rule" />
          <div class="team__grid" style="margin-top:38px">
            <div>
              <h2 class="team__heading">Команда</h2>
              <p class="team__heading">30 +</p>
            </div>
            <div class="team__roles">${roles}</div>
          </div>
        </section>
        ${footer()}
      </div>`;
  }

  function renderProject(path) {
    const p = projects[path];
    if (!p) return renderHome();

    const gallery = p.gallery
      .map((block) => {
        if (block.type === "full") {
          return `<div class="gallery__full"><img src="${img(block.src)}" alt="" loading="lazy" /></div>`;
        }
        return `<div class="gallery__row">${block.src
          .map((s) => `<img src="${img(s)}" alt="" loading="lazy" />`)
          .join("")}</div>`;
      })
      .join("");

    const related = p.related
      .map((hash, i) => {
        const to = p.relatedHrefs[i] || "/";
        return `
        <a class="related__card" href="${href(to)}">
          <img src="${img(hash)}" alt="" loading="lazy" />
          <p class="related__cta">Смотреть проект →</p>
        </a>`;
      })
      .join("");

    const titleHtml = p.title.replace(/\n/g, "<br />");
    const tags = p.tags.join(" / ");

    return `
      <div class="site">
        ${nav("work")}
        ${brandHeader()}
        <section class="project-hero">
          <div class="project-hero__top">
            <h1 class="project-hero__title">${titleHtml}</h1>
            <div class="project-hero__meta">
              <p class="project-hero__body">${brand.bodyPlaceholder}</p>
              <p class="project-hero__tags">${tags}</p>
            </div>
          </div>
        </section>
        <section class="gallery" aria-label="Галерея">${gallery}</section>
        <section class="related" aria-label="Другие проекты">
          <hr class="rule" />
          <h2 class="related__title">Другие проекты</h2>
          <div class="related__grid">${related}</div>
        </section>
        ${footer()}
      </div>`;
  }

  function render(path) {
    if (standaloneRoutes.has(path)) {
      location.replace(href(path));
      return;
    }
    document.title = brand.title;
    const root = document.getElementById("app");
    if (path === "/about") root.innerHTML = renderAbout();
    else if (projects[path]) root.innerHTML = renderProject(path);
    else {
      root.innerHTML = renderHome();
      import(vishaStripScript);
    }
    window.scrollTo(0, 0);
  }

  function go(path, push) {
    const next = path === "/" ? (BASE ? BASE + "/" : "/") : `${BASE}${path}/`;
    if (push !== false) history.pushState({}, "", next);
    render(path);
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.origin);
    if (url.origin !== location.origin) return;
    const path = normalizePath(url.pathname);
    if (!path.startsWith("/") || standaloneRoutes.has(path)) return;
    e.preventDefault();
    go(path);
  });

  window.addEventListener("popstate", () => {
    render(normalizePath(location.pathname));
  });

  // Support ?p=/about and hash fallbacks from 404.html
  const params = new URLSearchParams(location.search);
  if (params.has("p")) {
    const p = params.get("p");
    history.replaceState({}, "", `${BASE}${p === "/" ? "/" : p + "/"}`);
    render(p);
  } else {
    render(normalizePath(location.pathname));
  }
})();
