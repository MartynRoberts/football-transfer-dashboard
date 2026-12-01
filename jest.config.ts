import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  clearMocks: true,
  coverageProvider: "v8",
  coverageThreshold: {
    global: { branches: 60, functions: 55, lines: 60, statements: 60 },
    "./lib/transfers/**/*.ts": {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
  setupFilesAfterEnv: ["<rootDir>/test/setup.tsx"],
  testEnvironment: "jsdom",
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/"],
};

const resolveJestConfig = createJestConfig(config);

export default async function getJestConfig() {
  const resolved = await resolveJestConfig();
  return {
    ...resolved,
    // MSW uses ESM-only dependencies that need Jest's existing SWC transform.
    transformIgnorePatterns: resolved.transformIgnorePatterns?.map((pattern) =>
      pattern.replace("/node_modules/", "/node_modules/(?!(rettime|until-async|@open-draft/deferred-promise)/)"),
    ),
  };
}
