{
  const section = document.querySelector(".image-feature");
  const layout = section?.querySelector("[data-about-image]");
  const labels = layout?.querySelector("[data-scroll-labels]");

  if (labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const sectionBounds = section.getBoundingClientRect();
      const layoutBounds = layout.getBoundingClientRect();
      const scrollDistance = sectionBounds.height - layoutBounds.height;
      const progress = scrollDistance > 0
        ? Math.min(1, Math.max(0, -sectionBounds.top / scrollDistance))
        : 0;

      labels.style.setProperty("--feature-label-progress", progress);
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
