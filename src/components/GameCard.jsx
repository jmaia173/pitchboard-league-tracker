import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { formatDate, isPlayed } from '../utils/games';

export default function GameCard({ game }) {
  const played = isPlayed(game);

  return (
    <article className="card game-card">
      <p className="muted">{formatDate(game.date)}</p>
      <div className="game-teams">
        <Link to={`/teams/${game.homeTeamId}`}>{game.homeTeam.name}</Link>
        <strong className="game-score">
          {played ? `${game.homeScore} - ${game.awayScore}` : 'vs'}
        </strong>
        <Link to={`/teams/${game.awayTeamId}`}>{game.awayTeam.name}</Link>
      </div>
      <p className="muted">{game.location}</p>
    </article>
  );
}

const teamRef = PropTypes.shape({
  id: PropTypes.number,
  name: PropTypes.string.isRequired,
});

GameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number,
    date: PropTypes.string.isRequired,
    location: PropTypes.string,
    homeScore: PropTypes.number,
    awayScore: PropTypes.number,
    homeTeamId: PropTypes.number.isRequired,
    awayTeamId: PropTypes.number.isRequired,
    homeTeam: teamRef.isRequired,
    awayTeam: teamRef.isRequired,
  }).isRequired,
};
