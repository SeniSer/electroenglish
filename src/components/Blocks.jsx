import { SingleLineDiagram } from './SingleLineDiagram.jsx'

// Web addresses in the guide's text, with or without https://.
const ADDRESS = /((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:org|com|int|kz|edu|uk)(?:\/[\w/-]*)?)/i

const withLinks = (text) => text.split(ADDRESS).map((part, i) => (
  i % 2 ? <a key={i} href={part.startsWith('http') ? part : `https://${part}`} target="_blank" rel="noreferrer">{part}</a> : part
))

// Renders content blocks taken from the guide: paragraphs, lists, tables and boxed texts.
const Box = ({ title, lines }) => (
  <div className="box">
    <h4>{title}</h4>
    {lines.map((l, i) => <p key={i}>{l}</p>)}
  </div>
)

const Table = ({ head, rows }) => (
  <div className="table-box">
    <table>
      <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ whiteSpace: 'pre-line' }}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
)

const Figure = ({ text, caption }) => {
  if (caption && caption.includes('110/10 kV')) {
    return <figure className="panel" style={{ margin: 0, maxWidth: 380 }}><SingleLineDiagram /><figcaption className="small muted">{caption}</figcaption></figure>
  }
  return <figure style={{ margin: 0 }}><div className="figure-slot">{text}. The picture will be added here.</div>{caption && <figcaption className="small muted" style={{ marginTop: 8 }}>{caption}</figcaption>}</figure>
}

export const Blocks = ({ blocks }) => (
  <div className="blocks">
    {blocks.map((b, i) => {
      if (b.t === 'p') return <p key={i}>{b.text}</p>
      if (b.t === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}>{withLinks(it)}</li>)}</ul>
      if (b.t === 'table') return <Table key={i} {...b} />
      if (b.t === 'box') return <Box key={i} {...b} />
      if (b.t === 'caption') return <p key={i} className="caption">{b.text}</p>
      if (b.t === 'figure') return <Figure key={i} {...b} />
      if (b.t === 'h') return <h3 key={i}>{b.text}</h3>
      return null
    })}
  </div>
)
