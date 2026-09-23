const { ESLint } = require("eslint");

// see https://github.com/okonet/lint-staged#how-can-i-ignore-files-from-eslintignore-
// for explanation. ESLint 8 removed CLIEngine; ESLint#isPathIgnored is the replacement.
const cli = new ESLint();

module.exports = {
  "*.{js,ts,tsx}": async files => {
    const isIgnored = await Promise.all(files.map(file => cli.isPathIgnored(file)));
    const filtered = files.filter((_, index) => !isIgnored[index]);
    return filtered.length === 0
      ? []
      : "eslint --max-warnings=0 --fix " + filtered.join(" ");
  },
  "*.{css,scss,json,md,html,yml}": ["prettier --write"],
};
