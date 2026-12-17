const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const buildDir = join(__dirname, "../build");

function readBuiltPage(route = "") {
  const file = join(buildDir, route, "index.html");
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    throw new Error(
      `Built page not found: ${file}. Run \`pnpm run build\` and try again.`,
      { cause: error },
    );
  }
}

module.exports = { buildDir, readBuiltPage };
