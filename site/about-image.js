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
      // Keep the text pinned at its initial position while the placeholder
      // grows into the viewport. Once it covers the viewport, let it scroll.
      const offset = filled ? 0 : Math.max(0, viewportHeight - 20 - (image.top + labels.offsetTop + labels.offsetHeight));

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
