const licenses = document.querySelector("[data-licenses]");

if (licenses) {
  const cards = licenses.querySelector("[data-license-cards]");
  const previous = licenses.querySelector("[data-license-previous]");
  const next = licenses.querySelector("[data-license-next]");
  const reducedLicenseMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const surfaces = Array.from(cards.children, (card) => ({
    element: card.firstElementChild,
    position: 0,
    lag: 0.02
  }));
  let target;
  let position = 0;
  let velocity = 0;
  let frame;
  let lastTime;

  function updateLicenseControls() {
    const current = target ?? cards.scrollLeft;
    previous.disabled = current <= 1;
    next.disabled = current >= cards.scrollWidth - cards.clientWidth - 1;
  }

  function stopLicenseMotion() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    target = undefined;
    lastTime = undefined;
    velocity = 0;
    delete cards.dataset.licenseMoving;
    for (const surface of surfaces) surface.element.style.removeProperty("transform");
    updateLicenseControls();
  }

  function finishLicenseMotion() {
    if (target !== undefined) cards.scrollLeft = target;
    stopLicenseMotion();
  }

  function animateLicenseMotion(time) {
    const elapsed = lastTime === undefined ? 1 / 60 : Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;

    // Critical damping keeps the track moving continuously even when an arrow is pressed again.
    const response = 8.5;
    const distance = position - target;
    const change = (velocity + response * distance) * elapsed;
    const decay = Math.exp(-response * elapsed);
    position = target + (distance + change) * decay;
    velocity = (velocity - response * change) * decay;
    cards.scrollLeft = position;
    const scrollPosition = cards.scrollLeft;

    for (const surface of surfaces) {
      surface.position += (position - surface.position) * -Math.expm1(-elapsed / surface.lag);
      surface.element.style.transform = `translateX(${scrollPosition - surface.position}px)`;
    }

    const settled = Math.abs(position - target) < 0.5 && Math.abs(velocity) < 4;
    if (settled) finishLicenseMotion();
    else frame = requestAnimationFrame(animateLicenseMotion);
  }

  function moveLicenseCard(direction) {
    const from = target ?? cards.scrollLeft;
    const start = cards.firstElementChild.getBoundingClientRect().left;
    const positions = Array.from(cards.children, (card) => card.getBoundingClientRect().left - start);
    const offset = direction > 0
      ? positions.find((value) => value > from + 1)
      : positions.findLast((value) => value < from - 1);

    if (offset === undefined) return;

    target = Math.min(offset, cards.scrollWidth - cards.clientWidth);
    if (reducedLicenseMotion.matches) {
      finishLicenseMotion();
      return;
    }

    if (frame === undefined) {
      position = cards.scrollLeft;
      for (const surface of surfaces) surface.position = position;
      cards.dataset.licenseMoving = "";
      frame = requestAnimationFrame(animateLicenseMotion);
    }

    const edge = direction > 0 ? position : position + cards.clientWidth - 1;
    const first = positions.findLastIndex((value) => value <= edge);
    surfaces.forEach((surface, index) => {
      const order = Math.min(4, Math.max(0, (index - first) * direction));
      surface.lag = 0.015 + 0.006 * order;
    });
    updateLicenseControls();
  }

  previous.addEventListener("click", () => moveLicenseCard(-1));
  next.addEventListener("click", () => moveLicenseCard(1));
  cards.addEventListener("scroll", updateLicenseControls, { passive: true });
  cards.addEventListener("pointerdown", stopLicenseMotion, { passive: true });
  cards.addEventListener("wheel", stopLicenseMotion, { passive: true });
  window.addEventListener("resize", stopLicenseMotion);
  reducedLicenseMotion.addEventListener("change", finishLicenseMotion);
  updateLicenseControls();
}
