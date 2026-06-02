export default {
  '*.{js,cjs,mjs,ts,tsx}': ['eslint --fix'],
  '*.{css,scss}': ['stylelint --fix'],
  '*.{json,md,html,yml,yaml,cjs,mjs,js,ts,tsx,scss,css}': ['prettier --write'],
}
