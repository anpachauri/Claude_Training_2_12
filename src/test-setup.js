const m = new Map();
const ls = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() };
Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true });
Object.defineProperty(window, 'localStorage', { value: ls, configurable: true });
Element.prototype.scrollIntoView = function () {};
