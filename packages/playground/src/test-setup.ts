import "@testing-library/jest-dom/vitest";
import themeCss from "../../ui/src/theme.css?raw";

const theme = document.createElement("style");
theme.textContent = themeCss;
document.head.append(theme);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
