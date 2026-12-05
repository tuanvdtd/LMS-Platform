import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Sinh từ postinstall (pdfjs wasm), không phải code của mình.
    "public/pdfjs/**",
    // Skill cài cho agent (đã gitignore), không phải code sản phẩm.
    ".agents/**",
  ]),
]);

export default eslintConfig;
