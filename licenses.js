const licenses = document.querySelector("[data-licenses]");

if (licenses) {
  const cards = licenses.querySelector("[data-license-cards]");
  const previous = licenses.querySelector("[data-license-previous]");
  const next = licenses.querySelector("[data-license-next]");
  const reducedLicenseMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scrollTarget;
  let cardAnimations = [];

  function updateLicenseControls() {
    if (scrollTarget !== undefined && Math.abs(cards.scrollLeft - scrollTarget) <= 1) {
      scrollTarget = undefined;
    }

    const position = scrollTarget ?? cards.scrollLeft;
    previous.disabled = position <= 1;
    next.disabled = position >= cards.scrollWidth - cards.clientWidth - 1;
  }

  function resetLicenseTarget() {
    scrollTarget = undefined;
    updateLicenseControls();
  }

  function cancelLicenseMotion() {
    for (const animation of cardAnimations) animation.cancel();
    cardAnimations = [];
  }

  function animateLicenseCards(positions, from, to, direction) {
    cancelLicenseMotion();
    if (reducedLicenseMotion.matches) return;

    const visibleStart = Math.min(from, to);
    const visibleEnd = Math.max(from, to) + cards.clientWidth;
    const moving = Array.from(cards.children).filter((card, index) =>
      positions[index] + card.offsetWidth > visibleStart && positions[index] < visibleEnd
    );
    if (direction < 0) moving.reverse();

    cardAnimations = moving.map((card, index) => {
      const shift = direction * Math.min(42, card.offsetWidth * (0.05 + index * 0.02));
      return card.firstElementChild.animate([
        { transform: "translateX(0)", easing: "ease-out" },
        { transform: `translateX(${shift}px)`, offset: 0.24, easing: "cubic-bezier(.15, .8, .25, 1)" },
        { transform: "translateX(0)" }
      ], { duration: 540, delay: index * 35 });
    });
  }

  function moveLicenseCard(direction) {
    const from = scrollTarget ?? cards.scrollLeft;
    const start = cards.firstElementChild.getBoundingClientRect().left;
    const positions = Array.from(cards.children, (card) => card.getBoundingClientRect().left - start);
    const offset = direction > 0
      ? positions.find((value) => value > from + 1)
      : positions.findLast((value) => value < from - 1);

    if (offset === undefined) return;

    const destination = Math.min(offset, cards.scrollWidth - cards.clientWidth);
    scrollTarget = destination;
    animateLicenseCards(positions, from, destination, direction);
    cards.scrollTo({ left: destination, behavior: reducedLicenseMotion.matches ? "instant" : "smooth" });
    updateLicenseControls();
  }

  previous.addEventListener("click", () => moveLicenseCard(-1));
  next.addEventListener("click", () => moveLicenseCard(1));
  cards.addEventListener("scroll", updateLicenseControls, { passive: true });
  cards.addEventListener("scrollend", resetLicenseTarget);
  cards.addEventListener("pointerdown", resetLicenseTarget, { passive: true });
  cards.addEventListener("wheel", resetLicenseTarget, { passive: true });
  window.addEventListener("resize", resetLicenseTarget);
  reducedLicenseMotion.addEventListener("change", cancelLicenseMotion);
  updateLicenseControls();
}
