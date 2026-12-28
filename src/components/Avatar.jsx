// A learner's round picture, or the first letter of their name when they have
// not set one. It is decorative: the name is always written or labelled nearby.
const firstLetter = (name) => (Array.from(name.trim())[0] || '?').toLocaleUpperCase()

export const Avatar = ({ user, size = 40 }) => (
  <span className="avatar" style={{ '--size': `${size}px` }} aria-hidden="true">
    {user.picture ? <img src={user.picture} alt="" /> : firstLetter(user.name)}
  </span>
)
