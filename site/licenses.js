const licenses = document.querySelector("[data-licenses]");

if (licenses) {
  const cards = licenses.querySelector("[data-license-cards]");
  const previous = licenses.querySelector("[data-license-previous]");
  const next = licenses.querySelector("[data-license-next]");
  const pause = licenses.querySelector("[data-license-pause]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originals = [...cards.children];
  const count = originals.length;

  // Identical end copies let the track wrap without changing what is on screen.
  function copyCards() {
    const group = document.createDocumentFragment();
    for (const card of originals) {
      const copy = card.cloneNode(true);
      copy.removeAttribute("data-node-id");
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      group.append(copy);
    }
    return group;
  }

  cards.prepend(copyCards());
  cards.append(copyCards());
  const items = [...cards.children];
  const surfaces = items.map(card => card.firstElementChild);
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
  let autoFrame;
  let autoTimer;
  let autoPosition;
  let autoTime;
  let inView = false;
  let hovered = false;
  let touchPointer;
  let paused = false;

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

  function stopAutoplay() {
    cancelAnimationFrame(autoFrame);
    autoFrame = undefined;
    cards.style.removeProperty("--license-auto-offset");
  }

  function tickAutoplay(time) {
    const elapsed = Math.min(50, time - autoTime);
    autoTime = time;
    autoPosition = wrap(autoPosition + elapsed * 0.03);
    cards.scrollLeft = autoPosition;
    cards.style.setProperty("--license-auto-offset", `${cards.scrollLeft - autoPosition}px`);
    autoFrame = requestAnimationFrame(tickAutoplay);
  }

  function syncAutoplay() {
    const active = inView && !document.hidden && !reducedMotion.matches && !paused &&
      !hovered && !drag && touchPointer === undefined && frame === undefined && autoTimer === undefined;
    if (!active) {
      stopAutoplay();
    } else if (autoFrame === undefined) {
      cards.dataset.licenseMarquee = "";
      autoPosition = cards.scrollLeft;
      autoTime = performance.now();
      autoFrame = requestAnimationFrame(time => {
        autoTime = time;
        tickAutoplay(time);
      });
    }
  }

  function deferAutoplay() {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      autoTimer = undefined;
      syncAutoplay();
    }, 1000);
    syncAutoplay();
  }

  function updatePauseButton() {
    pause.hidden = reducedMotion.matches;
    pause.setAttribute("aria-label", paused ? "Запустить движение карточек" : "Приостановить движение карточек");
    pause.toggleAttribute("data-paused", paused);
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
    syncAutoplay();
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
    deferAutoplay();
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
    if (frame !== undefined || autoFrame !== undefined || drag) return;
    deferAutoplay();
    clearTimeout(scrollTimer);
    if (cards.scrollLeft < loopStart - 1 || cards.scrollLeft > loopStart + loopWidth + 1) {
      scrollTimer = setTimeout(() => { cards.scrollLeft = wrap(cards.scrollLeft); }, 140);
    }
  }

  function startDrag(event) {
    if (event.pointerType !== "mouse") {
      touchPointer = event.pointerId;
      deferAutoplay();
      if (frame !== undefined) stopMotion();
      return;
    }
    if (event.button !== 0) return;
    stopMotion();
    clearTimeout(scrollTimer);
    drag = { id: event.pointerId, x: event.clientX, start: cards.scrollLeft, distance: 0 };
    syncAutoplay();
    cards.setPointerCapture(event.pointerId);
    cards.dataset.licenseDragging = "";
    cards.dataset.licenseMoving = "";
  }

  function dragCards(event) {
    if (drag?.id !== event.pointerId) return;
    drag.distance = drag.x - event.clientX;
    cards.scrollLeft = wrap(drag.start + drag.distance);
  }

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { start, distance } = drag;
    drag = undefined;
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

  function finishTouch(event) {
    if (touchPointer !== event.pointerId) return;
    touchPointer = undefined;
    deferAutoplay();
  }

  measure();
  cards.scrollLeft = loopStart;
  previous.disabled = false;
  next.disabled = false;
  updatePauseButton();

  previous.addEventListener("click", () => moveCard(-1));
  next.addEventListener("click", () => moveCard(1));
  pause.addEventListener("click", () => {
    paused = !paused;
    updatePauseButton();
    syncAutoplay();
  });
  cards.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    syncAutoplay();
  });
  cards.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    syncAutoplay();
  });
  cards.addEventListener("scroll", recenterNativeScroll, { passive: true });
  cards.addEventListener("pointerdown", startDrag);
  cards.addEventListener("pointermove", dragCards);
  cards.addEventListener("pointerup", finishDrag);
  cards.addEventListener("lostpointercapture", finishDrag);
  window.addEventListener("pointerup", finishTouch);
  window.addEventListener("pointercancel", finishTouch);
  cards.addEventListener("wheel", event => {
    if (!event.deltaX && !event.shiftKey) return;
    stopMotion();
    deferAutoplay();
  }, { passive: true });
  window.addEventListener("resize", () => {
    stopAutoplay();
    const current = wrapIndex(positions.findLastIndex(value => value <= wrap(target ?? cards.scrollLeft) + 1));
    stopMotion();
    measure();
    cards.scrollLeft = positions[count + current];
    syncAutoplay();
  });
  reducedMotion.addEventListener("change", () => {
    stopAutoplay();
    settle();
    if (reducedMotion.matches) delete cards.dataset.licenseMarquee;
    updatePauseButton();
  });
  document.addEventListener("visibilitychange", syncAutoplay);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncAutoplay();
  });
  observer.observe(cards);
}
