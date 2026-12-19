"use client";

import { useEffect, useRef } from "react";

interface EyesProps {
  cx?: number;
  cy?: number;
  gap?: number;
  r?: number;
  track?: boolean;
}

export function Eyes({ cx = 78, cy = 96, gap = 34, r = 13, track = true }: EyesProps) {
  const left = useRef<SVGGElement>(null);
  const right = useRef<SVGGElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      target.current = { x: nx * 3, y: ny * 2.4 };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    let frame = 0;
    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.12;
      current.current.y += (target.current.y - current.current.y) * 0.12;
      const dx = current.current.x.toFixed(2);
      const dy = current.current.y.toFixed(2);
      if (left.current) left.current.setAttribute("transform", `translate(${dx} ${dy})`);
      if (right.current) right.current.setAttribute("transform", `translate(${dx} ${dy})`);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [track]);

  return (
    <>
      {[0, 1].map((side) => (
        <g key={side} ref={side === 0 ? left : right} transform="translate(0 0)">
          <ellipse cx={cx + side * gap} cy={cy} rx={r} ry={r * 1.08} fill="#FBF6E9" />
          <circle cx={cx + side * gap} cy={cy} r={r * 0.52} fill="#0B3D2E" />
          <circle cx={cx + side * gap + r * 0.2} cy={cy - r * 0.24} r={r * 0.16} fill="#FBF6E9" />
        </g>
      ))}
    </>
  );
}
