{
  const background = document.querySelector(".image-feature__background");
  const labels = document.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const image = background.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      // The background is exactly one viewport tall, so its top reaching
      // the viewport top is the point at which the whole image fits.
      const released = image.top <= 0;
      const startBottom = labels.offsetTop + labels.offsetHeight;
      const travel = Math.max(0, viewportHeight - 20 - startBottom);
      // Cancel the block's scroll movement until the image fills the window.
      const offset = released ? travel : -image.top;

      labels.toggleAttribute("data-image-filled", released);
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
