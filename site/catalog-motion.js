function revealCatalogIntro(feature, reducedMotion) {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const elements = feature.querySelectorAll("h2, .catalog-feature__link");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.dataset.catalogEntrance = "visible";
      observer.unobserve(entry.target);
    }
  });

  for (const element of elements) {
    element.dataset.catalogEntrance = "waiting";
    observer.observe(element);
  }

  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;

    observer.disconnect();
    for (const element of elements) delete element.dataset.catalogEntrance;
  });
}

function moveCatalogThumbnails(slides, viewport, reducedMotion) {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const thumbnails = slides[0].parentElement;
  const intro = viewport.closest(".catalog-feature__layout").querySelector(".catalog-feature__intro");
  const animations = [];
  let offsets;
  thumbnails.dataset.catalogStacking = "";

  function placeStack() {
    const preview = viewport.getBoundingClientRect();
    const track = viewport.querySelector(".catalog-slider__progress-track");
    const stackLeft = intro.getBoundingClientRect().left;
    const stackBottom = preview.bottom - (stackLeft >= preview.left ? track.offsetHeight : 0);
    for (const slide of slides) slide.style.removeProperty("transform");

    offsets = slides.map((slide, index) => {
      const box = slide.getBoundingClientRect();
      const x = stackLeft - box.left;
      const y = stackBottom - box.height - box.top;
      slide.style.transform = `translate(${x}px, ${y}px)`;
      slide.style.zIndex = slides.length - index;
      return { x, y };
    });
  }

  function finish() {
    observer.disconnect();
    for (const animation of animations) animation.cancel();
    for (const slide of slides) {
      slide.style.removeProperty("transform");
      slide.style.removeProperty("z-index");
    }
    delete thumbnails.dataset.catalogStacking;
    window.removeEventListener("resize", onResize);
    thumbnails.removeEventListener("focusin", onFocus);
    reducedMotion.removeEventListener("change", finish);
  }

  function onResize() {
    if (animations.length) finish();
    else placeStack();
  }

  function onFocus(event) {
    if (event.target.matches(":focus-visible")) finish();
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.3) return;

    observer.disconnect();
    offsets.forEach(({ x, y }, index) => {
      const keyframes = Array.from({ length: 17 }, (_, step) => {
        const time = step / 16;
        const rest = 1 - time;
        const start = rest ** 3;
        const early = 3 * rest ** 2 * time;
        const late = 3 * rest * time ** 2;
        const left = x * (start + early * .84 + late * .04);
        const top = y * (start + early * .25 + late * .32);
        return { transform: `translate(${left}px, ${top}px)` };
      });
      animations.push(slides[index].animate(keyframes, {
        duration: 1050,
        delay: index * 110,
        easing: "cubic-bezier(.22, 1, .36, 1)",
        fill: "both"
      }));
    });
    animations.at(-1).onfinish = finish;
  }, { threshold: 0.3 });

  placeStack();
  observer.observe(slides[0]);
  window.addEventListener("resize", onResize);
  thumbnails.addEventListener("focusin", onFocus);
  reducedMotion.addEventListener("change", finish);
}

function scaleCatalogOnScroll(carousel, viewport, reducedMotion) {
  let frame;
  let previousProgress;

  function update() {
    frame = undefined;
    const height = viewport.offsetHeight;
    const top = carousel.getBoundingClientRect().top;
    const progress = reducedMotion.matches || !height ? 0 : Math.min(1, Math.max(0, -top / height));
    if (progress === previousProgress) return;

    previousProgress = progress;
    const offset = 0.2;
    const duration = 1 - offset;
    const frameProgress = Math.min(1, progress / duration);
    const thumbnailsProgress = Math.max(0, (progress - offset) / duration);
    carousel.style.setProperty("--catalog-frame-scale", 1 - 0.2 * frameProgress);
    carousel.style.setProperty("--catalog-thumbnails-scale", 1 - 0.2 * thumbnailsProgress);
  }

  function scheduleUpdate() {
    frame ??= requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  reducedMotion.addEventListener("change", scheduleUpdate);
  scheduleUpdate();
}

function createCatalogBlinds(viewport, frames, reducedMotion) {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const mask = document.createElementNS(svgNamespace, "svg");
  const clip = document.createElementNS(svgNamespace, "clipPath");
  const stripCount = 24;
  const stripHeight = 1 / stripCount;
  const stripDuration = 700;
  const stripDelay = 14;
  let animationFrame;
  let incoming;
  let outgoing;

  mask.classList.add("catalog-slider__mask");
  mask.setAttribute("aria-hidden", "true");
  clip.id = "catalog-blinds";
  clip.setAttribute("clipPathUnits", "objectBoundingBox");
  const strips = Array.from({ length: stripCount }, () => {
    const rect = document.createElementNS(svgNamespace, "rect");
    rect.setAttribute("width", "1");
    clip.append(rect);
    return rect;
  });
  mask.append(clip);
  viewport.append(mask);

  function finish() {
    cancelAnimationFrame(animationFrame);
    incoming?.style.removeProperty("clip-path");
    outgoing?.classList.remove("is-outgoing");
    incoming = outgoing = undefined;
  }

  function draw(elapsed) {
    strips.forEach((rect, index) => {
      const progress = Math.min(1, Math.max(0, (elapsed - index * stripDelay) / stripDuration));
      const height = (stripHeight + 0.001) * (1 - (1 - progress) ** 3);
      const center = 1 - (index + 0.5) * stripHeight;
      rect.setAttribute("height", height);
      rect.setAttribute("y", center - height / 2);
    });
  }

  reducedMotion.addEventListener("change", finish);
  return (index, previousIndex) => {
    finish();
    if (reducedMotion.matches) return;

    incoming = frames[index];
    outgoing = frames[previousIndex];
    outgoing.classList.add("is-outgoing");
    draw(0);
    incoming.style.clipPath = "url(#catalog-blinds)";

    const start = performance.now();
    const duration = stripDuration + (stripCount - 1) * stripDelay;
    function tick(time) {
      const elapsed = time - start;
      if (elapsed >= duration) {
        finish();
        return;
      }

      draw(elapsed);
      animationFrame = requestAnimationFrame(tick);
    }
    animationFrame = requestAnimationFrame(tick);
  };
}

const catalogCarousel = document.querySelector("[data-catalog-carousel]");
if (catalogCarousel) {
  const slides = [...catalogCarousel.querySelectorAll("[data-catalog-slide]")];
  const frames = catalogCarousel.querySelectorAll("[data-catalog-frame]");
  const viewport = catalogCarousel.querySelector(".catalog-slider__viewport");
  const progressBar = viewport.querySelector(".catalog-slider__progress");
  const reducedCatalogMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  revealCatalogIntro(catalogCarousel.closest(".catalog-feature"), reducedCatalogMotion);
  moveCatalogThumbnails(slides, viewport, reducedCatalogMotion);
  scaleCatalogOnScroll(catalogCarousel, viewport, reducedCatalogMotion);
  startCarousel(slides, frames, () => progressBar, viewport, createCatalogBlinds(viewport, frames, reducedCatalogMotion));
}
