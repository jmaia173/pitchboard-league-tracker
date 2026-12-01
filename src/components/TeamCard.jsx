import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import FollowButton from './FollowButton';

export default function TeamCard({ team, record, playerCount }) {
  return (
    <article className="card team-card">
      <h2>
        <Link to={`/teams/${team.id}`}>{team.name}</Link>
      </h2>
      <p className="muted">{team.homeLocation}</p>
      <p>
        {playerCount} players
        {record ? ` · ${record.points} pts` : ''}
      </p>
      <FollowButton teamId={team.id} teamName={team.name} />
    </article>
  );
}

TeamCard.propTypes = {
  team: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    homeLocation: PropTypes.string,
  }).isRequired,
  record: PropTypes.shape({ points: PropTypes.number }),
  playerCount: PropTypes.number.isRequired,
};
