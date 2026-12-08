(() => {
  const icon = document.querySelector("[data-eclipse]");
  const animate = window.RightEnergyMotion?.animate;

  if (!icon || !animate) return;

  const [secondary, primary] = icon.querySelectorAll("[data-eclipse-disc]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Timings and easing come from the two visible disks in the Figma timeline.
  const cycle = { duration: 2, repeat: Infinity };
  const times = [0, 0.175, 0.32, 0.5, 0.645, 0.82, 0.95, 1];
  const turns = [0, 60, 92, 142, 218, 276, 334, 360];
  const scales = [1, 1, 0.76, 0.49, 0.49, 0.76, 1, 1];
  const offsets = [0, 0, 7.75, 19.4, 19.4, 7.75, 0, 0];
  const smooth = [0.42, 0, 0.58, 1];
  const splitEasing = ["linear", smooth, smooth, "linear", smooth, smooth, "linear"];
  let visible = !("IntersectionObserver" in window);
  let animations = [];

  function syncMotion() {
    if (!visible || reducedMotion.matches) {
      for (const animation of animations) animation.cancel();
      animations = [];
    } else if (animations.length === 0) {
      animations = [secondary, primary].flatMap((disk) => {
        const direction = Number(disk.dataset.direction);
        const split = { ...cycle, times, ease: splitEasing };
        return [
          animate(disk, { translate: offsets.map((offset) => `${offset * direction}%`) }, split),
          animate(disk, { rotate: turns.map((turn) => `${turn * -direction}deg`) }, { ...cycle, times, ease: "linear" }),
          animate(disk, { scale: scales }, split),
        ];
      });
      animations.push(animate(secondary, { opacity: [0, 0, 1, 1, 0, 0] }, {
        ...cycle,
        times: [0, 0.175, 0.32, 0.82, 0.95, 1],
        ease: ["linear", smooth, "linear", smooth, "linear"],
      }));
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
