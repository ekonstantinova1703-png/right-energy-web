const projectDigitPatterns = [
  "01110 10001 10011 10101 11001 10001 01110",
  "010 110 010 010 010 010 111",
  "01110 10001 00001 00110 01000 10000 11111",
  "11110 00001 00001 01110 00001 00001 11110",
  "00010 00110 01010 10010 11111 00010 00010",
  "11111 10000 10000 11110 00001 00001 11110",
  "01110 10000 10000 11110 10001 10001 01110",
  "11111 00001 00010 00100 01000 01000 01000",
  "01110 10001 10001 01110 10001 10001 01110",
  "01110 10001 10001 01111 00001 00001 01110"
].map((pattern) => pattern.split(" "));

function animateProjectCount(number, reducedMotion) {
  const total = Number(number.getAttribute("aria-label"));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const { width, height } = number.getBoundingClientRect();
  if (!context || !height || !Number.isInteger(total) || total < 1) {
    delete number.dataset.projectMotion;
    return;
  }

  const glyphHeight = 76;
  const scale = height / glyphHeight;
  const viewWidth = width / scale;
  const gap = parseFloat(getComputedStyle(number).columnGap) / scale;
  const rows = [0, 11, 23, 35, 47, 58, 70];
  const narrowColumns = [0, 12, 23];
  const wideColumns = [0, 11, 23, 35, 46];

  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.ceil(width * devicePixelRatio);
  canvas.height = Math.ceil(height * devicePixelRatio);
  context.scale(canvas.width / viewWidth, canvas.height / glyphHeight);
  number.append(canvas);

  let previousValue;
  function draw(value) {
    if (value === previousValue) return;
    previousValue = value;
    context.clearRect(0, 0, viewWidth, glyphHeight);
    let right = viewWidth;

    for (const digit of String(value).split("").reverse()) {
      const columns = digit === "1" ? narrowColumns : wideColumns;
      const left = right - columns.at(-1) - 6;

      projectDigitPatterns[Number(digit)].forEach((row, y) => {
        columns.forEach((column, x) => {
          if (row[x] === "1") context.fillRect(left + column, rows[y], 6, 6);
        });
      });
      right = left - gap;
    }
  }

  const duration = 700;
  const start = performance.now();
  function tick(time) {
    const progress = Math.min(1, Math.max(0, (time - start) / duration));
    if (progress === 1 || reducedMotion.matches || !canvas.isConnected) {
      canvas.remove();
      delete number.dataset.projectMotion;
      return;
    }

    const eased = 1 - 2 ** (-10 * progress);
    draw(Math.round(total * eased));
    requestAnimationFrame(tick);
  }

  draw(0);
  requestAnimationFrame(tick);
}

const reducedProjectMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedProjectMotion.matches && "IntersectionObserver" in window) {
  const elements = document.querySelectorAll(
    ".completed-projects h2, .completed-projects__label, .completed-projects__stat-label, " +
    ".completed-projects__rule, .completed-projects__number, .catalog-categories h2, " +
    ".catalog-categories__divider, .catalog-categories__link, .project-list h2, " +
    ".project-list__divider, .licenses h2, .licenses__divider"
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const element = entry.target;
      observer.unobserve(element);
      element.dataset.projectMotion = "visible";
      if (element.matches(".completed-projects__number")) animateProjectCount(element, reducedProjectMotion);
    }
  });

  for (const element of elements) {
    element.dataset.projectMotion = "waiting";
    observer.observe(element);
  }

  function restoreStaticProjects() {
    if (!reducedProjectMotion.matches) return;

    observer.disconnect();
    for (const element of elements) {
      delete element.dataset.projectMotion;
      element.querySelector("canvas")?.remove();
    }
    reducedProjectMotion.removeEventListener("change", restoreStaticProjects);
  }

  reducedProjectMotion.addEventListener("change", restoreStaticProjects);
}
