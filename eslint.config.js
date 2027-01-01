// Only the two classic hooks rules, so the eslint-disable comments in the stories mean something.
// TypeScript 7 has no JS API for typescript-eslint, so Babel parses the TS and JSX (no type info needed).
import babelParser from "@babel/eslint-parser";
import reactHooks from "eslint-plugin-react-hooks";

const parse = (plugins) => ({
  parser: babelParser,
  parserOptions: { requireConfigFile: false, babelOptions: { babelrc: false, configFile: false, parserOpts: { plugins } } },
});

export default [
  { ignores: ["dist/**", "node_modules/**", "public/**", "prototype/**", "test-results/**", "playwright-report/**", "tools/workflows/**", "scripts/voice/.venv/**"] },
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    linterOptions: { reportUnusedDisableDirectives: "off" },
    rules: {
      "no-unused-vars": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  // Playwright fixtures call their callback `use`, which is not a React hook.
  { files: ["tests/play-e2e/**", "tests/e2e/**"], rules: { "react-hooks/rules-of-hooks": "off" } },
  { files: ["**/*.ts"], languageOptions: parse(["typescript"]) },
  { files: ["**/*.tsx"], languageOptions: parse(["typescript", "jsx"]) },
];
