{
  const background = document.querySelector(".image-feature__background");
  const labels = document.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const image = background.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      const filled = image.top <= 0 && image.bottom >= viewportHeight - 1;
      const entering = image.top > 0 && image.top < viewportHeight;
      const visibleBottom = Math.min(image.bottom, viewportHeight);
      const naturalBottom = image.top + labels.offsetTop + labels.offsetHeight;
      const offset = entering ? Math.max(0, visibleBottom - 30 - naturalBottom) : 0;

      labels.toggleAttribute("data-image-filled", filled);
      labels.style.setProperty("--feature-label-offset", `${offset}px`);
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(updateLabels);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
  }
}
