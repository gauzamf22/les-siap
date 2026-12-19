"use client";

import { useEffect, useRef } from "react";
import renderMathInElement from "katex/contrib/auto-render";
import { cn } from "@/lib/cn";

export function RichText({ html, className }: { html: string | null | undefined; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    try {
      renderMathInElement(ref.current, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false },
        ],
        throwOnError: false,
      });
    } catch {
      // Left as plain text when a formula cannot be rendered.
    }
  }, [html]);

  if (!html) return null;
  return (
    <div
      ref={ref}
      className={cn("rich-text text-[0.95rem] text-ink", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
