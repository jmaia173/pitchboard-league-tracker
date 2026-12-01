import PropTypes from 'prop-types';
import { formatDate } from '../utils/games';

export default function ReportCard({ report, isAdmin, busy, onApprove, onReject }) {
  const { game, reporter, status } = report;
  const pending = status === 'pending';

  return (
    <article className="card report-card">
      <div className="report-header">
        <strong>
          {game.homeTeam.name} vs {game.awayTeam.name}
        </strong>
        <span className={`badge badge-${status}`}>{status}</span>
      </div>
      <p className="muted">{formatDate(game.date)}</p>
      <p>
        Reported score:{' '}
        <strong>
          {report.homeScore} - {report.awayScore}
        </strong>
        {pending && (
          <span className="muted">
            {' '}
            (current: {game.homeScore} - {game.awayScore})
          </span>
        )}
      </p>
      {/* Notes are user-written; React escapes them, so they render as plain text. */}
      {report.notes && <p>Notes: {report.notes}</p>}
      {isAdmin && reporter && <p className="muted">Reported by {reporter.name}</p>}
      {isAdmin && pending && (
        <div className="report-actions">
          <button type="button" className="btn active" disabled={busy} onClick={onApprove}>
            Approve
          </button>
          <button type="button" className="btn" disabled={busy} onClick={onReject}>
            Reject
          </button>
        </div>
      )}
    </article>
  );
}

ReportCard.propTypes = {
  report: PropTypes.shape({
    id: PropTypes.number.isRequired,
    status: PropTypes.oneOf(['pending', 'approved', 'rejected']).isRequired,
    homeScore: PropTypes.number.isRequired,
    awayScore: PropTypes.number.isRequired,
    notes: PropTypes.string,
    game: PropTypes.shape({
      date: PropTypes.string.isRequired,
      homeScore: PropTypes.number,
      awayScore: PropTypes.number,
      homeTeam: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
      awayTeam: PropTypes.shape({ name: PropTypes.string.isRequired }).isRequired,
    }).isRequired,
    reporter: PropTypes.shape({ name: PropTypes.string }),
  }).isRequired,
  isAdmin: PropTypes.bool,
  busy: PropTypes.bool,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
};
