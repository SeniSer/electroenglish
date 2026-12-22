import { Link } from 'react-router-dom'

export const NotFound = () => (
  <div className="wrap section stack">
    <h1>This page does not exist</h1>
    <p>The address may have a mistake in it. Go to the <Link to="/modules">list of modules</Link> or the <Link to="/">home page</Link>.</p>
  </div>
)
