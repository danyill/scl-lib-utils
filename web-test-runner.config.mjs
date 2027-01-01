import { esbuildPlugin } from "@web/dev-server-esbuild";

export default /** @type {import("@web/test-runner").TestRunnerConfig} */ ({
  files: ["**/*.spec.ts", "!node_modules/**/*.spec.ts"],
  plugins: [esbuildPlugin({ ts: true })],
  nodeResolve: { exportConditions: ["browser", "development"] },
});
