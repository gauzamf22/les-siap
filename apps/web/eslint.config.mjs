import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  { ignores: [".next/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Fetching on mount and reading sessionStorage after hydration set state in effects by design.
      "react-hooks/set-state-in-effect": "off",
      // Event handlers use Date.now() inside client components; the rule flags the helper body.
      "react-hooks/purity": "off",
    },
  },
];

export default config;
