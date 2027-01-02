// Overlays can close out of order, e.g. when a resize dismisses the drawer.
const locks = new Set<symbol>();
let previousOverflow = "";

export function lockBodyScroll() {
  if (locks.size === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  const lock = Symbol();
  locks.add(lock);

  return () => {
    if (locks.delete(lock) && locks.size === 0) {
      document.body.style.overflow = previousOverflow;
    }
  };
}
