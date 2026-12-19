const siteHeader = document.querySelector(".site-header");
const hero = document.querySelector("[data-cover]");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const catalog = navigation.querySelector(".navigation__catalog");
const catalogToggle = catalog.querySelector(".navigation__catalog-toggle");
const catalogLinks = document.getElementById("header-catalog");
const mobileViewport = window.matchMedia("(max-width: 900px)");
const dialog = document.querySelector(".preview-dialog");
const dialogTitle = dialog.querySelector("#preview-title");
let catalogHovered = false;
let headerFrame;

function setCatalogOpen(open) {
  catalogToggle.setAttribute("aria-expanded", String(open));
  catalogLinks.hidden = !open;
}

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  navigation.hidden = mobileViewport.matches && !open;
  if (!open) setCatalogOpen(false);
}

function syncMenu() {
  catalogHovered = false;
  menuToggle.hidden = !mobileViewport.matches;
  setMenuOpen(false);
}

function updateHeaderBackdrop() {
  headerFrame = undefined;
  siteHeader.toggleAttribute(
    "data-over-page",
    hero.getBoundingClientRect().bottom <= siteHeader.getBoundingClientRect().bottom + 8
  );
}

function scheduleHeaderBackdrop() {
  headerFrame ??= requestAnimationFrame(updateHeaderBackdrop);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
catalog.addEventListener("pointerenter", (event) => {
  if (mobileViewport.matches || event.pointerType !== "mouse") return;
  catalogHovered = true;
  setCatalogOpen(true);
});
catalog.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  catalogHovered = false;
  if (!catalog.querySelector(":focus-visible")) setCatalogOpen(false);
});
catalog.addEventListener("focusout", (event) => {
  if (!catalogHovered && !catalog.contains(event.relatedTarget)) setCatalogOpen(false);
});
catalogToggle.addEventListener("click", () => setCatalogOpen(catalogLinks.hidden));
document.addEventListener("click", (event) => {
  if (!catalog.contains(event.target) && !catalogLinks.hidden) {
    setCatalogOpen(false);
  }
});
mobileViewport.addEventListener("change", syncMenu);
syncMenu();
window.addEventListener("scroll", scheduleHeaderBackdrop, { passive: true });
window.addEventListener("resize", scheduleHeaderBackdrop);
window.addEventListener("pageshow", scheduleHeaderBackdrop);
scheduleHeaderBackdrop();

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || dialog.open) return;
  if (!catalogLinks.hidden) {
    setCatalogOpen(false);
    catalogToggle.focus();
  } else if (menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

for (const trigger of document.querySelectorAll("[data-preview]")) {
  trigger.addEventListener("click", () => {
    dialogTitle.textContent = trigger.dataset.preview;
    dialog.showModal();
  });
}
