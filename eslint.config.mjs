// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  rules: {
    // Bodies of brace-less if/else/for/while go on the next line:
    //   if (x)
    //     return;
    '@stylistic/nonblock-statement-body-position': ['error', 'below'],
    // Brace-less bodies are allowed only when they fit on one line
    'curly': ['error', 'multi-or-nest', 'consistent'],
  },
});
