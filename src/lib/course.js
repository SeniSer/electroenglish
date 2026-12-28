import content from '../data/content.json'

export const modules = content.modules
export const getModule = (n) => modules.find((m) => m.n === Number(n))

// "Book 2, Unit 4 Diagrams; Book 2, Unit 8 ..." -> ['Book 2, Unit 4 Diagrams', ...]
export const unitsOf = (m) => m.units.split(';').map((s) => s.trim()).filter(Boolean)

// One-word names for the places where a full title does not fit.
export const shortTitles = {
  1: 'Profession', 2: 'Safety', 3: 'Circuits', 4: 'Testing',
  5: 'Generation', 6: 'Networks', 7: 'Maintenance', 8: 'Automation',
}

export const PASS_MARK = 70

// The two weeks of the 16-week plan that belong to a module.
export const weeksOf = (n) => `${n * 2 - 1}–${n * 2}`

// Modules before the start module of an engineer's placement test count as
// done; the learner does not need to pass their tests.
export const skippedByPlacement = (data, n) => (data.placement?.result?.start || 1) > Number(n)

export const moduleStatus = (data, n) => {
  if (skippedByPlacement(data, n)) return 'done'
  const test = data.tests[n]
  if (test && test.best >= PASS_MARK) return 'done'
  const unitsDone = unitsOf(getModule(n)).filter((_, i) => data.units[`${n}-${i}`]).length
  if (unitsDone > 0 || test) return 'now'
  return 'todo'
}

// The module to continue with: the first one that is not done.
export const currentModule = (data) => modules.find((m) => moduleStatus(data, m.n) !== 'done') || modules.at(-1)

// Study hours from the progress log: c coursebook, g guide, w website.
const hoursIn = (value) => Number.parseFloat(value) || 0
export const hoursLogged = (data) => modules.reduce((total, m) => {
  const entry = data.log[m.n] || {}
  return { c: total.c + hoursIn(entry.c), g: total.g + hoursIn(entry.g), w: total.w + hoursIn(entry.w) }
}, { c: 0, g: 0, w: 0 })

export const shuffle = (list) => {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Strip "(US: grounding)"-style notes so the answer options stay short.
export const plain = (s) => s.replace(/\s*\(.*?\)/g, '').replace('†', '').trim()
