// Wordmark: "مدار" drawn from the same outlines as the numerals on the dials.
const WORD =
  "M-85 150Q-32.3 164.0 1.5 161.7Q35.3 159.3 54.0 145.3Q72.7 131.3 79.7 110.2Q86.7 89.0 86.7 66.7V-288.3L200.0 -313.3V60Q200 113 177.5 146.5Q155 180 119.0 195.5Q83 211 43.5 210.0Q4 209 -30.5 193.5Q-65 178 -85 150ZM458.3 -58.0Q452.3 -36.0 429.5 -20.2Q406.7 -4.3 376.2 1.7Q345.7 7.7 317.2 1.2Q288.7 -5.3 269.3 -26.5Q250.0 -47.7 250.0 -86.7V-775.0L363.3 -800.0V-86.7Q363.3 -66.3 374.3 -57.5Q385.3 -48.7 401.3 -47.5Q417.3 -46.3 433.3 -50.2Q449.3 -54.0 458.3 -58.0ZM483 0 551.0 -113.3H1164.7Q1165.7 -150.3 1148.2 -175.2Q1130.7 -200.0 1074.7 -200.0H593L733.0 -433.3L743.0 -426.3L691.0 -313.3H1074.7Q1138.0 -313.3 1176.8 -296.3Q1215.7 -279.3 1237.0 -250.8Q1258.3 -222.3 1266.8 -186.8Q1275.3 -151.3 1277.0 -113.3H1398.0V0ZM1358 0V-113.3H1558.0L1617.0 0.0ZM1615.4 0.0Q1572.5 0.0 1536.9 -21.0Q1501.3 -42.0 1479.8 -77.9Q1458.3 -113.9 1458.3 -156.6Q1458.3 -200.3 1479.8 -235.9Q1501.3 -271.5 1537.0 -292.4Q1572.7 -313.3 1615.5 -313.3Q1658.3 -313.3 1693.7 -292.3Q1729.0 -271.3 1750.0 -235.9Q1771.0 -200.4 1771.0 -156.7Q1771.0 -113.7 1750.0 -77.8Q1729.0 -42.0 1693.7 -21.0Q1658.3 0.0 1615.4 0.0ZM1615.3 -113.3Q1633.7 -113.3 1646.0 -125.9Q1658.3 -138.5 1658.3 -156.7Q1658.3 -174.9 1646.0 -187.4Q1633.7 -200.0 1615.3 -200.0Q1597.0 -200.0 1584.3 -187.4Q1571.7 -174.9 1571.7 -156.7Q1571.7 -138.5 1584.3 -125.9Q1597.0 -113.3 1615.3 -113.3Z";

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-90 -805 1866 1020" fill="currentColor" fillRule="nonzero" aria-hidden="true">
      <path d={WORD} />
    </svg>
  );
}

// The twelve-lobed bezel as a line, starting at twelve o'clock.
const LOBES = (() => {
  const points: string[] = [];
  for (let i = 0; i <= 360; i++) {
    const a = (i / 360) * Math.PI * 2 - Math.PI / 2;
    const r = 43.5 + 5 * Math.pow(Math.abs(Math.cos(a * 6)), 0.75);
    points.push(`${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
})();

export function Lobes({ className, track = false }: { className?: string; track?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
      {track && <path d={LOBES} strokeWidth="1.4" opacity="0.28" />}
      <path className="lobes-line" d={LOBES} strokeWidth="2" pathLength={1} />
    </svg>
  );
}
