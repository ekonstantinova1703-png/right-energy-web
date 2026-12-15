const aboutSection = document.querySelector("[data-about]");

if (aboutSection) {
  const heading = aboutSection.querySelector("[data-company-heading]");
  const headingArea = heading.parentElement;
  const reducedAboutMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const narrowAboutViewport = window.matchMedia("(max-width: 900px)");
  let aboutFrame;

  function updateAboutHeading() {
    aboutFrame = undefined;

    if (reducedAboutMotion.matches) {
      heading.style.removeProperty("--about-heading-offset");
      return;
    }

    const section = aboutSection.getBoundingClientRect();
    const start = narrowAboutViewport.matches ? window.innerHeight * 0.5 : 0;
    const progress = Math.min(1, Math.max(0, (start - section.top) / (section.height * 0.4)));
    const distance = Math.max(0,
      headingArea.getBoundingClientRect().height - heading.getBoundingClientRect().height
    );
    heading.style.setProperty("--about-heading-offset", `${distance * progress}px`);
  }

  function requestAboutHeadingUpdate() {
    aboutFrame ??= requestAnimationFrame(updateAboutHeading);
  }

  window.addEventListener("scroll", requestAboutHeadingUpdate, { passive: true });
  window.addEventListener("resize", requestAboutHeadingUpdate);
  reducedAboutMotion.addEventListener("change", requestAboutHeadingUpdate);
  requestAboutHeadingUpdate();
}
