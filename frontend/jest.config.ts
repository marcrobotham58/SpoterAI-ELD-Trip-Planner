import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^next/dynamic$": "<rootDir>/src/__mocks__/next-dynamic.tsx",
    "^@/(.*)$": "<rootDir>/src/$1",
    // Stub browser-only libraries so they don't break Node/Jest
    "^leaflet(.*)$": "<rootDir>/src/__mocks__/leaflet.ts",
    "^react-leaflet(.*)$": "<rootDir>/src/__mocks__/react-leaflet.tsx",
    "^jspdf$": "<rootDir>/src/__mocks__/jspdf.ts",
  },
  testMatch: ["**/*.test.ts", "**/*.test.tsx"],
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/*.d.ts", "!src/__mocks__/**"],
};

export default createJestConfig(config);
