// Embeds a YouTube video. youtube-nocookie.com does not set tracking cookies
// until the learner presses play.
export const YouTube = ({ id, title }) => (
  <div className="video">
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
      title={title}
      loading="lazy"
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  </div>
)
