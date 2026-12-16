const aboutImage = document.querySelector("[data-about-image]");

if (aboutImage) {
  const labels = aboutImage.querySelector("[data-scroll-labels]");
  const reducedLabelMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let labelFrame;

  function updateImageLabels() {
    labelFrame = undefined;

    if (reducedLabelMotion.matches) {
      labels.style.removeProperty("--feature-label-offset");
      labels.style.removeProperty("--feature-label-dissolve");
      return;
    }

    const section = aboutImage.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const end = viewportHeight - section.height;
    const start = Math.max(viewportHeight * 0.55, end + section.height * 0.55);
    const progress = Math.min(1, Math.max(0, (start - section.top) / (start - end)));
    const distance = Math.max(0, section.height - labels.offsetTop - labels.offsetHeight);
    const dissolveStart = 0.8;
    const dissolve = Math.max(0, (progress - dissolveStart) / (1 - dissolveStart));
    const easedDissolve = dissolve * dissolve * (3 - 2 * dissolve);

    labels.style.setProperty("--feature-label-offset", `${distance * progress}px`);
    labels.style.setProperty("--feature-label-dissolve", easedDissolve);
  }

  function requestImageLabelsUpdate() {
    labelFrame ??= requestAnimationFrame(updateImageLabels);
  }

  window.addEventListener("scroll", requestImageLabelsUpdate, { passive: true });
  window.addEventListener("resize", requestImageLabelsUpdate);
  reducedLabelMotion.addEventListener("change", requestImageLabelsUpdate);
  requestImageLabelsUpdate();
}
