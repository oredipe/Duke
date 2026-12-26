import next from "@next/eslint-plugin-next";
import ts from "typescript-eslint";

export default [
  {
    ignores: [
      "apps/web/public/pendoya-preview/**",
      "site/out/**",
      "**/.next/**",
      "**/.expo/**",
      "**/dist/**",
      "**/next-env.d.ts",
    ],
  },
  ...ts.configs.recommended,
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    plugins: { "@next/next": next },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs["core-web-vitals"].rules,
    },
    settings: { next: { rootDir: "apps/web/" } },
  },
];
