const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const catalogToggle = navigation.querySelector(".navigation__catalog-toggle");
const catalogLinks = document.getElementById("header-catalog");
const mobileViewport = window.matchMedia("(max-width: 900px)");
const dialog = document.querySelector(".preview-dialog");
const dialogTitle = dialog.querySelector("#preview-title");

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
  menuToggle.hidden = !mobileViewport.matches;
  setMenuOpen(false);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
catalogToggle.addEventListener("click", () => setCatalogOpen(catalogLinks.hidden));
document.addEventListener("click", (event) => {
  if (!catalogToggle.parentElement.contains(event.target) && !catalogLinks.hidden) {
    setCatalogOpen(false);
  }
});
mobileViewport.addEventListener("change", syncMenu);
syncMenu();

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
