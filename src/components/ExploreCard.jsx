import PropTypes from 'prop-types';

// Badge URLs come from a third-party API, so only allow https:// images.
// This blocks javascript:, data: and other unexpected schemes.
function safeImageUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

export default function ExploreCard({ team }) {
  const badge = safeImageUrl(team.strBadge || team.strTeamBadge);

  return (
    <article className="card explore-card">
      {badge && (
        <img
          src={badge}
          alt={`${team.strTeam} badge`}
          width="64"
          height="64"
          loading="lazy"
        />
      )}
      <h2>{team.strTeam}</h2>
      <p className="muted">
        {[team.strLeague, team.strCountry].filter(Boolean).join(' · ')}
      </p>
      {team.strStadium && <p>Stadium: {team.strStadium}</p>}
    </article>
  );
}

ExploreCard.propTypes = {
  team: PropTypes.shape({
    strTeam: PropTypes.string.isRequired,
    strBadge: PropTypes.string,
    strTeamBadge: PropTypes.string,
    strLeague: PropTypes.string,
    strCountry: PropTypes.string,
    strStadium: PropTypes.string,
  }).isRequired,
};
