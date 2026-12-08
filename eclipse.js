(() => {
  const icon = document.querySelector("[data-eclipse]");
  const { gsap, CustomEase } = window;
  if (!icon || !gsap || !CustomEase) return;

  const [secondary, primary] = icon.querySelectorAll("[data-eclipse-disc]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  gsap.registerPlugin(CustomEase);
  const smooth = CustomEase.create("eclipse-split", "0.42,0,0.58,1");

  // The disk positions and rotations use the original two-second Figma timeline.
  const times = [0, 0.35, 0.64, 1, 1.29, 1.64, 1.9, 2];
  const turns = [0, 60, 92, 142, 218, 276, 334, 360];
  const scales = [1, 1, 0.76, 0.49, 0.49, 0.76, 1, 1];
  const offsets = [0, 0, 7.75, 19.4, 19.4, 7.75, 0, 0];
  const splitEasing = ["none", smooth, smooth, "none", smooth, smooth, "none"];
  const timeline = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "none" } });

  for (const disk of [secondary, primary]) {
    const direction = Number(disk.dataset.direction);
    timeline.set(disk, { xPercent: 0, rotation: 0, scale: 1 }, 0);

    for (let frame = 1; frame < times.length; frame++) {
      const start = times[frame - 1];
      const duration = times[frame] - start;
      timeline.to(disk, { duration, rotation: turns[frame] * -direction }, start);
      timeline.to(disk, {
        duration,
        xPercent: offsets[frame] * direction,
        scale: scales[frame],
        ease: splitEasing[frame - 1],
      }, start);
    }
  }

  timeline.set(secondary, { opacity: 0 }, 0)
    .to(secondary, { duration: 0.29, opacity: 1, ease: smooth }, 0.35)
    .to(secondary, { duration: 0.26, opacity: 0, ease: smooth }, 1.64);

  const scattering = icon.querySelectorAll(".eclipse__scatter");
  timeline.set(scattering, { opacity: 0.82 }, 0)
    .to(scattering, { duration: 0.28, opacity: 0.68, ease: smooth }, 0)
    .to(scattering, { duration: 0.38, opacity: 1, ease: smooth }, 0.28)
    .to(scattering, { duration: 0.38, opacity: 0.76, ease: smooth }, 0.66)
    .to(scattering, { duration: 0.54, opacity: 1, ease: smooth }, 1.04)
    .to(scattering, { duration: 0.42, opacity: 0.82, ease: smooth }, 1.58);

  let visible = !("IntersectionObserver" in window);

  function syncMotion() {
    if (!visible || reducedMotion.matches) {
      timeline.pause(0);
    } else {
      timeline.play();
    }
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    }).observe(icon);
  }
  reducedMotion.addEventListener("change", syncMotion);
  syncMotion();
})();
