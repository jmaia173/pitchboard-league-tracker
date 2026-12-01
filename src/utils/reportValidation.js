const SCORE_PATTERN = /^\d{1,3}$/;
const MAX_NOTES_LENGTH = 500;

export function validateReport({ gameId, homeScore, awayScore, notes }) {
  const errors = {};

  if (!gameId) errors.gameId = 'Choose a game';

  if (homeScore === '') errors.homeScore = 'Home score is required';
  else if (!SCORE_PATTERN.test(homeScore)) {
    errors.homeScore = 'Enter a whole number from 0 to 999';
  }

  if (awayScore === '') errors.awayScore = 'Away score is required';
  else if (!SCORE_PATTERN.test(awayScore)) {
    errors.awayScore = 'Enter a whole number from 0 to 999';
  }

  if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or fewer`;
  }

  return errors;
}
