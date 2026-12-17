const imageDividerPanel = document.querySelector(".image-divider__panel");

if (imageDividerPanel) {
  const reducedImageDividerMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let previousProgress;

  function updateImageDivider() {
    frame = undefined;
    if (reducedImageDividerMotion.matches) return;

    const bounds = imageDividerPanel.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
    if (progress === previousProgress) return;

    previousProgress = progress;
    const entrance = 1 - (1 - Math.min(1, progress / 0.5)) ** 2;
    const exit = Math.max(0, (progress - 0.7) / 0.3);
    const visible = entrance * (1 - exit);
    const titleEntrance = Math.min(1, Math.max(0, (progress - 0.2) / 0.3));
    const titleVisible = 1 - (1 - titleEntrance) ** 2;

    imageDividerPanel.style.setProperty("--image-divider-scale", 0.8 + 0.2 * entrance - 0.1 * exit);
    imageDividerPanel.style.setProperty("--image-divider-inset", `${20 * (1 - visible)}%`);
    imageDividerPanel.style.setProperty("--image-divider-opacity", visible);
    imageDividerPanel.style.setProperty("--image-divider-title-opacity", titleVisible * (1 - exit));
    imageDividerPanel.style.setProperty("--image-divider-title-offset", `${25 * (1 - titleVisible)}px`);
    imageDividerPanel.dataset.imageMotion = "";
  }

  function scheduleImageDividerUpdate() {
    frame ??= requestAnimationFrame(updateImageDivider);
  }

  window.addEventListener("scroll", scheduleImageDividerUpdate, { passive: true });
  window.addEventListener("resize", scheduleImageDividerUpdate);
  reducedImageDividerMotion.addEventListener("change", scheduleImageDividerUpdate);
  scheduleImageDividerUpdate();
}
