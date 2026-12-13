// A tiny window manager for the desktop. Any element with `data-window="<id>"` is a window.
// Its `data-window-state` is "normal", "minimized", "maximized" or "closed", and buttons inside it
// with `data-window-action="minimize" | "maximize" | "close"` change that state.
// Clicking anywhere in a window brings it to the front, and dragging its `data-drag-handle`
// (the title bar) moves it.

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
  else if (win.classList.contains('is-focused')) focusNextVisible(win);
  else announce();
  win.dispatchEvent(new CustomEvent('window:state', { detail: { before, state } }));
}

const isVisible = (win: HTMLElement) => ['normal', 'maximized'].includes(getState(win));

/** When the front window goes away, the frontmost window still showing takes its place. */
function focusNextVisible(leaving?: HTMLElement) {
  leaving?.classList.remove('is-focused');
  const next = allWindows()
    .filter((win) => win !== leaving && isVisible(win))
    .sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0))[0];
  if (next) focusWindow(next);
  else announce();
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

// On load, the window that is showing starts out in front.
focusNextVisible();

document.addEventListener('pointerdown', (event) => {
  const win = (event.target as Element).closest<HTMLElement>('[data-window]');
  if (win && !win.classList.contains('is-focused')) focusWindow(win);
});

// Dragging. The offset is kept in --drag-x and --drag-y, which each window's CSS turns into a
// transform, so a maximized window simply ignores it. Touch is left alone so phones can still
// scroll the page and the tab strip.
const DRAG_THRESHOLD = 4;
// How much of a window must stay on screen. The right end of a title bar is all buttons,
// so more of it has to stay visible for there to be something left to grab.
const KEEP_VISIBLE_LEFT = 220;
const KEEP_VISIBLE_RIGHT = 120;
const KEEP_VISIBLE_BOTTOM = 40;

document.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.pointerType === 'touch') return;
  const target = event.target as Element;
  const handle = target.closest<HTMLElement>('[data-drag-handle]');
  const win = handle?.closest<HTMLElement>('[data-window]');
  if (!handle || !win || getState(win) === 'maximized') return;
  if (target.closest('button, input, [data-seek]')) return;

  const startX = event.clientX;
  const startY = event.clientY;
  const baseX = Number(win.dataset.dragX ?? 0);
  const baseY = Number(win.dataset.dragY ?? 0);
  const box = win.getBoundingClientRect();
  let dragging = false;

  const move = (moveEvent: PointerEvent) => {
    let dx = moveEvent.clientX - startX;
    let dy = moveEvent.clientY - startY;
    if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragging = true;
    win.classList.add('is-dragging');
    // Keep part of the title bar on screen so the window can always be grabbed again.
    dx = Math.min(Math.max(dx, KEEP_VISIBLE_LEFT - box.right), window.innerWidth - KEEP_VISIBLE_RIGHT - box.left);
    dy = Math.min(Math.max(dy, -box.top), window.innerHeight - KEEP_VISIBLE_BOTTOM - box.top);
    win.dataset.dragX = String(baseX + dx);
    win.dataset.dragY = String(baseY + dy);
    win.style.setProperty('--drag-x', `${baseX + dx}px`);
    win.style.setProperty('--drag-y', `${baseY + dy}px`);
  };

  const end = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    win.classList.remove('is-dragging');
    // A drag that started on a tab must not also follow the tab's link.
    if (dragging) window.addEventListener('click', (click) => { click.preventDefault(); click.stopPropagation(); }, { capture: true, once: true });
  };

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
});

/** Puts a window back where it started, for a freshly opened app. */
export function resetPosition(win: HTMLElement) {
  delete win.dataset.dragX;
  delete win.dataset.dragY;
  win.style.removeProperty('--drag-x');
  win.style.removeProperty('--drag-y');
}

// The terminal is drawn fresh by every page, so carry its position and state over when the
// page changes (the other windows are kept as they are by the layout).
let carried: Record<string, string> | null = null;
let carriedFocus = false;

document.addEventListener('astro:before-swap', () => {
  const terminal = getWindow('terminal');
  carried = terminal ? { ...terminal.dataset } : null;
  carriedFocus = terminal?.classList.contains('is-focused') ?? false;
});

document.addEventListener('astro:after-swap', () => {
  const terminal = getWindow('terminal');
  if (!terminal || !carried) return;
  for (const key of ['windowState', 'restoreState', 'dragX', 'dragY'] as const) {
    if (carried[key] !== undefined) terminal.dataset[key] = carried[key];
  }
  if (carried.dragX) terminal.style.setProperty('--drag-x', `${carried.dragX}px`);
  if (carried.dragY) terminal.style.setProperty('--drag-y', `${carried.dragY}px`);
  const max = terminal.querySelector<HTMLElement>('[data-window-action="maximize"]');
  max?.setAttribute('aria-label', getState(terminal) === 'maximized' ? 'Restore down' : 'Maximize');
  if (carriedFocus && isVisible(terminal)) focusWindow(terminal);
  else {
    terminal.style.zIndex = String(BACK);
    announce();
  }
});
