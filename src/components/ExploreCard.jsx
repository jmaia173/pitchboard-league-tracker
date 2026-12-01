import PropTypes from 'prop-types';

export default function ExploreCard({ team }) {
  const badge = team.strBadge || team.strTeamBadge;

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
