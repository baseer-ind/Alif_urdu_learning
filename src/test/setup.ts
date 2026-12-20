import "@testing-library/jest-dom/vitest";

// jsdom has no canvas. Celebration confetti is loaded with a dynamic import that
// module mocks don't reliably intercept, and its animation frames then threw
// "getContext not implemented" after a test had ended, failing whole runs at random
// with every test passing. A do-nothing 2D context lets it run harmlessly.
const noop2d = new Proxy({} as Record<string | symbol, unknown>, {
  get: (target, prop) => (prop in target ? target[prop] : () => {}),
  set: (target, prop, value) => { target[prop] = value; return true; },
});
Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
  writable: true,
  value: () => noop2d,
});

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
