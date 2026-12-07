const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const mobileViewport = window.matchMedia("(max-width: 900px)");
const dialog = document.querySelector(".preview-dialog");
const dialogTitle = dialog.querySelector("#preview-title");
const dialogMessage = dialog.querySelector(".preview-dialog__message");
const dialogImage = dialog.querySelector(".preview-dialog__image");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  navigation.hidden = mobileViewport.matches && !open;
}

function syncMenu() {
  menuToggle.hidden = !mobileViewport.matches;
  setMenuOpen(false);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});
mobileViewport.addEventListener("change", syncMenu);
syncMenu();

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dialog.open && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

for (const trigger of document.querySelectorAll("[data-preview]")) {
  trigger.addEventListener("click", () => {
    const opensCase = trigger.hasAttribute("data-case");
    dialogTitle.textContent = trigger.dataset.preview;
    dialogMessage.textContent = opensCase
      ? "Подробности кейса пока готовятся."
      : "Этот раздел пока готовится.";
    dialogImage.hidden = !opensCase;
    dialog.showModal();
  });
}
