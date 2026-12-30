import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'

// ESLint finds likely bugs, such as unused variables and wrong use of React hooks.
// Prettier does the formatting, so no style rules here.
export default [
  { ignores: ['dist/', 'node_modules/'] },

  js.configs.recommended,

  // The app runs in the browser.
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  { files: ['src/**/*.{js,jsx}'], ...reactHooks.configs.flat.recommended },

  // The build and the config files run in Node.
  {
    files: ['build/**/*.js', '*.js'],
    languageOptions: { globals: globals.node },
  },
]
