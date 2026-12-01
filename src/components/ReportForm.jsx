import { useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../contexts/useAuth';
import { useLeagues } from '../contexts/useLeagues';
import { submitReport } from '../services/api';
import { formatDate, isPlayed, sortGamesDesc } from '../utils/games';
import { validateReport } from '../utils/reportValidation';
import FormField from './FormField';

const EMPTY_VALUES = { gameId: '', homeScore: '', awayScore: '', notes: '' };

export default function ReportForm({ onSubmitted }) {
  const { token } = useAuth();
  const { games } = useLeagues();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Only games that have already been played can be reported on.
  const reportableGames = sortGamesDesc(games.filter((game) => isPlayed(game)));

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateReport(values);
    setErrors(found);
    setSubmitError('');
    setSuccess(false);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await submitReport(token, {
        gameId: Number(values.gameId),
        homeScore: Number(values.homeScore),
        awayScore: Number(values.awayScore),
        notes: values.notes.trim() || undefined,
      });
      setValues(EMPTY_VALUES);
      setSuccess(true);
      onSubmitted();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>Report a game result</h2>
      <p className="muted">
        An admin reviews every report before the official score changes.
      </p>
      {success && (
        <p className="status success" role="status">
          Report submitted. An admin will review it.
        </p>
      )}
      {submitError && (
        <p className="status error" role="alert">
          {submitError}
        </p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="gameId">Game</label>
          <select
            id="gameId"
            name="gameId"
            value={values.gameId}
            onChange={handleChange}
            aria-invalid={errors.gameId ? 'true' : 'false'}
          >
            <option value="">Select a game</option>
            {reportableGames.map((game) => (
              <option key={game.id} value={game.id}>
                {formatDate(game.date)}: {game.homeTeam.name} vs {game.awayTeam.name}
              </option>
            ))}
          </select>
          {errors.gameId && <p className="field-error">{errors.gameId}</p>}
        </div>
        <FormField
          id="homeScore"
          label="Home score"
          type="number"
          value={values.homeScore}
          onChange={handleChange}
          error={errors.homeScore}
        />
        <FormField
          id="awayScore"
          label="Away score"
          type="number"
          value={values.awayScore}
          onChange={handleChange}
          error={errors.awayScore}
        />
        <div className="form-field">
          <label htmlFor="notes">Notes (optional)</label>
          <textarea
            id="notes"
            name="notes"
            rows="3"
            maxLength={500}
            value={values.notes}
            onChange={handleChange}
            aria-invalid={errors.notes ? 'true' : 'false'}
          />
          {errors.notes && <p className="field-error">{errors.notes}</p>}
        </div>
        <button type="submit" className="btn active" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit report'}
        </button>
      </form>
    </section>
  );
}

ReportForm.propTypes = {
  onSubmitted: PropTypes.func.isRequired,
};
