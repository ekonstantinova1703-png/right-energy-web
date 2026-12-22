const siteHeader = document.querySelector(".site-header");
const hero = document.querySelector("[data-cover]");
const menuToggle = document.querySelector(".menu-toggle");
const headerAction = document.querySelector(".navigation__action");
const siteFooter = document.querySelector(".site-footer");
const navigation = document.querySelector(".navigation");
const homeLink = navigation.querySelector(".navigation__home");
const catalog = navigation.querySelector(".navigation__catalog");
const catalogToggle = catalog.querySelector(".navigation__catalog-toggle");
const catalogLinks = document.getElementById("header-catalog");
const mobileViewport = window.matchMedia("(max-width: 900px)");
const dialog = document.querySelector(".preview-dialog");
const dialogTitle = dialog.querySelector("#preview-title");
let catalogHovered = false;
let menuOpenedByHover = false;
let menuCloseTimer;
let compactMenu;
let headerFrame;

function setCatalogOpen(open) {
  catalogToggle.setAttribute("aria-expanded", String(open));
  catalogLinks.hidden = !open;
}

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  navigation.inert = compactMenu && !open;
  if (!open) {
    clearTimeout(menuCloseTimer);
    menuOpenedByHover = false;
    catalogHovered = false;
    setCatalogOpen(false);
  }
}

function updateHeader() {
  headerFrame = undefined;
  const compact = mobileViewport.matches || siteHeader.getBoundingClientRect().bottom <= 0;
  const scrolled = window.scrollY > 0;
  if (compact !== compactMenu) {
    const active = document.activeElement;
    compactMenu = compact;
    siteHeader.toggleAttribute("data-compact", compact);
    setMenuOpen(false);

    if (compact && navigation.contains(active)) menuToggle.focus({ preventScroll: true });
    if (!compact && (active === menuToggle || active === homeLink || catalogLinks.contains(active))) {
      homeLink.nextElementSibling.focus({ preventScroll: true });
    }
  }

  const showMenuToggle = compact && !scrolled;
  menuToggle.hidden = !showMenuToggle;
  if (!showMenuToggle) {
    if (navigation.contains(document.activeElement) || document.activeElement === menuToggle) {
      headerAction.focus({ preventScroll: true });
    }
    setMenuOpen(false);
  }

  if (siteFooter) {
    const fadeDistance = 120;
    const footerVisibleHeight = document.documentElement.clientHeight - siteFooter.getBoundingClientRect().top;
    const opacity = 1 - Math.min(1, Math.max(0, footerVisibleHeight / fadeDistance));
    headerAction.style.setProperty("--header-action-opacity", opacity);
    if (opacity === 0 && document.activeElement === headerAction) {
      siteFooter.querySelector(".site-footer__action")?.focus({ preventScroll: true });
    }
    headerAction.inert = opacity === 0;
  }

  siteHeader.toggleAttribute(
    "data-over-page",
    hero.getBoundingClientRect().bottom <= siteHeader.querySelector(".header-controls").getBoundingClientRect().bottom
  );
}

function scheduleHeader() {
  headerFrame ??= requestAnimationFrame(updateHeader);
}

menuToggle.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse" || !compactMenu) return;
  clearTimeout(menuCloseTimer);
  if (menuToggle.getAttribute("aria-expanded") === "false") {
    menuOpenedByHover = true;
    setMenuOpen(true);
  }
});
navigation.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") clearTimeout(menuCloseTimer);
});
for (const area of [menuToggle, navigation]) {
  area.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse" || !menuOpenedByHover) return;
    clearTimeout(menuCloseTimer);
    menuCloseTimer = setTimeout(() => {
      if (!menuToggle.matches(":hover") && !navigation.matches(":hover") &&
          !navigation.querySelector(":focus-visible")) setMenuOpen(false);
    }, 180);
  });
}
menuToggle.addEventListener("click", (event) => {
  const open = menuOpenedByHover || menuToggle.getAttribute("aria-expanded") !== "true";
  clearTimeout(menuCloseTimer);
  menuOpenedByHover = false;
  setMenuOpen(open);
  if (open && event.detail === 0) homeLink.focus({ preventScroll: true });
});
siteHeader.addEventListener("focusout", (event) => {
  if (menuToggle.getAttribute("aria-expanded") === "true" && !siteHeader.contains(event.relatedTarget)) {
    setMenuOpen(false);
  }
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
  if (menuToggle.getAttribute("aria-expanded") === "true" &&
      (!siteHeader.contains(event.target) || event.target.closest(".navigation a, .navigation__action"))) {
    if (navigation.contains(document.activeElement)) menuToggle.focus({ preventScroll: true });
    setMenuOpen(false);
  }

  if (!catalog.contains(event.target) && !catalogLinks.hidden) {
    setCatalogOpen(false);
  }
});
mobileViewport.addEventListener("change", scheduleHeader);
window.addEventListener("scroll", scheduleHeader, { passive: true });
window.addEventListener("resize", scheduleHeader);
window.addEventListener("pageshow", scheduleHeader);
updateHeader();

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
