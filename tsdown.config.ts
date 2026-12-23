import { defineConfig } from "tsdown";

/**
 * Tsdown configuration
 *
 * @see {@link https://tsdown.dev Tsdown documentation}
 */
// noinspection JSUnusedGlobalSymbols
export default defineConfig({
  entry: ["src/index.ts"],
  platform: "node",
  format: "esm",
  target: "node24",
  outExtensions() {
    return {
      js: ".js",
    };
  },
  deps: {
    alwaysBundle: ["@actions/core", "@actions/github"],
    onlyBundle: false,
  },
  minify: true,
  clean: true,
});
