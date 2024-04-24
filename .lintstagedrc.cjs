/** @type {import('lint-staged').Config} */
const config = {
  "*.js": "eslint --cache --fix",
  "*.{js,css,md}": "prettier --write",
};

module.exports = config;
