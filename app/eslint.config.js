import tseslint from 'typescript-eslint'

const layer = (dir, allowed, message) => ({
  files: [`src/${dir}/**/*.ts`],
  ignores: ['**/*.test.ts'],
  rules: {
    'no-restricted-imports': ['error', { patterns: [{ regex: `^(?!${allowed})`, message }] }],
  },
})

const TOOL_COMMENT = /^!|^\/\s*<reference|^\s*(@ts-expect-error|eslint-(disable|enable)|@vite-ignore|[#@]__PURE__|@license|v8 ignore)/
const noComments = {
  create: (context) => ({
    Program() {
      for (const comment of context.sourceCode.getAllComments())
        if (!TOOL_COMMENT.test(comment.value)) context.report({ loc: comment.loc, message: 'No code comments; put the fact in a name or docs/.' })
    },
  }),
}

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'screenshots', '.venv-video', '.video-cache'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,js}'],
    ignores: ['src/content/mocap/!(clip).ts'],
    plugins: { local: { rules: { 'no-comments': noComments } } },
    rules: { 'local/no-comments': 'error' },
  },
  layer('core', '\./', 'core/ imports only core/. Pass data in instead.'),
  layer('content', '\./|\.\./(core|mocap)/|\.\./\.\./core/','content/ imports only content/ and core/.'),
  layer('ui', '\./|\.\./(core|content)/', 'ui/ imports only ui/, content/ and core/.'),
  {
    files: ['src/core/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: 'core/ is deterministic.' },
        { object: 'Date', property: 'now', message: 'core/ takes the day number as an argument.' },
      ],
      'no-restricted-syntax': ['error', {
        selector: ':matches(Program, ExportNamedDeclaration) > VariableDeclaration[kind="let"]',
        message: 'No module-level mutable state in core/.',
      }],
    },
  },
)
