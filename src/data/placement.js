// Placement test for practising engineers. It decides which module an
// engineer starts from. The server scores it (server/placement.js), so the
// answers below are also the key. Three questions per module, then three
// short writing tasks, each covering a group of modules.

export const placementQuestions = [
  // Module 1. The profession
  { m: 1, q: 'A power engineer at a thermal power plant ___ the operation of the turbines and generators.', options: ['supervise', 'supervises', 'is supervise'], answer: 1 },
  { m: 1, q: 'Which sentence describes work happening now, not a usual duty?', options: ['I check the relay settings every month.', 'This week I am commissioning a new substation.', 'Our team maintains the 10 kV network.'], answer: 1 },
  { m: 1, q: 'In a cover email for a job, where do you write about your bachelor’s degree and internship?', options: ['Qualifications and experience', 'Salary expectations', 'The subject line only'], answer: 0 },

  // Module 2. Safety
  { m: 2, q: 'Before you start work on a circuit, you ___ isolate it and check that it is dead.', options: ['must', 'can', 'don’t have to'], answer: 0 },
  { m: 2, q: 'Which step comes first in a lockout-tagout procedure?', options: ['Test the equipment to confirm it is de-energized', 'Notify the people affected and identify the energy sources', 'Remove the lock and the tag'], answer: 1 },
  { m: 2, q: 'A warning sign says “Do not touch: live parts”. “Live” means…', options: ['connected to a voltage', 'disconnected and earthed', 'new and not yet installed'], answer: 0 },

  // Module 3. Components and circuits
  { m: 3, q: 'A ___ is a component that lets current flow in one direction only.', options: ['capacitor', 'diode', 'resistor'], answer: 1 },
  { m: 3, q: 'Most cables in buildings ___ from copper because it has low resistance.', options: ['make', 'are made', 'are making'], answer: 1 },
  { m: 3, q: 'A contactor is a device ___ switches a motor on and off by an electrical signal.', options: ['who', 'where', 'which'], answer: 2 },

  // Module 4. Measurement and testing
  { m: 4, q: 'Which instrument do you use to measure current without disconnecting the cable?', options: ['A clamp meter', 'A megohmmeter', 'An oscilloscope'], answer: 0 },
  { m: 4, q: 'The measured value was 235 V and the rated value is 230 V. The deviation is…', options: ['about 2 %', 'about 20 %', 'exactly 5 %'], answer: 0 },
  { m: 4, q: 'The insulation resistance of cable A (500 MΩ) is ___ than that of cable B (50 MΩ).', options: ['more high', 'higher', 'the highest'], answer: 1 },

  // Module 5. Generation and renewables
  { m: 5, q: 'In a solar power plant, which device converts DC from the PV modules into AC for the grid?', options: ['The inverter', 'The boiler', 'The turbine'], answer: 0 },
  { m: 5, q: 'In a thermal power plant, first the fuel is burnt in the boiler, ___ the steam drives the turbine.', options: ['then', 'although', 'unless'], answer: 0 },
  { m: 5, q: '“Installed capacity” of a wind farm means…', options: ['the maximum power it can produce', 'the energy it produced last year', 'the number of turbines'], answer: 0 },

  // Module 6. Transmission and distribution
  { m: 6, q: 'Why is electricity transmitted over long distances at high voltage?', options: ['The cables are cheaper', 'The current is lower, so the losses are lower', 'High voltage is safer for people'], answer: 1 },
  { m: 6, q: 'Which device gives a visible break when equipment is isolated for maintenance?', options: ['The circuit breaker', 'The disconnector', 'The busbar'], answer: 1 },
  { m: 6, q: 'If the breaker on the feeder ___, the consumers on that line ___ their supply.', options: ['trips … will lose', 'will trip … lose', 'tripped … will lose'], answer: 0 },

  // Module 7. Installation, maintenance, troubleshooting
  { m: 7, q: 'We ___ the faulty contactor yesterday, and the motor has worked normally since then.', options: ['have replaced', 'replaced', 'replace'], answer: 1 },
  { m: 7, q: 'A thermal camera shows one terminal at 95 °C and the others at 40 °C. The most likely root cause is…', options: ['a loose connection', 'a low supply frequency', 'a new spare part'], answer: 0 },
  { m: 7, q: 'Which sentence fits a fault report best?', options: ['The pump is broken, please help.', 'At 14:20 the breaker QF3 tripped; the cause was an overheated cable lug.', 'Maybe something happened with the pump.'], answer: 1 },

  // Module 8. Automation and smart grids
  { m: 8, q: 'In a control system, a ___ measures a value and sends a signal to the PLC.', options: ['sensor', 'actuator', 'busbar'], answer: 0 },
  { m: 8, q: 'SCADA lets the dispatcher ___ the substations from the control room.', options: ['monitor and control', 'install and commission', 'measure the earth resistance of'], answer: 0 },
  { m: 8, q: 'With smart meters, the company ___ be able to read consumption remotely next year.', options: ['will', 'is', 'has'], answer: 0 },
]

export const placementTasks = [
  {
    id: 'w1', modules: [1, 2], minWords: 40,
    prompt: 'Introduce yourself to a new foreign colleague: your job, your main duties, and one safety rule that everyone must follow at your workplace.',
    hint: '4–6 sentences.',
  },
  {
    id: 'w2', modules: [3, 4, 5], minWords: 40,
    prompt: 'Describe one piece of equipment you work with (for example a transformer, a motor or a measuring instrument): what it is made of, what it does, and how you test or check it.',
    hint: '4–6 sentences.',
  },
  {
    id: 'w3', modules: [6, 7, 8], minWords: 50,
    prompt: 'Write a short report to your manager about a fault: what happened and when, the cause you found, what you did, and what you will do to stop it happening again.',
    hint: '5–7 sentences.',
  },
]

// A module counts as known when the engineer answers at least this many of
// its three questions correctly (and, with the AI check, writes well enough
// in the task for its group).
export const PLACEMENT_RULES = { knownWithWriting: 2, knownWithoutWriting: 3, writingPass: 3 }
