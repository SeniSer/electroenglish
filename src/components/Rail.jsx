// Course progress drawn like a single-line diagram: each item is a breaker on the line.
// status: 'done' (solid), 'now' (open square), 'todo' (dashed line)
export const Rail = ({ items }) => (
  <ol className="rail">
    {items.map((it) => (
      <li key={it.key} className={it.status}>
        <span className="node" aria-hidden="true"><i /><b /></span>
        <div className="body">{it.children}</div>
      </li>
    ))}
  </ol>
)
