import { Link } from 'react-router-dom'
import { Says } from '../components/Engineer.jsx'

export const NotFound = () => (
  <div className="wrap section stack">
    <h1>This page does not exist</h1>
    <Says who="timur" pose="explain" mood="kind" size={120}>
      <p>The address may have a mistake in it. Go to the <Link to="/modules">list of modules</Link> or the <Link to="/">home page</Link>.</p>
    </Says>
  </div>
)
