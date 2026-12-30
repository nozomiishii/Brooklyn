// @see https://oxc.rs/docs/guide/usage/formatter/config
// @see https://github.com/nozomiishii/config
import config from "@nozomiishii/config/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
  ignorePatterns: [
    ...(config.ignorePatterns ?? []),
    // Xcode が Assets.xcassets 配下の Contents.json を独自形式で書き出すため
    "**/*.xcassets/**",
  ],
});
