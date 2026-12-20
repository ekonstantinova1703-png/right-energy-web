const imageDividerPanel = document.querySelector(".image-divider__panel");
const imageDividerLogos = imageDividerPanel?.querySelector(".image-divider__logos");

if (imageDividerPanel && imageDividerLogos) {
  const reducedImageDividerMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame;

  function updateImageDivider() {
    frame = undefined;
    if (reducedImageDividerMotion.matches) return;

    const bounds = imageDividerPanel.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
    const logoExitStart = Math.max(110, imageDividerLogos.offsetHeight * 1.35);
    const logoExitEnd = 18;
    const logoExit = Math.min(1, Math.max(0,
      (logoExitStart - bounds.bottom) / (logoExitStart - logoExitEnd)
    ));
    const logoDrop = bounds.height - imageDividerLogos.offsetTop + 1;
    const entrance = 1 - (1 - Math.min(1, progress / 0.5)) ** 2;
    const exitOpacity = Math.min(1, (1 - progress) / 0.3);
    const titleEntrance = Math.min(1, Math.max(0, (progress - 0.2) / 0.3));
    const titleVisible = 1 - (1 - titleEntrance) ** 2;
    const titleScroll = Math.min(1, Math.max(0, -bounds.top / (bounds.height * 0.15)));
    imageDividerPanel.style.setProperty("--image-divider-scale", 0.8 + 0.2 * entrance);
    imageDividerPanel.style.setProperty("--image-divider-inset", `${20 * (1 - entrance)}%`);
    imageDividerPanel.style.setProperty("--image-divider-entrance-opacity", entrance);
    imageDividerPanel.style.setProperty("--image-divider-background-opacity", 1);
    imageDividerPanel.style.setProperty("--image-divider-title-opacity", titleVisible * exitOpacity ** 2);
    imageDividerPanel.style.setProperty("--image-divider-title-scale", 1 - titleScroll * 0.2);
    imageDividerPanel.style.setProperty("--image-divider-title-offset", `${25 * (1 - titleVisible)}px`);
    imageDividerPanel.style.setProperty("--image-divider-logo-exit", logoExit);
    imageDividerPanel.style.setProperty("--image-divider-logo-drop", `${logoDrop * logoExit}px`);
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
