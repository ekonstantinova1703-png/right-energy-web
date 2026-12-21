{
  const background = document.querySelector(".image-feature__background");
  const labels = document.querySelector("[data-scroll-labels]");

  if (background && labels) {
    let frame;

    function updateLabels() {
      frame = undefined;

      const image = background.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      // The background is at least one viewport tall. Keep the handoff
      // active after its top reaches the top of the viewport.
      const released = image.top <= 0;
      const naturalBottom = image.top + labels.offsetTop + labels.offsetHeight;
      const offset = released ? 0 : Math.max(0, viewportHeight - 20 - naturalBottom);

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
