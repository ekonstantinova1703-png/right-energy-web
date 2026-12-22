{
  const section = document.querySelector(".image-feature");
  const layout = section?.querySelector("[data-about-image]");
  const background = layout?.querySelector(".image-feature__background");
  const labels = layout?.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const sectionBounds = section.getBoundingClientRect();
      const layoutBounds = layout.getBoundingClientRect();
      const image = background.getBoundingClientRect();
      const scrollDistance = sectionBounds.height - layoutBounds.height;
      const progress = scrollDistance > 0
        ? Math.min(1, Math.max(0, -sectionBounds.top / scrollDistance))
        : 0;
      const startBottom = labels.offsetTop + labels.offsetHeight;
      const travel = Math.max(0, image.height - 20 - startBottom);
      const offset = image.top > 0 ? -image.top : travel * progress;

      labels.style.setProperty("--feature-label-offset", `${offset}px`);
      labels.style.setProperty("--feature-label-opacity", 0.3 + 0.7 * progress);
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(updateLabels);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
  }
}
