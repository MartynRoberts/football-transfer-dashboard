import { fileURLToPath } from "node:url";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          basePath: fileURLToPath(new URL(".", import.meta.url)),
          zones: [
            { target: "./src/features", from: "./src/app" },
            {
              target: ["./src/components", "./src/config", "./src/lib", "./src/utils"],
              from: ["./src/app", "./src/features"],
            },
            {
              target: ["./src/components", "./src/features"],
              from: ["./src/lib/sync", "./src/lib/transfermarkt.ts"],
            },
            { target: "./src/components", from: "./src/lib/prisma.ts" },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "storybook-static/**",
    "coverage/**",
  ]),
]);

export default eslintConfig;
