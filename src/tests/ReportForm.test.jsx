import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext } from '../contexts/AuthContext';
import { LeaguesContext } from '../contexts/LeaguesContext';
import ReportForm from '../components/ReportForm';
import * as api from '../services/api';

vi.mock('../services/api');

const games = [
  {
    id: 18,
    date: '2026-03-01',
    homeTeam: { name: 'Lions' },
    awayTeam: { name: 'Tigers' },
  },
  {
    id: 19,
    date: '2999-01-01',
    homeTeam: { name: 'Bears' },
    awayTeam: { name: 'Wolves' },
  },
];

function renderForm(onSubmitted = vi.fn()) {
  render(
    <AuthContext.Provider value={{ token: 'tok' }}>
      <LeaguesContext.Provider value={{ games }}>
        <ReportForm onSubmitted={onSubmitted} />
      </LeaguesContext.Provider>
    </AuthContext.Provider>
  );
  return onSubmitted;
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Submit report' }));

beforeEach(() => vi.clearAllMocks());

describe('ReportForm', () => {
  it('lists only games that have already been played', () => {
    renderForm();
    // placeholder + the one past game
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.queryByText(/Bears vs Wolves/)).not.toBeInTheDocument();
  });

  it('shows validation errors and does not call the API', async () => {
    renderForm();
    await submit();
    expect(screen.getByText('Choose a game')).toBeInTheDocument();
    expect(screen.getByText('Home score is required')).toBeInTheDocument();
    expect(screen.getByText('Away score is required')).toBeInTheDocument();
    expect(api.submitReport).not.toHaveBeenCalled();
  });

  it('submits numeric values, omits empty notes and resets the form', async () => {
    api.submitReport.mockResolvedValue({ id: 1 });
    const onSubmitted = renderForm();
    await userEvent.selectOptions(screen.getByLabelText('Game'), '18');
    await userEvent.type(screen.getByLabelText('Home score'), '2');
    await userEvent.type(screen.getByLabelText('Away score'), '1');
    await submit();

    await waitFor(() => expect(onSubmitted).toHaveBeenCalledTimes(1));
    expect(api.submitReport).toHaveBeenCalledWith('tok', {
      gameId: 18,
      homeScore: 2,
      awayScore: 1,
      notes: undefined,
    });
    expect(screen.getByRole('status')).toHaveTextContent('Report submitted');
    expect(screen.getByLabelText('Home score')).toHaveValue(null);
  });

  it('sends trimmed notes', async () => {
    api.submitReport.mockResolvedValue({ id: 1 });
    renderForm();
    await userEvent.selectOptions(screen.getByLabelText('Game'), '18');
    await userEvent.type(screen.getByLabelText('Home score'), '0');
    await userEvent.type(screen.getByLabelText('Away score'), '0');
    await userEvent.type(screen.getByLabelText('Notes (optional)'), '  Rainy day  ');
    await submit();
    await waitFor(() => expect(api.submitReport).toHaveBeenCalled());
    expect(api.submitReport.mock.calls[0][1].notes).toBe('Rainy day');
  });

  it('shows the API error and keeps the entered values', async () => {
    api.submitReport.mockRejectedValue(new Error('Cannot report on a future game'));
    const onSubmitted = renderForm();
    await userEvent.selectOptions(screen.getByLabelText('Game'), '18');
    await userEvent.type(screen.getByLabelText('Home score'), '3');
    await userEvent.type(screen.getByLabelText('Away score'), '3');
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot report on a future game');
    expect(onSubmitted).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Home score')).toHaveValue(3);
    expect(screen.getByRole('button', { name: 'Submit report' })).toBeEnabled();
  });
});
