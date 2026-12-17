const aboutImage = document.querySelector("[data-about-image]");

if (aboutImage) {
  const labels = aboutImage.querySelector("[data-scroll-labels]");
  const reducedLabelMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let labelFrame;

  function updateImageLabels() {
    labelFrame = undefined;

    if (reducedLabelMotion.matches) {
      labels.style.removeProperty("--feature-label-progress");
      labels.style.removeProperty("--feature-label-opacity");
      labels.removeAttribute("data-scroll-end");
      return;
    }

    const section = aboutImage.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const end = viewportHeight - section.height;
    const start = Math.max(viewportHeight * 0.55, end + section.height * 0.55);
    const progress = Math.min(1, Math.max(0, (start - section.top) / (start - end)));
    const darken = Math.max(0, (progress - 0.9) / 0.1);
    const easedDarken = darken * darken * (3 - 2 * darken);

    labels.style.setProperty("--feature-label-progress", progress);
    labels.style.setProperty("--feature-label-opacity", 0.3 + 0.7 * easedDarken);
    labels.toggleAttribute("data-scroll-end", progress === 1);
  }

  function requestImageLabelsUpdate() {
    labelFrame ??= requestAnimationFrame(updateImageLabels);
  }

  window.addEventListener("scroll", requestImageLabelsUpdate, { passive: true });
  window.addEventListener("resize", requestImageLabelsUpdate);
  reducedLabelMotion.addEventListener("change", requestImageLabelsUpdate);
  requestImageLabelsUpdate();
}
