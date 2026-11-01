// Toast notifications, after codrops/NotificationStyles (MIT): a small card slides in at
// the bottom corner and leaves on its own. `toast('Copié !')` from anywhere.

/** @typedef {{ id: number, text: string, kind: 'success' | 'error' | 'info' }} Toast */

export const toasts = $state(/** @type {Toast[]} */ ([]));
let next = 0;

/** @param {string} text @param {Toast['kind']} [kind] @param {number} [ms] */
export function toast(text, kind = 'success', ms = 3800) {
  const id = ++next;
  toasts.push({ id, text, kind });
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id);
    if (i >= 0) toasts.splice(i, 1);
  }, ms);
}
