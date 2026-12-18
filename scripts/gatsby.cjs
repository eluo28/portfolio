// Gatsby 3 uses Webpack 4's legacy hashing algorithm on Node 17+.
// Keep the compatibility flag scoped to this child instead of global NODE_OPTIONS.
const { spawnSync } = require("child_process")
const legacy = Number(process.versions.node.split(".")[0]) >= 17
const result = spawnSync(
  process.execPath,
  [
    ...(legacy ? ["--openssl-legacy-provider"] : []),
    require.resolve("gatsby/cli.js"),
    ...process.argv.slice(2),
  ],
  { stdio: "inherit", env: process.env }
)
if (result.error) console.error(result.error.message)
process.exit(result.status === null ? 1 : result.status)
