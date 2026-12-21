// Lets any screen ask the bottom-tab pager to slide to a tab,
// for example the "plan a route" button on an alert's detail page.
export const TAB_KEYS = ['alerts', 'home', 'settings'];

const listeners = new Set();

export function onTabRequest(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Returns true when a pager is on screen to take the request.
export function requestTab(key) {
  listeners.forEach((fn) => fn(key));
  return listeners.size > 0;
}
