// The crew: four power engineers who guide the learner through the site.
// How they are drawn is in src/components/Engineer.jsx.

export const crew = {
  timur: {
    name: 'Timur', role: 'line engineer',
    lines: [
      'Hi, I’m Timur. I repair overhead lines. Before I climb, I check that the line is dead.',
      'My favourite tool is the hot stick. It is a long insulated rod, so my hands stay far from live parts.',
      'Bad weather, good English. That is how we find a fault fast.',
    ],
  },
  aru: {
    name: 'Aru', role: 'dispatcher',
    lines: [
      'Hello, Aru here, from the dispatch centre. I say every message twice, so nobody switches the wrong feeder.',
      'Repeat it back to me, please. In my job that is not rude. It is safe.',
      'From my desk I see the whole network. You will learn to describe it in Module 6.',
    ],
  },
  dana: {
    name: 'Dana', role: 'test engineer',
    lines: [
      'I’m Dana. I test equipment and write the report. No reading, no result.',
      'Test before you touch. It works for circuits and for new words.',
      'A wrong answer is only a measurement. Write it down and test again.',
    ],
  },
  bolat: {
    name: 'Bolat', role: 'chief engineer',
    lines: [
      'Good day. I’m Bolat. Thirty years in power plants, and I still learn five new words a week.',
      'Read the drawing first, then ask questions. A good question saves a day of work.',
      'Slow is fine. A generator also needs time before it takes the load.',
    ],
  },
}

export const crewIds = Object.keys(crew)

// Who guides each module.
const guides = { 1: 'bolat', 2: 'timur', 3: 'dana', 4: 'dana', 5: 'bolat', 6: 'aru', 7: 'timur', 8: 'aru' }
export const guideOf = (n) => guides[n] || 'timur'

const RIGHT = ['Good reading.', 'That’s it.', 'Clean contact.', 'Well done.']
const WRONG = ['No problem, read this and go on.', 'Good to find it now, not on site.', 'Everyone trips on this one.']

// What the guide says after an answer. `streak` is the number of right answers in a row.
export const answerLine = (right, index, streak) => {
  if (!right) return WRONG[index % WRONG.length]
  if (streak >= 3) return `${streak} in a row!`
  return RIGHT[index % RIGHT.length]
}
