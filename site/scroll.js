{
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scroller = document.scrollingElement;
  const dampingPerSecond = 6;
  let frame;
  let target = 0;
  let position = 0;
  let lastScroll = 0;
  let lastTime;

  function stop() {
    cancelAnimationFrame(frame);
    frame = undefined;
    lastTime = undefined;
  }

  function maxScroll() {
    return scroller.scrollHeight - scroller.clientHeight;
  }

  function update(time) {
    if (reducedMotion.matches || Math.abs(scroller.scrollTop - lastScroll) > 1) {
      stop();
      return;
    }

    target = Math.min(target, maxScroll());
    const elapsed = lastTime === undefined ? 1000 / 60 : time - lastTime;
    lastTime = time;
    position += (target - position) * (1 - Math.exp(-dampingPerSecond * elapsed / 1000));
    const settled = Math.abs(target - position) < 0.5;
    window.scrollTo({ top: settled ? target : position, behavior: "instant" });
    lastScroll = scroller.scrollTop;

    if (settled) stop();
    else frame = requestAnimationFrame(update);
  }

  function hasOwnScroll(event) {
    return event.composedPath().some((element) => {
      if (!(element instanceof Element) || element === scroller) return false;
      if (element.matches("dialog[open], select")) return true;
      return element.scrollHeight > element.clientHeight &&
        /^(auto|scroll)$/.test(getComputedStyle(element).overflowY);
    });
  }

  function onWheel(event) {
    const deltaMode = event.deltaMode;
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        hasOwnScroll(event) || document.querySelector("dialog[open]")) {
      stop();
      return;
    }

    const limit = maxScroll();
    if (limit <= 0) return;

    const currentScroll = scroller.scrollTop;
    if (frame !== undefined && Math.abs(currentScroll - lastScroll) > 1) stop();
    if (frame === undefined || (target - position) * event.deltaY < 0) {
      position = currentScroll;
      target = currentScroll;
      lastScroll = currentScroll;
    }

    const unit = deltaMode === 1 ? 100 / 6 : deltaMode === 2 ? scroller.clientHeight : 1;
    target = Math.max(0, Math.min(limit, target + event.deltaY * unit));
    if (frame === undefined && target === currentScroll) return;

    event.preventDefault();
    frame ??= requestAnimationFrame(update);
  }

  function syncMotionPreference() {
    stop();
    if (reducedMotion.matches) window.removeEventListener("wheel", onWheel);
    else window.addEventListener("wheel", onWheel, { passive: false });
  }

  for (const event of ["pointerdown", "touchstart", "keydown", "hashchange", "blur"]) {
    window.addEventListener(event, stop, { passive: true });
  }
  reducedMotion.addEventListener("change", syncMotionPreference);
  syncMotionPreference();
}
