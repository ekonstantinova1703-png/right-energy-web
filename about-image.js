{
  const background = document.querySelector(".image-feature__background");
  const labels = document.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const image = background.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      const endBottom = image.top + labels.offsetTop + labels.offsetHeight;
      const offset = Math.min(0, viewportHeight - endBottom);

      labels.toggleAttribute("data-image-labels-at-end", offset === 0);
      labels.style.setProperty("--feature-label-offset", `${offset}px`);
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(updateLabels);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    new ResizeObserver(scheduleUpdate).observe(labels);
    scheduleUpdate();
  }
}
