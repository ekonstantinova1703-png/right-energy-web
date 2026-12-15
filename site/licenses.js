const licenses = document.querySelector("[data-licenses]");

if (licenses) {
  const cards = licenses.querySelector("[data-license-cards]");
  const previous = licenses.querySelector("[data-license-previous]");
  const next = licenses.querySelector("[data-license-next]");
  const reducedLicenseMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function updateLicenseControls() {
    previous.disabled = cards.scrollLeft <= 1;
    next.disabled = cards.scrollLeft >= cards.scrollWidth - cards.clientWidth - 1;
  }

  function moveLicenseCard(direction) {
    const left = cards.getBoundingClientRect().left;
    const offsets = Array.from(cards.children, (card) => card.getBoundingClientRect().left - left);
    const offset = direction > 0
      ? offsets.find((value) => value > 1)
      : offsets.findLast((value) => value < -1);

    if (offset !== undefined) {
      cards.scrollBy({ left: offset, behavior: reducedLicenseMotion.matches ? "instant" : "smooth" });
    }
  }

  previous.addEventListener("click", () => moveLicenseCard(-1));
  next.addEventListener("click", () => moveLicenseCard(1));
  cards.addEventListener("scroll", updateLicenseControls, { passive: true });
  window.addEventListener("resize", updateLicenseControls);
  updateLicenseControls();
}
