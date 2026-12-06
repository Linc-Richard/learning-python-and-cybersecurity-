// Temporary inspection helper (prints current curriculum inventory).
import { createRequire } from 'node:module'
import { readFileSync, readdirSync } from 'node:fs'

const require = createRequire(import.meta.url)

const files = readdirSync('src/data/levels').filter((f) => f.endsWith('.js')).sort()
for (const f of files) {
  let c = readFileSync('src/data/levels/' + f, 'utf8')
  c = c.replace(/export default\s+([A-Za-z_][A-Za-z0-9_]*)?\s*$/, 'module.exports = $1;')
  const mod = { exports: {} }
  new Function('module', 'exports', c)(mod, mod.exports)
  const lvl = mod.exports
  console.log('== LEVEL ' + lvl.number + ' "' + lvl.title + '"')
  for (const L of lvl.lessons) {
    const types = {}
    for (const e of L.exercises) types[e.type] = (types[e.type] || 0) + 1
    const has = [
      L.content ? 'content' : '',
      L.objectives ? 'objectives' : '',
      L.syntax ? 'syntax' : '',
      L.examples ? 'examples' : '',
      L.commonMistakes ? 'mistakes' : '',
      L.miniChallenge ? 'challenge' : '',
    ].filter(Boolean).join(',')
    console.log(
      `  ${L.id} | ${L.title} | ${L.minutes}min | ex:${L.exercises.length} ${JSON.stringify(types)} | has:${has}`,
    )
  }
}