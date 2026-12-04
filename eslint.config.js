import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist",
      "dist-pages",
      "coverage",
      "test-results",
      "playwright-report",
      "docs",
      // Unattended batch state (git-ignored; skill batch-tasks).
      ".batch",
      ".batch-*",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ["src/**/*.tsx"],
    ...reactHooks.configs.flat["recommended-latest"],
  },
  {
    files: ["eslint.config.js", "scripts/**/*.mjs", ".claude/skills/**/*.mjs"],
    ...tseslint.configs.disableTypeChecked,
  },
);
