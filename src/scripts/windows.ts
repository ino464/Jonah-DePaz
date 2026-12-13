// A tiny window manager for the desktop. Any element with `data-window="<id>"` is a window.
// Its `data-window-state` is "normal", "minimized", "maximized" or "closed", and buttons inside it
// with `data-window-action="minimize" | "maximize" | "close"` change that state.
// Clicking anywhere in a window brings it to the front.

export type WindowState = 'normal' | 'minimized' | 'maximized' | 'closed';

const FRONT = 50;
const BACK = 20;

const allWindows = () => [...document.querySelectorAll<HTMLElement>('[data-window]')];

export const getWindow = (id: string) => document.querySelector<HTMLElement>(`[data-window="${id}"]`);

export const getState = (win: HTMLElement) => (win.dataset.windowState ?? 'normal') as WindowState;

/** Tells the rest of the page (the taskbar, the desktop icons) that windows changed. */
const announce = () => window.dispatchEvent(new CustomEvent('desktop:windows'));

export function focusWindow(win: HTMLElement) {
  for (const other of allWindows()) {
    const front = other === win;
    other.style.zIndex = String(front ? FRONT : BACK);
    other.classList.toggle('is-focused', front);
  }
  announce();
}

export function setState(win: HTMLElement, state: WindowState) {
  const before = getState(win);
  win.dataset.windowState = state;
  // Remember whether it was maximized, so restoring from minimized brings that back.
  if (state === 'maximized' || state === 'normal') win.dataset.restoreState = state;
  const max = win.querySelector<HTMLElement>('[data-window-action="maximize"]');
  max?.setAttribute('aria-label', state === 'maximized' ? 'Restore down' : 'Maximize');
  if (state === 'normal' || state === 'maximized') focusWindow(win);
  else announce();
  win.dispatchEvent(new CustomEvent('window:state', { detail: { before, state } }));
}

/** Shows a minimized window again, the way it was before. */
export const restore = (win: HTMLElement) => setState(win, (win.dataset.restoreState as WindowState) ?? 'normal');

const actions: Record<string, (win: HTMLElement) => void> = {
  minimize: (win) => setState(win, 'minimized'),
  maximize: (win) => setState(win, getState(win) === 'maximized' ? 'normal' : 'maximized'),
  close: (win) => setState(win, 'closed'),
};

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-window-action]');
  const win = button?.closest<HTMLElement>('[data-window]');
  const action = button && actions[button.dataset.windowAction ?? ''];
  if (win && action) {
    event.stopPropagation();
    action(win);
  }
});

document.addEventListener('pointerdown', (event) => {
  const win = (event.target as Element).closest<HTMLElement>('[data-window]');
  if (win && !win.classList.contains('is-focused')) focusWindow(win);
});
