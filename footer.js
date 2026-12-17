const footer = document.querySelector(".site-footer");
const footerAction = footer.querySelector(".site-footer__action");
const footerHome = footer.querySelector("[data-footer-reload]");
const upsDialog = document.querySelector(".ups-dialog");
const upsForm = upsDialog.querySelector(".ups-dialog__form");
const upsStatus = upsForm.querySelector("[role='status']");

footerAction.addEventListener("click", () => upsDialog.showModal());

footerHome.addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const home = new URL(footerHome.href);
  if (home.pathname !== window.location.pathname) return;
  event.preventDefault();
  history.replaceState(history.state, "", home);
  window.scrollTo({ top: 0, behavior: "instant" });
  window.location.reload();
});

const reducedFooterMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let footerFrame;

function updateFooterPosition() {
  footerFrame = undefined;
  if (reducedFooterMotion.matches) {
    footer.style.removeProperty("--footer-offset");
    return;
  }
  const { top, height } = footer.getBoundingClientRect();
  const distance = Math.min(window.innerHeight, height);
  const progress = Math.max(0, Math.min(1, (window.innerHeight - top) / distance));
  footer.style.setProperty("--footer-offset", `${-50 * (1 - progress)}%`);
}

function scheduleFooterPosition() {
  footerFrame ??= requestAnimationFrame(updateFooterPosition);
}

window.addEventListener("scroll", scheduleFooterPosition, { passive: true });
window.addEventListener("resize", scheduleFooterPosition);
reducedFooterMotion.addEventListener("change", scheduleFooterPosition);
scheduleFooterPosition();

upsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  upsStatus.textContent = "Поля заполнены. Данные не отправлены.";
});

upsForm.addEventListener("input", () => {
  upsStatus.textContent = "";
});
