const when = (iso) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });

export default function Matches({ matches, onStartSwiping }) {
  if (!matches.length) {
    return (
      <div className="matches-empty">
        <section className="hero">
          <h2>Likes stay private until they're mutual</h2>
          <ol>
            <li>
              <i>1</i>Like someone
            </li>
            <li>
              <i>2</i>We keep it private
            </li>
            <li>
              <i>3</i>They like you too → Match
            </li>
          </ol>
        </section>
        <button className="btn primary" onClick={onStartSwiping}>
          Start swiping
        </button>
      </div>
    );
  }
  return (
    <div className="matches-wrap">
      <p className="label">Your matches</p>
      <ul className="matches">
        {matches.map(({ id, profile, matchedAt }) => (
          <li key={id}>
            <div className="ava">
              <img src={profile.photo} alt="" />
              <span className="badge">match</span>
            </div>
            <div>
              <h3>
                {profile.name}, {profile.age}
              </h3>
              <p>{profile.location}</p>
              <p>Matched {when(matchedAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
