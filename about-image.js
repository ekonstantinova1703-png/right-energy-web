{
  const background = document.querySelector(".image-feature__background");
  const labels = document.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const image = background.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      const visibleBottom = Math.min(image.bottom, viewportHeight);
      const naturalBottom = image.top + labels.offsetTop + labels.offsetHeight;
      const offset = Math.max(0, visibleBottom - 20 - naturalBottom);
      const atEnd = offset > 0 && image.bottom <= viewportHeight;

      labels.toggleAttribute("data-image-labels-at-end", atEnd);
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
