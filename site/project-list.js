const projectList = document.querySelector("[data-project-list]");

if (projectList) {
  const projectLayout = projectList.querySelector(".project-list__layout");
  const projectTable = projectList.querySelector("tbody");
  const projectPhoto = projectList.querySelector("[data-project-photo]");
  const narrowProjectList = window.matchMedia("(max-width: 900px)");
  const projectTouchInput = window.matchMedia("(hover: none)");
  let activeProject = null;

  function showProject(row) {
    activeProject?.classList.remove("is-active");
    activeProject?.querySelector("button").setAttribute("aria-expanded", "false");
    activeProject = row;
    projectPhoto.hidden = !row;
    if (!row) return;

    const name = row.querySelector("button");
    row.classList.add("is-active");
    name.setAttribute("aria-expanded", "true");
    if (narrowProjectList.matches) {
      name.parentElement.append(projectPhoto);
    } else {
      projectLayout.append(projectPhoto);
      const bounds = name.getBoundingClientRect();
      const center = bounds.top + bounds.height / 2 - projectLayout.getBoundingClientRect().top;
      projectPhoto.style.setProperty("--project-photo-center", `${center}px`);
    }
  }

  function projectRow(node) {
    return node instanceof Element ? node.closest("[data-project-row]") : null;
  }

  projectTable.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const row = projectRow(event.target);
    if (row && row !== activeProject) showProject(row);
  });
  projectTable.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch") return;
    const row = projectRow(event.target);
    if (row && row !== projectRow(event.relatedTarget) && row === activeProject) {
      showProject(projectRow(document.activeElement.matches(":focus-visible") ? document.activeElement : null));
    }
  });
  projectTable.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) showProject(projectRow(event.target));
  });
  projectTable.addEventListener("focusout", (event) => {
    if (projectRow(event.target) === activeProject) showProject(projectTable.querySelector("tr:hover"));
  });
  projectTable.addEventListener("click", (event) => {
    const row = projectRow(event.target);
    if (!row) return;
    if (event.detail === 0) showProject(row);
    else if (event.pointerType === "touch" || projectTouchInput.matches) {
      showProject(row === activeProject ? null : row);
    }
  });
  projectTable.addEventListener("keydown", (event) => {
    if (event.key === "Escape") showProject(null);
  });
  window.addEventListener("resize", () => {
    if (activeProject) showProject(activeProject);
  });
}
