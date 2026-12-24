import { Link, useParams } from 'react-router-dom'
import { Blocks } from '../components/Blocks.jsx'
import { Recorder } from '../components/Recorder.jsx'
import content from '../data/content.json'
import { NotFound } from './NotFound.jsx'

const strip = (t) => t.replace(/^[\d.]+\s*/, '')

// A reference page: a list of sections on the left and the open section on the right.
const ReferencePage = ({ base, title, lead, group, extra }) => {
  const { i } = useParams()
  const index = i === undefined ? 0 : Number(i)
  const sec = group.sections[index]
  if (!sec) return <NotFound />
  return (
    <div className="wrap section">
      <h1 style={{ marginBottom: 10 }}>{title}</h1>
      <p className="lead" style={{ marginBottom: 32 }}>{lead}</p>
      <div className="split">
        <nav className="side" aria-label={title} style={{ flexBasis: 260, flexGrow: 0 }}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line)' }}>
            {group.sections.map((s, k) => (
              <li key={k} style={{ borderBottom: '1px solid var(--line)' }}>
                <Link to={`${base}/${k}`} aria-current={k === index ? 'page' : undefined}
                  style={{ display: 'block', padding: '10px 0', textDecoration: 'none', color: 'var(--ink)', fontWeight: k === index ? 600 : 400, background: k === index ? 'var(--blue-soft)' : 'transparent', borderRadius: 8, paddingLeft: 12, paddingRight: 12 }}>
                  {strip(s.title)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="main stack" style={{ '--gap': '18px', maxWidth: 820 }}>
          <div key={index} className="stack fade-up" style={{ '--gap': '18px' }}>
            <h2>{strip(sec.title)}</h2>
            <Blocks blocks={sec.blocks} />
          </div>
          {extra}
        </article>
      </div>
    </div>
  )
}

export const Grammar = () => (
  <ReferencePage base="/grammar" title="Grammar for Engineers" group={content.grammar}
    lead="The grammar you need at B1 for technical work, with examples from the job. Each topic names the modules that use it." />
)

export const Writing = () => (
  <ReferencePage base="/writing" title="Writing Lab" group={content.templates}
    lead="Templates for the texts of the course. Each one says what goes in each part. Write your text in the module, under “Speaking and writing”." />
)

export const Speaking = () => (
  <ReferencePage base="/speaking" title="Speaking Studio" group={content.phrases}
    lead="Phrases for emails, meetings, reports, presentations and phone calls. Say them aloud, record yourself and listen back."
    extra={<section className="panel stack" style={{ '--gap': '12px', marginTop: 12 }}><h3>Practise aloud</h3><p>Choose three phrases from this page, say them in a sentence about your own work, and listen to yourself.</p><Recorder /></section>} />
)

export const Learn = () => (
  <ReferencePage base="/learn" title="Learning to learn" group={content.learn}
    lead="How to set goals, plan your week and study vocabulary, reading, listening, speaking and writing without a teacher." />
)

export const Resources = () => (
  <div className="wrap section stack" style={{ '--gap': '24px', maxWidth: 900 }}>
    <h1>Useful resources</h1>
    <Blocks blocks={content.resources.intro.concat(...content.resources.sections.map((s) => [{ t: 'h', text: s.title }, ...s.blocks]))} />
    <h2 style={{ marginTop: 32 }}>Numbers, units and symbols</h2>
    <Blocks blocks={content.units.intro.concat(...content.units.sections.map((s) => [{ t: 'h', text: s.title }, ...s.blocks]))} />
  </div>
)
