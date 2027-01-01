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

// The paid speech routes refuse every call without the usage database (fail closed, in production too).
// Tests get a small in-memory stand-in with the same SQL contract; a test can replace __env__ to check
// the closed path.
import {beforeEach} from "vitest";
beforeEach(() => {
  const counts = new Map<string, number>();
  (globalThis as {__env__?: unknown}).__env__ = {PREVIEW_USAGE: {prepare: () => ({bind: (day: string, kind: string) => ({first: async () => {const n = (counts.get(day + kind) ?? 0) + 1; counts.set(day + kind, n); return {n};}})})}};
});
