import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '../..')
const TOKENS: Record<string, RegExp> = {
  css: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)|(?<comment>\/\*[\s\S]*?\*\/)/g,
  html: /(?<comment>(?<!<!doctype html>)<!--[\s\S]*?-->)/gi,
  sh: /\\.|"(?:\\.|[^"\\])*"|'[^']*'|(?<=^|\s)(?<comment>#(?!!).*)/gm,
  yml: /"(?:\\.|[^"\\])*"|(?<=[\s:[,])'(?:''|[^'])*'|(?<=^|\s)(?<comment>#.*)/gm,
  py: /(?<=(?:^|:[ \t]*\n)\s*)(?<comment>"""[\s\S]*?"""|'''[\s\S]*?''')|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|(?<hash>#(?!!| type: ignore| noqa| pragma:).*)/g,
}
const language = (file: string) => (file.startsWith('.githooks/') ? 'sh' : file.split('.').at(-1)!)

const files = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter((f) => language(f) in TOKENS)
const found = files.flatMap((file) => {
  const text = readFileSync(resolve(ROOT, file), 'utf8')
  return [...text.matchAll(TOKENS[language(file)])].flatMap((m) => {
    const comment = m.groups?.comment ?? m.groups?.hash
    return comment ? [`${file}:${text.slice(0, m.index).split('\n').length} ${comment.split('\n')[0].slice(0, 80)}`] : []
  })
})
if (found.length) {
  console.error(`No code comments; put the fact in a name or docs/.\n${found.join('\n')}`)
  process.exit(1)
}
