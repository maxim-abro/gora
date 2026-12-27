import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import path from 'node:path'

const boundary = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const from = path.relative(process.cwd(), context.filename).split(path.sep).join('/')
    // Integration tests compare the real Nuxt catalog with the API's achievement rules.
    if (from.startsWith('apps/backend/test/')) return {}
    const unit = from.split('/').slice(0, 2).join('/')
    const check = node => {
      const source = node.source?.value
      if (typeof source !== 'string') return
      const resolved = source.startsWith('.')
        ? path.posix.normalize(path.posix.join(path.posix.dirname(from), source))
        : source
      const destination = resolved.split('/').slice(0, 2).join('/')
      const forbidden =
        (destination.startsWith('apps/') && destination !== unit) ||
        (unit === 'apps/backend' && /^(?:@gora\/web|packages\/web)(\/|$)/.test(resolved)) ||
        (unit === 'packages/shared' && /^(?:@gora\/web|packages\/web)(\/|$)/.test(resolved)) ||
        (unit.startsWith('packages/') && /^(nuxt|element-plus|#app|@nestjs\/|~\/)/.test(source))
      if (forbidden)
        context.report({
          node,
          message: 'Нарушена граница приложения. Вынеси общий контракт в @gora/shared.',
        })
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      CallExpression(node) {
        if (node.callee.name === 'require') check({ source: node.arguments[0], loc: node.loc })
      },
    }
  },
}
export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.nuxt/**',
      '**/.output/**',
      '**/public/**',
      '**/.data/**',
      '**/coverage/**',
    ],
  },
  {
    files: ['**/*.{ts,vue,cjs,mjs,js}'],
    plugins: { gora: { rules: { boundary } } },
    rules: {
      'gora/boundary': 'error',
      'no-debugger': 'error',
      'no-dupe-else-if': 'error',
      'no-duplicate-case': 'error',
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
      'no-constant-binary-expression': 'error',
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
    },
  },
  { files: ['**/*.ts'], languageOptions: { parser: ts.parser } },
  {
    files: ['**/*.vue'],
    plugins: { vue },
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: ts.parser, extraFileExtensions: ['.vue'] },
    },
    rules: {
      'vue/no-mutating-props': 'error',
      'vue/valid-v-for': 'error',
      'vue/no-duplicate-attributes': 'error',
      'vue/no-side-effects-in-computed-properties': 'error',
    },
  },
]
