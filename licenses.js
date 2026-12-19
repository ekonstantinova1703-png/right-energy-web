const licenses = document.querySelector("[data-licenses]");

if (licenses) {
  const cards = licenses.querySelector("[data-license-cards]");
  const previous = licenses.querySelector("[data-license-previous]");
  const next = licenses.querySelector("[data-license-next]");
  const licenseDialog = document.getElementById("license-dialog");
  const dialogTitle = licenseDialog.querySelector("h2");
  const documentSample = licenseDialog.querySelector(".license-dialog__document img");
  const unavailable = licenseDialog.querySelector("[data-license-unavailable]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const { gsap } = window;
  const originals = [...cards.children];
  const count = originals.length;

  function prepareCard(card) {
    const surface = card.firstElementChild;
    const fill = document.createElement("span");
    fill.className = "licenses__card-fill";
    fill.setAttribute("aria-hidden", "true");
    surface.prepend(fill);

    const title = card.querySelector("h3");
    const titleText = title.textContent.trim();
    title.dataset.licenseTitle = titleText;
    title.setAttribute("aria-label", titleText);

    const labels = card.querySelectorAll(
      ".licenses__card-info h3, .licenses__card-info p, .licenses__card-surface > p"
    );
    for (const label of labels) {
      const text = label.textContent;
      const roll = document.createElement("span");
      const resting = document.createElement("span");
      const hover = document.createElement("span");
      roll.className = "licenses__label-roll";
      resting.className = "licenses__label-roll-rest";
      hover.className = "licenses__label-roll-hover";
      hover.setAttribute("aria-hidden", "true");
      resting.textContent = text;
      hover.textContent = text;
      roll.append(resting, hover);
      label.replaceChildren(roll);
    }
  }

  for (const card of originals) prepareCard(card);

  // Identical end copies let the track wrap without changing what is on screen.
  function copyCards() {
    const group = document.createDocumentFragment();
    for (const card of originals) {
      const copy = card.cloneNode(true);
      copy.removeAttribute("data-node-id");
      copy.setAttribute("aria-hidden", "true");
      group.append(copy);
    }
    return group;
  }

  cards.prepend(copyCards());
  cards.append(copyCards());
  const items = [...cards.children];
  const surfaces = items.map(card => card.firstElementChild);
  if (gsap) {
    for (const surface of surfaces) {
      gsap.set(surface.querySelector(".licenses__card-fill"), { yPercent: 110 });
      gsap.set(surface.querySelectorAll(".licenses__label-roll-hover"), { yPercent: 0 });
    }
  }
  function setCardHover(surface, active) {
    const fill = surface.querySelector(".licenses__card-fill");
    const restingLabels = surface.querySelectorAll(".licenses__label-roll-rest");
    const hoverLabels = surface.querySelectorAll(".licenses__label-roll-hover");
    if (!gsap || reducedMotion.matches) {
      fill.style.transform = `translateY(${active ? 0 : 110}%)`;
      for (const label of restingLabels) label.style.transform = `translateY(${active ? -110 : 0}%)`;
      for (const label of hoverLabels) label.style.transform = `translateY(${active ? -100 : 0}%)`;
      return;
    }

    gsap.killTweensOf([fill, ...restingLabels, ...hoverLabels]);
    if (active) {
      gsap.to(fill, { yPercent: 0, duration: 0.4, delay: 0.05, ease: "power2.inOut" });
      gsap.to(restingLabels, { yPercent: -110, duration: 0.7, ease: "back.out(2)" });
      gsap.to(hoverLabels, { yPercent: -100, duration: 0.7, ease: "back.out(2)" });
    } else {
      gsap.to(fill, { yPercent: 110, duration: 0.5, ease: "power1.out" });
      gsap.to(restingLabels, { yPercent: 0, duration: 0.8, ease: "back.out(2)" });
      gsap.to(hoverLabels, { yPercent: 0, duration: 0.8, ease: "back.out(2)" });
    }
  }

  for (const surface of surfaces) {
    let pointerInside = false;
    let keyboardFocus = false;
    let isActive = false;
    const updateHover = () => {
      const active = pointerInside || keyboardFocus;
      if (active === isActive) return;
      isActive = active;
      setCardHover(surface, active);
    };
    surface.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointerInside = true;
      updateHover();
    });
    surface.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointerInside = false;
      updateHover();
    });
    surface.addEventListener("focusin", () => {
      keyboardFocus = surface.querySelector(".licenses__card-trigger:focus-visible") !== null;
      updateHover();
    });
    surface.addEventListener("focusout", event => {
      if (surface.contains(event.relatedTarget)) return;
      keyboardFocus = false;
      updateHover();
    });
  }

  for (const card of originals) {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "licenses__card-trigger";
    trigger.setAttribute("aria-label", `Открыть: ${card.querySelector("h3").dataset.licenseTitle}`);
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", licenseDialog.id);
    card.firstElementChild.append(trigger);
  }
  const shifts = Array(count).fill(0);
  const pulls = Array(count).fill(0);
  let positions;
  let loopStart;
  let loopWidth;
  let target;
  let approachStart;
  let position = 0;
  let velocity = 0;
  let frame;
  let lastTime;
  let scrollTimer;
  let drag;
  let dragged = false;

  const wrapIndex = value => ((value % count) + count) % count;
  const smoothStep = value => value * value * (3 - 2 * value);

  function wrap(value) {
    return loopStart + ((value - loopStart) % loopWidth + loopWidth) % loopWidth;
  }

  function measure() {
    const left = items[0].getBoundingClientRect().left;
    positions = items.map(card => card.getBoundingClientRect().left - left);
    loopStart = positions[count];
    loopWidth = positions[count * 2] - loopStart;
  }

  function stopMotion() {
    cancelAnimationFrame(frame);
    frame = undefined;
    target = undefined;
    lastTime = undefined;
    velocity = 0;
    shifts.fill(0);
    delete cards.dataset.licenseMoving;
    for (const surface of surfaces) surface.style.removeProperty("transform");
  }

  function settle() {
    cards.scrollLeft = wrap(target ?? cards.scrollLeft);
    stopMotion();
  }

  function animate(time) {
    const elapsed = lastTime === undefined ? 1 / 60 : Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;

    const response = 8.5;
    const distance = position - target;
    const change = (velocity + response * distance) * elapsed;
    const decay = Math.exp(-response * elapsed);
    position = target + (distance + change) * decay;
    velocity = (velocity - response * change) * decay;
    const wrapped = wrap(position);
    cards.scrollLeft = wrapped;
    const rounding = cards.scrollLeft - wrapped;

    const travel = target - approachStart;
    const progress = travel ? Math.min(1, Math.max(0, (position - approachStart) / travel)) : 1;
    const stretch = progress < 0.35
      ? smoothStep(progress / 0.35)
      : 1 - smoothStep((progress - 0.35) / 0.65);

    const damping = -Math.expm1(-elapsed / 0.048);
    for (let index = 0; index < count; index++) {
      shifts[index] += (pulls[index] * stretch - shifts[index]) * damping;
    }
    for (const [index, surface] of surfaces.entries()) {
      surface.style.transform = `translateX(${rounding + shifts[index % count]}px)`;
    }

    if (Math.abs(position - target) < 0.5 && Math.abs(velocity) < 4) settle();
    else frame = requestAnimationFrame(animate);
  }

  function moveTo(destination, direction) {
    clearTimeout(scrollTimer);
    target = destination;
    if (reducedMotion.matches) {
      settle();
      return;
    }

    if (frame === undefined) {
      position = cards.scrollLeft;
      cards.dataset.licenseMoving = "";
      frame = requestAnimationFrame(animate);
    }

    approachStart = position;
    const first = wrapIndex(positions.findLastIndex(value => value <= wrap(target) + 1));
    const stretch = Math.min(44, items[count].offsetWidth * 0.15, Math.abs(target - position) * 0.22);
    for (let index = 0; index < count; index++) {
      const order = wrapIndex((index - first) * direction);
      pulls[index] = direction * stretch * Math.max(0, 1 - order * 0.24);
    }
  }

  function adjacent(from, direction) {
    const wrapped = wrap(from);
    const offset = direction > 0
      ? positions.find(value => value > wrapped + 1)
      : positions.findLast(value => value < wrapped - 1);
    return from - wrapped + offset;
  }

  function moveCard(direction) {
    moveTo(adjacent(target ?? cards.scrollLeft, direction), direction);
  }

  function recenterNativeScroll() {
    if (frame !== undefined || drag) return;
    clearTimeout(scrollTimer);
    if (cards.scrollLeft < loopStart - 1 || cards.scrollLeft > loopStart + loopWidth + 1) {
      scrollTimer = setTimeout(() => { cards.scrollLeft = wrap(cards.scrollLeft); }, 140);
    }
  }

  function startDrag(event) {
    dragged = false;
    if (event.pointerType !== "mouse") {
      if (frame !== undefined) stopMotion();
      return;
    }
    if (event.button !== 0) return;
    stopMotion();
    clearTimeout(scrollTimer);
    drag = { id: event.pointerId, x: event.clientX, start: cards.scrollLeft, distance: 0 };
  }

  function dragCards(event) {
    if (drag?.id !== event.pointerId) return;
    drag.distance = drag.x - event.clientX;
    if (!dragged) {
      if (Math.abs(drag.distance) < 6) return;
      dragged = true;
      cards.setPointerCapture(event.pointerId);
      cards.dataset.licenseDragging = "";
      cards.dataset.licenseMoving = "";
    }
    cards.scrollLeft = wrap(drag.start + drag.distance);
  }

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { start, distance } = drag;
    drag = undefined;
    if (!dragged) return;
    delete cards.dataset.licenseDragging;
    const from = cards.scrollLeft;
    const direction = distance < 0 ? -1 : 1;
    const nearest = positions.reduce((best, value) =>
      Math.abs(value - from) < Math.abs(best - from) ? value : best
    );
    const startedOnSameCard = Math.abs(wrap(nearest) - wrap(start)) <= 1;
    const desired = Math.abs(distance) >= 26 && startedOnSameCard ? adjacent(from, direction) : nearest;
    moveTo(desired, direction);
  }

  function setDialogTitle(text) {
    dialogTitle.replaceChildren();
    dialogTitle.setAttribute("aria-label", text);
    const words = text.trim().split(/\s+/);
    words.forEach((word, index) => {
      const mask = document.createElement("span");
      const label = document.createElement("span");
      mask.className = "license-dialog__word-mask";
      label.className = "license-dialog__word";
      label.textContent = word;
      mask.append(label);
      dialogTitle.append(mask);
      if (index < words.length - 1) dialogTitle.append(document.createTextNode(" "));
    });
  }

  function animateDialogOpen(content) {
    if (!gsap) return;
    const words = dialogTitle.querySelectorAll(".license-dialog__word");
    if (reducedMotion.matches) {
      gsap.set(licenseDialog, { clearProps: "opacity,transform" });
      gsap.set([words, content], { clearProps: "opacity,transform" });
      return;
    }
    gsap.fromTo(licenseDialog,
      { opacity: 0, y: -130 },
      { opacity: 1, y: 0, duration: 1, ease: "power4.out", overwrite: true }
    );
    gsap.fromTo(words,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }
    );
    gsap.fromTo(content,
      { opacity: 0 },
      { opacity: 1, duration: 1.7, ease: "power1.out" }
    );
  }

  let dialogClosing = false;
  function closeDialog() {
    if (!licenseDialog.open || dialogClosing) return;
    if (!gsap || reducedMotion.matches) {
      licenseDialog.close();
      return;
    }
    dialogClosing = true;
    licenseDialog.dataset.closing = "";
    gsap.to(licenseDialog, {
      opacity: 0,
      duration: 0.3,
      ease: "power2.out",
      overwrite: true,
      onComplete: () => licenseDialog.close()
    });
  }

  measure();
  cards.scrollLeft = loopStart;
  previous.disabled = false;
  next.disabled = false;

  previous.addEventListener("click", () => moveCard(-1));
  next.addEventListener("click", () => moveCard(1));
  cards.addEventListener("click", (event) => {
    const card = event.target.closest(".licenses__card");
    if (!card || (dragged && event.detail > 0) || licenseDialog.open || dialogClosing) return;
    const title = card.querySelector("h3").dataset.licenseTitle;
    setDialogTitle(title);
    const hasSample = card.hasAttribute("data-license-sample");
    documentSample.hidden = !hasSample;
    unavailable.hidden = hasSample;
    licenseDialog.showModal();
    animateDialogOpen(hasSample ? documentSample : unavailable);
  });
  licenseDialog.addEventListener("click", (event) => {
    if (event.target !== licenseDialog) return;
    const bounds = licenseDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
  });
  licenseDialog.querySelector(".license-dialog__close").addEventListener("click", closeDialog);
  licenseDialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeDialog();
  });
  licenseDialog.addEventListener("close", () => {
    dialogClosing = false;
    delete licenseDialog.dataset.closing;
    if (gsap) gsap.set(licenseDialog, { clearProps: "opacity,transform" });
  });
  cards.addEventListener("scroll", recenterNativeScroll, { passive: true });
  cards.addEventListener("pointerdown", startDrag);
  window.addEventListener("pointermove", dragCards);
  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
  cards.addEventListener("lostpointercapture", finishDrag);
  cards.addEventListener("wheel", event => {
    if (!event.deltaX && !event.shiftKey) return;
    stopMotion();
  }, { passive: true });
  window.addEventListener("resize", () => {
    const current = wrapIndex(positions.findLastIndex(value => value <= wrap(target ?? cards.scrollLeft) + 1));
    stopMotion();
    measure();
    cards.scrollLeft = positions[count + current];
  });
  reducedMotion.addEventListener("change", settle);
}
