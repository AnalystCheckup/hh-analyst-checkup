export default {
  extends: ['stylelint-config-standard-scss'],
  plugins: ['stylelint-order'],
  rules: {
    'at-rule-empty-line-before': null,
    'declaration-empty-line-before': null,
    'order/order': ['custom-properties', 'dollar-variables', 'declarations', 'rules', 'at-rules'],
    'selector-class-pattern': [
      '^[a-z][a-z0-9-]*(?:__(?:[a-z0-9]+-?)+)?(?:--(?:[a-z0-9]+-?)+)?$',
      {
        message: 'Use kebab-case or BEM class names.',
      },
    ],
    'value-keyword-case': [
      'lower',
      {
        ignoreKeywords: ['optimizeLegibility'],
      },
    ],
  },
}
