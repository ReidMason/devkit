import { useEffect, useRef } from "react";
import { reducedMotion } from "./variant";

const harmonics = [2, 3, 4, 5, 7];
const steps = 200;

export function hash(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

export const seedHue = (seed: string) => 55 + ((hash(seed) + 90) % 285);

function params(seed: string, rough: number) {
  let s = hash(seed);
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return [...harmonics.flatMap((k) => [(0.05 + next() * 0.3) / Math.sqrt(k), next() * Math.PI * 2, (next() - 0.5) * 0.32]), rough];
}

function ringPath(p: number[], ring: number, count: number, size: number, time: number) {
  const small = size < 100;
  const twist = small ? 0.4 : 1;
  const base = (size / 2) * (small ? 0.68 : 0.8) * ((ring + 0.7) / count);
  const points = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2;
    let r = 1;
    harmonics.forEach((k, h) => {
      r += p[h * 3] * Math.sin(k * a + p[h * 3 + 1] + ring * twist * p[h * 3 + 2] + time * (h % 2 ? 0.16 : -0.12));
    });
    r += p[p.length - 1] * Math.sin(23 * a + ring * 2.1);
    return [size / 2 + Math.cos(a) * r * base, size / 2 + Math.sin(a) * r * base];
  });
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
}

export function Contour({ seed, rings = 5, size = 40, rough = 0, live = false, className }: { seed: string; rings?: number; size?: number; rough?: number; live?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const shape = useRef<number[] | null>(null);
  useEffect(() => {
    const goal = params(seed, rough);
    const now = (shape.current ??= [...goal]);
    const paths = [...ref.current!.querySelectorAll("path")];
    const still = reducedMotion();
    if (still) goal.forEach((g, i) => (now[i] = g));
    let frame = 0;
    const draw = (ms: number) => {
      let gap = 0;
      goal.forEach((g, i) => {
        now[i] += (g - now[i]) * 0.07;
        gap = Math.max(gap, Math.abs(g - now[i]));
      });
      paths.forEach((path, i) => path.setAttribute("d", ringPath(now, i, rings, size, live && !still ? ms / 1000 : 0)));
      if (!still && (live || gap > 0.002)) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [seed, rings, size, rough, live]);
  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" className={className}>
      {Array.from({ length: rings }, (_, i) => <path key={i} strokeWidth={live ? 1.1 : 1.3} opacity={live ? 0.3 + (i / rings) * 0.7 : 1} />)}
    </svg>
  );
}
