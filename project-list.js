function setUpProjectListDividers(table) {
  if (!("ResizeObserver" in window)) return;

  const wrapper = table.parentElement;
  const rows = [...table.tBodies[0].rows];
  const layer = document.createElement("div");
  layer.className = "project-list__dividers";
  layer.setAttribute("aria-hidden", "true");
  const dividers = [...rows, table].map(() => {
    const line = document.createElement("span");
    line.className = "project-list__divider";
    layer.append(line);
    return line;
  });
  wrapper.append(layer);

  function alignDividers() {
    const top = wrapper.getBoundingClientRect().top;
    for (const [index, row] of rows.entries()) {
      dividers[index].style.top = `${row.getBoundingClientRect().top - top}px`;
    }
    const bottom = table.getBoundingClientRect().bottom - top;
    dividers.at(-1).style.top = `calc(${bottom}px - 1px)`;
  }

  alignDividers();
  wrapper.classList.add("has-overlay-dividers");
  const observer = new ResizeObserver(alignDividers);
  observer.observe(table);
  for (const row of rows) observer.observe(row);
}

const projectList = document.querySelector("[data-project-list]");

if (projectList) {
  const projectLayout = projectList.querySelector(".project-list__layout");
  const projectTable = projectList.querySelector("tbody");
  const projectPhoto = projectList.querySelector("[data-project-photo]");
  const narrowProjectList = window.matchMedia("(max-width: 900px)");
  const projectTouchInput = window.matchMedia("(hover: none)");
  let activeProject = null;
  setUpProjectListDividers(projectTable.parentElement);

  function showProject(row) {
    const switching = Boolean(activeProject && row && activeProject !== row);
    activeProject?.classList.remove("is-active");
    activeProject?.querySelector("button").setAttribute("aria-expanded", "false");
    activeProject = row;
    projectPhoto.hidden = narrowProjectList.matches && !row;
    projectPhoto.classList.toggle("is-visible", Boolean(row));
    if (row) projectPhoto.classList.toggle("is-switching", switching);
    if (!row) return;

    const name = row.querySelector("button");
    row.classList.add("is-active");
    name.setAttribute("aria-expanded", "true");
    if (narrowProjectList.matches) {
      name.parentElement.append(projectPhoto);
    } else {
      if (projectPhoto.parentElement !== projectLayout) projectLayout.append(projectPhoto);
      const bounds = name.getBoundingClientRect();
      const center = bounds.top + bounds.height / 2 - projectLayout.getBoundingClientRect().top;
      projectPhoto.style.setProperty("--project-photo-center", `${center}px`);
    }
  }

  showProject(null);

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
    const nextRow = projectRow(event.relatedTarget);
    if (row && row !== nextRow && row === activeProject) {
      const focused = document.activeElement;
      showProject(nextRow ?? projectRow(focused?.matches(":focus-visible") ? focused : null));
    }
  });
  projectTable.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible")) showProject(projectRow(event.target));
  });
  projectTable.addEventListener("focusout", (event) => {
    if (projectRow(event.target) === activeProject) {
      const next = event.relatedTarget;
      const nextRow = next instanceof Element && next.matches(":focus-visible") ? projectRow(next) : null;
      showProject(nextRow ?? projectTable.querySelector("tr:hover"));
    }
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
    showProject(activeProject);
  });
}
