function getHeadingLines(heading) {
  const range = document.createRange();
  const lines = [];
  let lineTop;

  for (const node of heading.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;

    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const { top } = range.getBoundingClientRect();

      if (top !== lineTop) {
        lines.push([]);
        lineTop = top;
      }
      lines.at(-1).push(word[0]);
    }
  }

  return lines.map((words) => words.join(" "));
}

function revealCompanyHeading(heading) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const originalContent = [...heading.childNodes];
  let isAnimating = false;

  function finish() {
    observer.disconnect();
    heading.classList.remove("is-awaiting-reveal");
    if (isAnimating) heading.replaceChildren(...originalContent);
    isAnimating = false;
    reducedMotion.removeEventListener("change", finish);
    window.removeEventListener("resize", finish);
  }

  const observer = new IntersectionObserver(async ([entry]) => {
    if (entry.intersectionRatio < 0.2) return;
    observer.disconnect();
    await document.fonts.ready;
    if (!heading.classList.contains("is-awaiting-reveal")) return;

    const textLines = getHeadingLines(heading);
    if (!textLines.length) {
      finish();
      return;
    }

    const content = document.createDocumentFragment();
    const lineElements = textLines.map((text, index) => {
      const line = document.createElement("span");
      line.className = "about__heading-line";
      line.style.setProperty("--heading-line-delay", `${index * 50}ms`);
      line.textContent = text;
      if (index) content.append(document.createElement("br"));
      content.append(line);
      return line;
    });

    lineElements.at(-1).addEventListener("animationend", finish, { once: true });
    isAnimating = true;
    window.addEventListener("resize", finish);
    heading.replaceChildren(content);
    heading.classList.remove("is-awaiting-reveal");
  }, { threshold: 0.2 });

  reducedMotion.addEventListener("change", finish);
  heading.classList.add("is-awaiting-reveal");
  observer.observe(heading);
}

const companyHeading = document.querySelector("[data-company-heading]");
if (companyHeading) revealCompanyHeading(companyHeading);
