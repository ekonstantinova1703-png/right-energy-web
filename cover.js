function startCarousel(slides, frames, progressForSlide, viewport) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slideDuration = 6000;
  let visible = !viewport;
  let activeIndex = 0;
  let progress;

  function syncPlayback() {
    if (document.hidden || !visible) progress?.pause();
    else progress?.play();
  }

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

    const progressElement = progressForSlide?.(slides[index]);
    progress = (progressElement ?? viewport).animate(
      progressElement ? [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }] : [],
      { duration: slideDuration, fill: "forwards" }
    );
    progress.onfinish = () => showSlide((index + 1) % slides.length);
    syncPlayback();
  }

  slides.forEach((slide, index) => {
    slide.addEventListener("click", () => showSlide(index));
  });
  reducedMotion.addEventListener("change", () => showSlide(activeIndex));
  document.addEventListener("visibilitychange", syncPlayback);
  if (viewport) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
      });
      observer.observe(viewport);
    } else {
      visible = true;
    }
  }
  showSlide(0);
}

function startCoverParallax(cover) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let previousOffset;
  let previousProgress;

  function update() {
    frame = undefined;
    const bounds = cover.getBoundingClientRect();
    const distance = Math.min(bounds.height, Math.max(0, -bounds.top));
    const offset = reducedMotion.matches ? 0 : distance * 0.4;
    const progress = reducedMotion.matches || !bounds.height ? 0 : distance / bounds.height;

    if (offset !== previousOffset) {
      cover.style.setProperty("--hero-parallax-offset", `${offset}px`);
      previousOffset = offset;
    }
    if (progress !== previousProgress) {
      cover.style.setProperty("--hero-title-scale", 1 - progress * 0.2);
      previousProgress = progress;
    }
  }

  function scheduleUpdate() {
    frame ??= requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  reducedMotion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
}

const cover = document.querySelector("[data-cover]");
if (cover) {
  startCoverParallax(cover);
  startCarousel(
    cover.querySelectorAll("[data-cover-slide]"),
    cover.querySelectorAll("[data-cover-frame]"),
    (slide) => slide.querySelector(".hero__slide-progress")
  );
}

const catalogCarousel = document.querySelector("[data-catalog-carousel]");
if (catalogCarousel) {
  const progressBar = catalogCarousel.querySelector(".catalog-slider__progress");
  startCarousel(
    catalogCarousel.querySelectorAll("[data-catalog-slide]"),
    catalogCarousel.querySelectorAll("[data-catalog-frame]"),
    () => progressBar,
    catalogCarousel.querySelector(".catalog-slider__viewport")
  );
}

const testimonialCarousel = document.querySelector("[data-testimonial-carousel]");
if (testimonialCarousel) {
  startCarousel(
    testimonialCarousel.querySelectorAll("[data-testimonial-slide]"),
    testimonialCarousel.querySelectorAll("[data-testimonial-frame]"),
    null,
    testimonialCarousel.querySelector(".testimonials__viewport")
  );
}
