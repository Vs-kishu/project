/**
 * Demo helpers (the time switcher and the demo-login note) are not part of the
 * Figma design, so they only show when the URL has `?demo`, e.g. /?demo.
 */
export const DEMO_MODE = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("demo");
