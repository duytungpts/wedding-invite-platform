import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    files: ["src/**/*.ts"],
    extends: [tseslint.configs.base],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["next", "next/*"], message: "core phải thuần framework — cấm Next.js" },
            { group: ["drizzle-orm", "drizzle-orm/*"], message: "core phải thuần framework — cấm Drizzle (adapter nằm ở apps/web)" },
            { group: ["sharp"], message: "core phải thuần framework — cấm sharp (adapter nằm ở apps/web)" },
          ],
        },
      ],
    },
  },
  {
    // zod chỉ được dùng trong shared-kernel (schema hợp đồng ở mép)
    files: ["src/**/*.ts"],
    ignores: ["src/shared-kernel/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["next", "next/*"], message: "core phải thuần framework — cấm Next.js" },
            { group: ["drizzle-orm", "drizzle-orm/*"], message: "core phải thuần framework — cấm Drizzle" },
            { group: ["sharp"], message: "core phải thuần framework — cấm sharp" },
            { group: ["zod", "zod/*"], message: "zod chỉ dùng trong shared-kernel" },
          ],
        },
      ],
    },
  },
);
