import content from '../data/content.json'
import { extraTerms } from '../data/glossary-extra.js'

// Verbs are listed under the verb, without "to".
const sortKey = (g) => g.en.replace(/^to /, '').toLowerCase()

export const firstLetter = (g) => sortKey(g)[0].toUpperCase()

// A term can belong to several modules: "1, 7".
export const inModule = (g, n) => g.m.split(',').some((x) => x.trim() === String(n))

const extra = Object.entries(extraTerms).flatMap(([m, rows]) => rows.map(([en, kz, ru]) => ({ en, kz, ru, m })))

// The guide's key vocabulary plus the terms added for the website.
export const glossary = [...content.glossary, ...extra].sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en'))

// A module's flashcards: its key vocabulary, then the extra terms the learner saved.
export const deckOf = (m, words) => [...m.vocab, ...extra.filter((g) => inModule(g, m.n) && words[g.en])]
