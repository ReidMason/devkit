const filters = [
  { id: "liquid-xs", blur: 1.1 },
  { id: "liquid-sm", blur: 4 },
  { id: "liquid-lg", blur: 13 },
];

export function LiquidFilters() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      {filters.map(({ id, blur }) => (
        <filter key={id} id={id} colorInterpolationFilters="sRGB" {...(id === "liquid-lg" ? { filterUnits: "userSpaceOnUse", x: -1600, y: -1200, width: 4000, height: 3000 } : { x: "-20%", y: "-20%", width: "140%", height: "140%" })}>
          <feGaussianBlur stdDeviation={blur} />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" />
        </filter>
      ))}
    </svg>
  );
}
