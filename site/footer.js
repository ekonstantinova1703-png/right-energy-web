const footerAction = document.querySelector(".site-footer__action");
const upsDialog = document.querySelector(".ups-dialog");
const upsForm = upsDialog.querySelector(".ups-dialog__form");
const upsStatus = upsForm.querySelector("[role='status']");

footerAction.addEventListener("click", () => upsDialog.showModal());

upsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  upsStatus.textContent = "Поля заполнены. Данные не отправлены.";
});

upsForm.addEventListener("input", () => {
  upsStatus.textContent = "";
});
