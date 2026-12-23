import { compile, optimize } from "@tailwindcss/node";

/** Compiles the theme for the classes currently in the document, so tests can read real computed styles. */
export async function applyStyles(): Promise<void> {
  const compiler = await compile('@import "tailwindcss";\n@import "./theme.css";', {
    base: `${process.cwd()}/src`,
    onDependency: () => {},
  });
  const classes = [...document.querySelectorAll("[class]")].flatMap((el) => [...el.classList]);
  document.head.querySelector("style[data-test-styles]")?.remove();
  const style = document.createElement("style");
  style.dataset.testStyles = "";
  style.textContent = optimize(compiler.build(classes)).code;
  document.head.append(style);
}

const transparent = /^(?:transparent|rgba\(\d+, \d+, \d+, 0\)|.* \/ 0\))$/;

/** The painted layers of a box-shadow, without the empty ones Tailwind always emits. */
export function shadows(el: Element): string[] {
  return getComputedStyle(el)
    .boxShadow.split(/, (?=(?:rgb|okl|color|#|inset|\d))(?![^(]*\))/)
    .filter((layer) => /\dpx/.test(layer) && !/^rgba\(0, 0, 0, 0\)/.test(layer));
}

export function outline(el: Element): string[] {
  const style = getComputedStyle(el);
  return (["Top", "Right", "Bottom", "Left"] as const).filter(
    (side) => parseFloat(style[`border${side}Width`]) > 0 && !transparent.test(style[`border${side}Color`]),
  );
}
