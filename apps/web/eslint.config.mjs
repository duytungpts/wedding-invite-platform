import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    files: ["src/**/*.ts", "src/**/*.tsx", "scripts/**/*.ts", "tests/**/*.ts"],
    extends: [tseslint.configs.base],
  },
  {
    ignores: [".next/**", "dist-scripts/**", "node_modules/**"],
  },
);
