import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist", "node_modules"] },

  // Application code — runs in the browser.
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    settings: { react: { version: "18.3" } },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Counts <Foo /> as a use of the `Foo` variable.
      "react/jsx-uses-vars": "error",
      "react/jsx-uses-react": "off",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "no-unused-vars": ["warn", { varsIgnorePattern: "^[A-Z_]" }],
    },
  },

  // shadcn-style primitives export both a component and its cva variants,
  // which trips the fast-refresh rule. That pattern is intentional here.
  {
    files: ["src/components/ui/**/*.jsx"],
    rules: { "react-refresh/only-export-components": "off" },
  },

  // Build and tooling config — runs in Node, not the browser.
  {
    files: ["*.config.js", "eslint.config.js"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: { ...globals.node },
      sourceType: "module",
    },
    rules: { ...js.configs.recommended.rules },
  },
];
