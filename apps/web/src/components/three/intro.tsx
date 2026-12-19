"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Intro3D = dynamic(() => import("./intro-3d").then((mod) => mod.Intro3D), { ssr: false });

const KEY = "lessiap.intro.v1";

export function Intro() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setShow(true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => finish(), reduced ? 800 : 4200);
    function finish() {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        // Storage can be blocked in private mode; the intro still closes.
      }
      document.body.style.overflow = previous;
      setShow(false);
      window.clearTimeout(timer);
    }
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, []);

  if (!show) return null;
  return (
    <Intro3D
      onDone={() => {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          // Ignore storage failures.
        }
        document.body.style.overflow = "";
        setShow(false);
      }}
    />
  );
}
