"use client";

import { useEffect } from "react";

/** Pings the API while the visitor types, so serverless cold starts finish before submit. */
export function ApiWarmup() {
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/health", { credentials: "omit", signal: controller.signal }).catch(() => {});
    return () => controller.abort();
  }, []);
  return null;
}
