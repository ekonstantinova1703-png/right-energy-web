function animateProjectCount(number, reducedMotion) {
  const total = Number(number.getAttribute("aria-label"));
  if (!Number.isInteger(total) || total < 1) {
    delete number.dataset.projectMotion;
    return;
  }

  const counting = document.createElement("span");
  counting.className = "completed-projects__counting";
  counting.setAttribute("aria-hidden", "true");
  const glyphs = new Map(
    [...number.closest(".completed-projects__values").querySelectorAll("[data-digit]")]
      .map((glyph) => [glyph.dataset.digit, glyph])
  );
  const steps = Array.from({ length: total }, (_, value) => String(value))
    .filter((value) => [...value].every((digit) => glyphs.has(digit)));
  if (!steps.length) {
    delete number.dataset.projectMotion;
    return;
  }
  let currentValue;

  function draw(value) {
    if (value === currentValue) return;
    currentValue = value;
    const digits = [...value].map((digit) => {
      const copy = glyphs.get(digit).cloneNode();
      copy.removeAttribute("data-node-id");
      return copy;
    });
    counting.replaceChildren(...digits);
  }

  draw(steps[0]);
  number.append(counting);

  const duration = 850;
  const start = performance.now();

  function tick(time) {
    const progress = Math.min(1, Math.max(0, (time - start) / duration));
    if (progress === 1 || reducedMotion.matches || !counting.isConnected) {
      counting.remove();
      delete number.dataset.projectMotion;
      return;
    }

    draw(steps[Math.min(steps.length - 1, Math.floor(steps.length * progress))]);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const reducedProjectMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedProjectMotion.matches && "IntersectionObserver" in window) {
  const elements = document.querySelectorAll(
    ".completed-projects__label, .completed-projects__stat-label, " +
    ".completed-projects__rule, .completed-projects__number, .catalog-categories h2, " +
    ".catalog-categories__divider, .project-list h2, " +
    ".project-list__divider, .licenses h2, .licenses__divider, .testimonials__divider, .site-footer__action"
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const element = entry.target;
      observer.unobserve(element);
      element.dataset.projectMotion = "visible";
      if (element.matches(".completed-projects__number")) animateProjectCount(element, reducedProjectMotion);
    }
  });

  for (const element of elements) {
    element.dataset.projectMotion = "waiting";
    observer.observe(element);
  }

  function restoreStaticProjects() {
    if (!reducedProjectMotion.matches) return;

    observer.disconnect();
    for (const element of elements) {
      delete element.dataset.projectMotion;
      element.querySelector(".completed-projects__counting")?.remove();
    }
    reducedProjectMotion.removeEventListener("change", restoreStaticProjects);
  }

  reducedProjectMotion.addEventListener("change", restoreStaticProjects);
}

const categoryRows = document.querySelectorAll(".catalog-categories__row");

if (categoryRows.length) {
  let catalogFrame;
  const easeCatalogMedia = (progress) => {
    const bounded = Math.max(0, Math.min(1, progress));
    return bounded * bounded * (3 - 2 * bounded);
  };

  function updateCatalogMedia() {
    catalogFrame = undefined;

    for (const row of categoryRows) {
      if (reducedProjectMotion.matches) {
        row.style.removeProperty("--category-media-progress");
        row.style.removeProperty("--category-photo-progress");
        continue;
      }

      const { top, height } = row.getBoundingClientRect();
      const start = window.innerHeight * 0.75;
      const distance = Math.min(height, window.innerHeight * 0.9);
      const progress = (start - top) / distance;
      row.style.setProperty("--category-media-progress", easeCatalogMedia(progress / 0.85));
      row.style.setProperty("--category-photo-progress", easeCatalogMedia((progress - 0.16) / 0.84));
    }
  }

  function requestCatalogMediaUpdate() {
    catalogFrame ??= requestAnimationFrame(updateCatalogMedia);
  }

  window.addEventListener("scroll", requestCatalogMediaUpdate, { passive: true });
  window.addEventListener("resize", requestCatalogMediaUpdate);
  reducedProjectMotion.addEventListener("change", requestCatalogMediaUpdate);
  requestCatalogMediaUpdate();
}
