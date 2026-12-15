const projectDividers = document.querySelectorAll(".completed-projects__rule");
const reducedProjectMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (projectDividers.length && !reducedProjectMotion.matches && "IntersectionObserver" in window) {
  const reveals = new Map();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      reveals.get(entry.target)?.play();
      observer.unobserve(entry.target);
    }
  });

  for (const divider of projectDividers) {
    const reveal = divider.querySelector("img").animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      { duration: 750, easing: "ease-out", fill: "both" }
    );
    reveal.pause();
    reveal.currentTime = 0;
    reveal.onfinish = () => {
      reveal.cancel();
      reveals.delete(divider);
    };
    reveals.set(divider, reveal);
    observer.observe(divider);
  }

  reducedProjectMotion.addEventListener("change", (event) => {
    if (!event.matches) return;

    observer.disconnect();
    for (const reveal of reveals.values()) reveal.cancel();
    reveals.clear();
  });
}
