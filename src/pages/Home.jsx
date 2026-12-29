import { Link, useSearchParams } from 'react-router-dom'
import { Reveal } from '../components/Motion.jsx'
import { Crew } from '../components/Crew.jsx'
import { Engineer } from '../components/Engineer.jsx'
import { ModuleCircuit } from '../components/ModuleCircuit.jsx'
import { useStore } from '../store.jsx'
import { currentModule, getModule, modules, moduleStatus, weeksOf } from '../lib/course.js'
import { glossary } from '../lib/glossary.js'

const sampleTerms = ['busbar', 'single-line diagram', 'power losses', 'dispatch centre', 'arc flash']

const greetingFor = (data) => {
  const closed = modules.filter((m) => moduleStatus(data, m.n) === 'done').length
  if (closed === modules.length) return 'All eight circuits are closed. The whole town has light. Thank you, colleague!'
  if (closed) return `Welcome back! ${closed} of ${modules.length} circuits closed. Next is Module ${currentModule(data).n}.`
  return 'Welcome to the team! Pass a module test, and one of us closes its circuit for you.'
}

export const Home = () => {
  const { user, data } = useStore()
  const [params] = useSearchParams()
  const samples = sampleTerms.map((en) => glossary.find((g) => g.en.startsWith(en))).filter(Boolean)
  const m6 = getModule(6)
  // An exact excerpt from the dispatcher's line in the transcript.
  const quote = 'A tree may have fallen on the line. Don’t switch the feeder on again.'
  return (
    <>
      {params.get('deleted') && <div className="wrap" style={{ paddingTop: 20 }}><p className="success" role="status">Your account and all its progress have been deleted.</p></div>}
      <section className="band lilac">
        <div className="wrap section rise-in">
          <h1 style={{ fontSize: 'clamp(27px, 5.2vw, 60px)', lineHeight: 1.02, maxWidth: '17em', marginBottom: 36 }}>Professional English for electrical engineers</h1>
          <div className="hero-row">
            <div className="stack" style={{ '--gap': '24px' }}>
              <p className="lead">A free B1 course for students of electrical and power engineering and for engineers who use English at work. It goes with the coursebook “Career Paths: Electrical Engineering”, Books 2 and 3, and the self-study guide.</p>
              <div className="row" style={{ gap: 16 }}>
                <Link className="btn" to={user ? '/progress' : '/start'}>{user ? 'Continue my course' : 'Start here'}</Link>
                <Link className="btn line" to="/modules/1">Open Module 1</Link>
              </div>
            </div>
            <Crew greeting={greetingFor(data)} />
          </div>
          <div className="panel">
            <h2 style={{ fontSize: 22, marginBottom: 6 }}>The eight modules</h2>
            <p className="small muted" style={{ marginBottom: 20 }}>Two weeks each, 16 weeks in all. Each one ends with something you can use at work.</p>
            <ModuleCircuit />
          </div>
        </div>
      </section>

      <section className="band white">
        <Reveal className="wrap section">
          <h2 style={{ marginBottom: 12 }}>How to work through a module</h2>
          <p className="lead" style={{ marginBottom: 36 }}>About 15 hours over two weeks: 4.5 with the coursebook, 5.5 with the guide and 5 on this site. Four or five sessions of 60–90 minutes a week work better than one long one.</p>
          <ol className="cols" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {[
              ['Before: plan', 'Read the can-do objectives, rate how sure you are from 1 to 4 and look through the key words.'],
              ['During: study', 'Do the three coursebook units. After each one, check it off here. Then listen, practise grammar and record yourself.'],
              ['After: check', 'Take the module test and aim for 70 % or more. Rate yourself again and write your hours in the progress log.'],
            ].map(([t, d], i) => (
              <li key={t} style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <p style={{ font: '600 40px/1 var(--display)', color: 'var(--violet)', marginBottom: 10 }}>{i + 1}</p>
                <h3 style={{ marginBottom: 8 }}>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="band">
        <Reveal className="wrap section split">
          <Engineer who="aru" pose="explain" mood="kind" size={150} />
          <div className="main" style={{ flexBasis: 420 }}>
            <p className="small muted" style={{ marginBottom: 10 }}>Module 6 listening: {m6.listening.title}</p>
            <blockquote style={{ margin: 0, font: '600 clamp(22px, 3vw, 32px)/1.25 var(--display)', maxWidth: '28ch', textWrap: 'balance' }}>“{quote}”</blockquote>
            <p style={{ marginTop: 18 }}><b>feeder</b> – a line that takes power from a substation busbar to consumers. <span className="muted">KZ: фидер. RU: фидер (отходящая линия)</span></p>
          </div>
          <div className="side stack">
            <p>Every module has a video lesson, a listening text written for the course with its transcript, and a speaking task you record and compare with a model. Everything is open without an account.</p>
            <Link className="btn line" to="/modules/6">Listen in Module 6</Link>
          </div>
        </Reveal>
      </section>

      <section className="band white">
        <Reveal className="wrap section split">
          <div className="side stack" style={{ flexBasis: 340 }}>
            <h2>A glossary in three languages</h2>
            <p>{glossary.length} terms in English, Kazakh and Russian. Search in any language, filter by module or letter, and save words to your flashcards.</p>
            <p><Link to="/glossary">Open the glossary</Link></p>
          </div>
          <div className="main table-box">
            <table>
              <thead><tr><th scope="col">English</th><th scope="col">Kazakh</th><th scope="col">Russian</th></tr></thead>
              <tbody>{samples.map((g) => <tr key={g.en}><td style={{ fontWeight: 600 }}>{g.en}</td><td>{g.kz}</td><td>{g.ru}</td></tr>)}</tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <section className="band">
        <Reveal className="wrap section">
          <h2 style={{ marginBottom: 28 }}>More than the modules</h2>
          <dl className="cols" style={{ margin: 0 }}>
            {[
              ['/grammar', 'Grammar for Engineers', 'The passive, conditionals, cause and effect, modal verbs for safety rules, with examples from the job.'],
              ['/writing', 'Writing Lab', 'Templates, models and checklists: a fault report, a test report, an email to a supplier, a description of a diagram.'],
              ['/speaking', 'Speaking Studio', 'Phrases for meetings, phone calls and presentations, and a recorder to practise without a partner.'],
              ['/progress', 'Self-check and progress', 'Test results, can-do ratings from 1 to 4 and a log of the hours you study, kept in your account.'],
            ].map(([to, t, d]) => (
              <div key={to}>
                <dt style={{ marginBottom: 6 }}><Link to={to} style={{ font: '600 19px var(--body)' }}>{t}</Link></dt>
                <dd style={{ margin: 0 }}>{d}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="band white">
        <Reveal className="wrap section">
          <h2 style={{ marginBottom: 10 }}>Sixteen weeks, if you follow the plan</h2>
          <p className="lead" style={{ marginBottom: 24 }}>About 120 academic hours, 4 credits. If you have less time, go slower, but keep the order: each module uses the words and grammar of the ones before.</p>
          <div className="table-box">
            <table>
              <thead><tr><th scope="col">Weeks</th><th scope="col">Module</th><th scope="col">What you will produce</th></tr></thead>
              <tbody>{modules.map((m) => (
                <tr key={m.n}><td className="num" style={{ textAlign: 'left', whiteSpace: 'nowrap' }}>{weeksOf(m.n)}</td><td><Link to={`/modules/${m.n}`}>{m.n}. {m.title}</Link></td><td>{m.outcome}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <section className="band ink">
        <Reveal className="wrap section split" style={{ alignItems: 'center' }}>
          <Engineer who="bolat" pose="thumbs" mood="smile" size={130} />
          <div className="main stack" style={{ flexBasis: 420 }}>
            <h2>Not sure the course is your level?</h2>
            <p style={{ maxWidth: '60ch', fontSize: 18 }}>B1 does not mean perfect English. It means a colleague or a client understands you, even if you make some mistakes and sometimes check a word. Rate eight short statements and see if the course fits.</p>
          </div>
          <div className="side"><Link className="btn on-dark" to="/start">Check my level</Link></div>
        </Reveal>
      </section>

    </>
  )
}
