import { extraTestQuestions } from '../data/practice.js'
import { getModule, plain, shuffle } from './course.js'

const LANG_NAME = { ru: 'Russian', kz: 'Kazakh' }

// A module test: the questions written for the module, then vocabulary questions
// built from the module's key vocabulary list.
export const buildTest = (n, lang = 'ru', vocabCount = 6) => {
  const m = getModule(n)
  const vocab = m.vocab.filter((v) => v[lang])
  const picked = shuffle(vocab).slice(0, vocabCount)
  const vocabQs = picked.map((v) => {
    const wrong = shuffle(vocab.filter((x) => x.en !== v.en)).slice(0, 2)
    const opts = shuffle([v, ...wrong])
    return {
      q: `What is “${plain(v.en)}” in ${LANG_NAME[lang]}?`,
      options: opts.map((o) => plain(o[lang])),
      answer: opts.indexOf(v),
      explain: `${plain(v.en)}: ${plain(v[lang])}.`,
      review: `Module ${n} key vocabulary`,
    }
  })
  return [...(extraTestQuestions[n] || []), ...vocabQs]
}
