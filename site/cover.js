const cover = document.querySelector("[data-cover]");

if (cover) {
  const slides = Array.from(cover.querySelectorAll("[data-cover-slide]"));
  const frames = Array.from(cover.querySelectorAll("[data-cover-frame]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slideDuration = 6000;
  let activeIndex = 0;
  let progress;

  function showSlide(index) {
    progress?.cancel();
    progress = undefined;
    activeIndex = index;

    slides.forEach((slide, position) => {
      if (position === index) {
        slide.setAttribute("aria-current", "true");
      } else {
        slide.removeAttribute("aria-current");
      }
      frames[position].classList.toggle("is-current", position === index);
    });

    if (reducedMotion.matches) return;

    progress = slides[index].querySelector(".hero__slide-progress").animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: slideDuration, fill: "forwards" }
    );
    progress.onfinish = () => showSlide((index + 1) % slides.length);
    if (document.hidden) progress.pause();
  }

  slides.forEach((slide, index) => {
    slide.addEventListener("click", () => showSlide(index));
  });
  reducedMotion.addEventListener("change", () => showSlide(activeIndex));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) progress?.pause();
    else progress?.play();
  });
  showSlide(0);
}
