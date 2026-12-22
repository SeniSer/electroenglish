// Practice written for the website. Add more modules in the same shape.
// Sources: the guide's Task B and keys (Part 3, section 3.4) and the module texts.

export const grammarPractice = {
  6: {
    title: 'Cause and effect; the first conditional',
    rule: 'If + present simple, will + verb. Use so, therefore, results in or causes to join a cause and its effect.',
    grammarSection: 6,
    items: [
      { text: 'If QF4 (trip), the water pumping station (lose) its supply.', options: ['trips … will lose', 'will trip … loses', 'tripped … would lose'], answer: 'trips … will lose' },
      { text: 'If we (not / replace) this transformer, it (fail) next winter.', options: ["won't replace … fails", "don't replace … will fail", "didn't replace … will fail"], answer: "don't replace … will fail" },
      { text: 'The dispatcher (call) the team if the fault (not / clear) in ten minutes.', options: ["calls … won't be cleared", "will call … won't be cleared", "will call … isn't cleared"], answer: "will call … isn't cleared" },
      { text: 'The voltage is increased, ___ the current in the line is reduced.', options: ['so', 'because', 'if'], answer: 'so' },
      { text: 'A tree falls on an overhead line, which ___ a short circuit.', options: ['causes', 'is caused', 'because of'], answer: 'causes' },
      { text: 'The load on the transformer is too high for a long time, which ___ overheating.', options: ['results in', 'results from', 'so'], answer: 'results in' },
    ],
  },
}

export const extraTestQuestions = {
  6: [
    { q: 'Why is electricity transmitted over long distances at high voltage?', options: ['The cables are cheaper', 'The same power flows with a lower current, so the losses are lower', 'High voltage is safer for people near the line'], answer: 1,
      explain: 'Power depends on voltage and current. Higher voltage means lower current, and the losses depend on the square of the current.', review: 'Task A: From the power plant to the consumer' },
    { q: 'Which device gives a visible break when equipment is isolated for maintenance?', options: ['The circuit breaker', 'The disconnector', 'The busbar'], answer: 1,
      explain: 'The disconnector gives a visible break. The circuit breaker switches off load and fault currents.', review: 'Task E: the model description of Figure 1' },
    { q: 'If QF2 ___, the whole 10 kV busbar ___ de-energized.', options: ['opens … will be', 'will open … is', 'opened … will be'], answer: 0,
      explain: 'First conditional: if + present simple, will + verb.', review: 'Grammar for Engineers: cause and effect; conditionals' },
    { q: 'In “A call from the dispatch centre”, what does the dispatcher tell the operator?', options: ['Switch feeder three on again at once', 'Don’t switch feeder three on until the line team gives an instruction', 'Open all the feeders'], answer: 1,
      explain: '“Don’t switch the feeder on again. I’m sending the line team to inspect it.”', review: 'Listening: A call from the dispatch centre' },
    { q: 'A notice says: “The supply will be interrupted from 09:00 to 15:00.” What does it mean?', options: ['There will be no electricity for six hours', 'The voltage will be lower for six hours', 'The bill will change'], answer: 0,
      explain: 'Interrupted means stopped for a time. This is a planned outage.', review: 'Task C: explaining an outage notice' },
  ],
}
